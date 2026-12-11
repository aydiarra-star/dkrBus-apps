#!/usr/bin/env python3
"""Research-only spatial crosswalk between public HF geostops and DDD ArcGIS stops.

It never assigns a line, changes a route, or writes application data.
"""
from __future__ import annotations

import argparse
import csv
import difflib
import json
import math
import re
import unicodedata
from collections import Counter
from pathlib import Path

MAX_RADIUS_M = 100.0
HIGH_DISTANCE_M = 25.0
HIGH_NAME_SCORE = 0.75


def normalize_name(value: str) -> str:
    value = unicodedata.normalize("NFKD", str(value or ""))
    value = "".join(char for char in value if not unicodedata.combining(char))
    value = re.sub(r"[^a-z0-9]+", " ", value.lower())
    value = " ".join(value.split())
    for prefix in ("arret ", "terminus ", "gare "):
        if value.startswith(prefix):
            value = value[len(prefix):]
            break
    return value


def haversine_m(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    radius = 6_371_000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    value = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * radius * math.asin(math.sqrt(value))


def point_features(geojson: dict) -> list[dict]:
    result = []
    for feature in geojson.get("features", []):
        geometry = feature.get("geometry") or {}
        coordinates = geometry.get("coordinates")
        if geometry.get("type") != "Point" or not isinstance(coordinates, list) or len(coordinates) < 2:
            continue
        lon, lat = coordinates[:2]
        if not isinstance(lat, (int, float)) or not isinstance(lon, (int, float)):
            continue
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            continue
        props = feature.get("properties") or {}
        result.append({
            "name": str(props.get("Nom_Arret") or ""),
            "line": str(props.get("Nom_Ligne") or ""),
            "objectId": props.get("OBJECTID"),
            "globalId": props.get("GlobalID"),
            "lat": float(lat),
            "lon": float(lon),
        })
    return result


def _coordinate_clusters(candidates: list[dict], radius_m: float = 15.0) -> int:
    clusters: list[tuple[float, float]] = []
    for candidate in candidates:
        if not any(
            haversine_m(candidate["lat"], candidate["lon"], lat, lon) <= radius_m
            for lat, lon in clusters
        ):
            clusters.append((candidate["lat"], candidate["lon"]))
    return len(clusters)


def match_stop(row: dict, ddd_points: list[dict]) -> dict:
    name = str(row.get("arret") or "")
    confidence = str(row.get("confiance") or "").strip().lower()
    try:
        lat, lon = float(row.get("lat")), float(row.get("lon"))
    except (TypeError, ValueError):
        lat = lon = None
    if confidence != "bonne" or lat is None or lon is None:
        return {
            "sourceStop": name,
            "confidence": confidence or None,
            "latitude": lat,
            "longitude": lon,
            "matchStatus": "not_eligible_low_or_missing_coordinate_confidence",
            "nearestDistanceM": None,
            "bestNameSimilarity": None,
            "candidateCountWithin25m": 0,
            "candidateRoutes": [],
            "candidates": [],
        }

    source_name = normalize_name(name)
    candidates = []
    for point in ddd_points:
        distance = haversine_m(lat, lon, point["lat"], point["lon"])
        if distance > MAX_RADIUS_M:
            continue
        similarity = difflib.SequenceMatcher(
            None, source_name, normalize_name(point["name"])
        ).ratio() if source_name and normalize_name(point["name"]) else 0.0
        candidates.append({
            "name": point["name"],
            "line": point["line"] or None,
            "objectId": point["objectId"],
            "globalId": point["globalId"],
            "distanceM": round(distance, 2),
            "nameSimilarity": round(similarity, 4),
            "latitude": point["lat"],
            "longitude": point["lon"],
        })
    candidates.sort(key=lambda item: (item["distanceM"], -item["nameSimilarity"], item["line"] or ""))
    within25 = [item for item in candidates if item["distanceM"] <= HIGH_DISTANCE_M]
    best_similarity = max((item["nameSimilarity"] for item in within25), default=0.0)
    clusters = _coordinate_clusters([
        {"lat": item["latitude"], "lon": item["longitude"]} for item in within25
    ])
    if within25 and best_similarity >= HIGH_NAME_SCORE and clusters == 1:
        status = "high_confidence_physical_stop_candidate"
    elif within25 and clusters > 1:
        status = "ambiguous_multiple_nearby_locations"
    elif candidates:
        status = "nearby_candidate_requires_manual_review"
    else:
        status = "no_ddd_arcgis_stop_within_100m"
    return {
        "sourceStop": name,
        "confidence": confidence,
        "latitude": lat,
        "longitude": lon,
        "matchStatus": status,
        "nearestDistanceM": candidates[0]["distanceM"] if candidates else None,
        "bestNameSimilarity": round(best_similarity, 4) if within25 else None,
        "candidateCountWithin25m": len(within25),
        "candidateRoutes": sorted({item["line"] for item in candidates if item["line"]}),
        "candidates": candidates[:5],
    }


def build_report(hf_rows: list[dict], ddd_geojson: dict) -> tuple[list[dict], dict]:
    ddd_points = point_features(ddd_geojson)
    results = [match_stop(row, ddd_points) for row in hf_rows]
    counts = Counter(row["matchStatus"] for row in results)
    eligible = sum(row["confidence"] == "bonne" and row["latitude"] is not None for row in results)
    summary = {
        "source": "PythonMindset/dakar-bus-network geostops versus public DDD ArcGIS stop points",
        "policy": "Research-only spatial candidates. No line assignment, route mutation, timetable change, or passenger-app publication.",
        "hfStopRows": len(hf_rows),
        "dddArcgisPointFeatures": len(ddd_points),
        "eligibleGoodConfidenceCoordinates": eligible,
        "matchedWithin100m": sum(bool(row["candidates"]) for row in results),
        "highConfidencePhysicalStopCandidates": counts["high_confidence_physical_stop_candidate"],
        "ambiguousMultipleNearbyLocations": counts["ambiguous_multiple_nearby_locations"],
        "nearbyCandidatesForManualReview": counts["nearby_candidate_requires_manual_review"],
        "noDddPointWithin100m": counts["no_ddd_arcgis_stop_within_100m"],
        "notEligibleLowOrMissingConfidence": counts["not_eligible_low_or_missing_coordinate_confidence"],
        "classificationCounts": dict(counts),
        "thresholds": {
            "maximumSearchRadiusM": MAX_RADIUS_M,
            "highConfidenceDistanceM": HIGH_DISTANCE_M,
            "highConfidenceNameSimilarity": HIGH_NAME_SCORE,
            "coordinateClusterRadiusM": 15,
        },
    }
    return results, summary


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--hf-stops", type=Path, required=True)
    parser.add_argument("--ddd-stops", type=Path, required=True)
    parser.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args()
    with args.hf_stops.open(encoding="utf-8-sig", newline="") as handle:
        hf_rows = list(csv.DictReader(handle))
    ddd_geojson = json.loads(args.ddd_stops.read_text(encoding="utf-8"))
    rows, summary = build_report(hf_rows, ddd_geojson)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    (args.output_dir / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (args.output_dir / "candidates.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    fields = ["sourceStop", "confidence", "latitude", "longitude", "matchStatus", "nearestDistanceM", "bestNameSimilarity", "candidateCountWithin25m", "candidateRoutes", "candidates"]
    with (args.output_dir / "candidates.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        for row in rows:
            writer.writerow({**row, "candidateRoutes": ";".join(row["candidateRoutes"]), "candidates": json.dumps(row["candidates"], ensure_ascii=False)})
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
