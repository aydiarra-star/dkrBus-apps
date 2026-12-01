"""Build a traceable, schedule-safe derivative of the pinned PassBi GTFS feeds.

The original ZIP is never changed. Exclusions and harmless field normalizations
are written to a separate derivative archive and an audit report.
"""
from __future__ import annotations

import csv
import hashlib
import io
import json
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Any


def _seconds(value: str) -> int | None:
    if not value:
        return None
    parts = value.split(":")
    if len(parts) != 3:
        return None
    try:
        h, m, s = (int(part) for part in parts)
    except ValueError:
        return None
    if h < 0 or m not in range(60) or s not in range(60):
        return None
    return h * 3600 + m * 60 + s


def _clock(value: int) -> str:
    h, rem = divmod(value, 3600)
    m, s = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{s:02d}"


def _read_csv(raw: bytes, filename: str) -> tuple[list[str], list[dict[str, str]], bool]:
    text = raw.decode("utf-8-sig")
    normalized_header = False
    if filename == "calendar_dates.txt":
        lines = text.splitlines()
        header_index = next((i for i, line in enumerate(lines) if line.strip()), None)
        data_line = next((line for line in lines[(header_index + 1):] if line.strip()), "") if header_index is not None else ""
        if header_index is not None and ";" in lines[header_index] and "," in data_line and ";" not in data_line:
            lines[header_index] = lines[header_index].replace(";", ",")
            text = "\n".join(lines)
            normalized_header = True
    reader = csv.DictReader(io.StringIO(text, newline=""), strict=True)
    fields = list(reader.fieldnames or [])
    rows = [{str(k): (v or "") for k, v in row.items() if k is not None} for row in reader]
    return fields, rows, normalized_header


def _write_csv(fields: list[str], rows: list[dict[str, str]]) -> bytes:
    output = io.StringIO(newline="")
    writer = csv.DictWriter(output, fieldnames=fields, extrasaction="ignore", lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return output.getvalue().encode("utf-8")


def normalize_passbi_archive(source_path: Path, output_path: Path, network: str) -> dict[str, Any]:
    network = network.upper()
    if network not in {"DDD", "AFTU", "BRT", "TER"}:
        raise ValueError(f"Réseau PassBi inconnu : {network}")

    with zipfile.ZipFile(source_path, "r") as source_zip:
        tables: dict[str, tuple[list[str], list[dict[str, str]]]] = {}
        normalized_calendar_header = False
        for info in source_zip.infolist():
            if info.filename.endswith(".txt"):
                fields, rows, changed_header = _read_csv(source_zip.read(info), info.filename)
                tables[info.filename] = (fields, rows)
                normalized_calendar_header = normalized_calendar_header or changed_header

        trips_fields, trips = tables["trips.txt"]
        stop_fields, stop_times = tables["stop_times.txt"]
        routes_fields, routes = tables["routes.txt"]
        shapes_fields, shapes = tables.get("shapes.txt", ([], []))

        stop_times_by_trip: dict[str, list[dict[str, str]]] = defaultdict(list)
        for row in stop_times:
            stop_times_by_trip[row.get("trip_id", "")].append(row)

        removed_no_times: set[str] = set()
        removed_duplicate_sequence: set[str] = set()
        removed_time_order: set[str] = set()
        normalized_midnight: set[str] = set()
        repaired_stop_times: list[dict[str, str]] = []

        for trip in trips:
            trip_id = trip.get("trip_id", "")
            rows = stop_times_by_trip.get(trip_id, [])
            if not rows:
                removed_no_times.add(trip_id)
                continue

            ordered = sorted(rows, key=lambda row: int(row.get("stop_sequence") or "0"))
            sequences = [row.get("stop_sequence", "") for row in ordered]
            if len(sequences) != len(set(sequences)):
                removed_duplicate_sequence.add(trip_id)
                continue

            offset = 0
            previous_departure: int | None = None
            trip_rows: list[dict[str, str]] = []
            valid = True
            crossed_midnight = False
            for original in ordered:
                row = dict(original)
                arrival = _seconds(row.get("arrival_time", ""))
                departure = _seconds(row.get("departure_time", ""))
                current = arrival if arrival is not None else departure
                if current is None:
                    trip_rows.append(row)
                    continue

                adjusted_arrival = arrival + offset if arrival is not None else None
                adjusted_departure = departure + offset if departure is not None else None
                if previous_departure is not None and current + offset < previous_departure:
                    if network == "DDD" and previous_departure >= 18 * 3600 and current < 6 * 3600:
                        offset += 24 * 3600
                        crossed_midnight = True
                        adjusted_arrival = arrival + offset if arrival is not None else None
                        adjusted_departure = departure + offset if departure is not None else None
                    else:
                        valid = False
                        break

                if adjusted_arrival is not None and adjusted_departure is not None and adjusted_departure < adjusted_arrival:
                    # TER's only bad row is a non-boardable terminal call. Keep
                    # the complete original trip in source.zip; quarantine it
                    # from the schedule derivative rather than invent a time.
                    valid = False
                    break

                if adjusted_arrival is not None:
                    row["arrival_time"] = _clock(adjusted_arrival)
                if adjusted_departure is not None:
                    row["departure_time"] = _clock(adjusted_departure)
                previous_departure = adjusted_departure if adjusted_departure is not None else adjusted_arrival
                trip_rows.append(row)

            if not valid:
                removed_time_order.add(trip_id)
                continue
            if crossed_midnight:
                normalized_midnight.add(trip_id)
            repaired_stop_times.extend(trip_rows)

        removed_trips = removed_no_times | removed_duplicate_sequence | removed_time_order
        kept_trips = [row for row in trips if row.get("trip_id", "") not in removed_trips]
        kept_trip_ids = {row.get("trip_id", "") for row in kept_trips}
        kept_stop_times = [row for row in repaired_stop_times if row.get("trip_id", "") in kept_trip_ids]

        # A missing or ambiguous shape is not a schedule failure. Blank the
        # invalid reference in the derivative; the source trip and its times
        # remain, but no route geometry is claimed for it.
        shape_ids = {row.get("shape_id", "") for row in shapes if row.get("shape_id")}
        trip_shape_blanked: set[str] = set()
        for row in kept_trips:
            shape_id = row.get("shape_id", "")
            if shape_id and shape_id not in shape_ids:
                row["shape_id"] = ""
                trip_shape_blanked.add(shape_id)

        duplicate_shape_ids: set[str] = set()
        shape_rows_by_id: dict[str, list[dict[str, str]]] = defaultdict(list)
        for row in shapes:
            shape_rows_by_id[row.get("shape_id", "")].append(row)
        for shape_id, rows in shape_rows_by_id.items():
            seqs = [row.get("shape_pt_sequence", "") for row in rows]
            if len(seqs) != len(set(seqs)):
                duplicate_shape_ids.add(shape_id)

        # Ambiguous shape order is removed only from the derived map geometry;
        # timetable trips remain available with an empty shape_id.
        if duplicate_shape_ids:
            shapes = [row for row in shapes if row.get("shape_id", "") not in duplicate_shape_ids]
            for row in kept_trips:
                if row.get("shape_id", "") in duplicate_shape_ids:
                    trip_shape_blanked.add(row["shape_id"])
                    row["shape_id"] = ""

        # shape_dist_traveled is optional. When it is not monotonic, remove
        # only that optional measure; keep coordinates and source sequence.
        distance_blanked_shapes: set[str] = set()
        for shape_id, rows in shape_rows_by_id.items():
            if shape_id in duplicate_shape_ids:
                continue
            ordered = sorted(rows, key=lambda row: int(row.get("shape_pt_sequence") or "0"))
            distances = []
            for row in ordered:
                raw = row.get("shape_dist_traveled", "")
                if raw:
                    try:
                        distances.append(float(raw))
                    except ValueError:
                        distances.append(float("nan"))
            if any(not (b > a) for a, b in zip(distances, distances[1:])):
                distance_blanked_shapes.add(shape_id)
        for row in shapes:
            if row.get("shape_id", "") in distance_blanked_shapes:
                row["shape_dist_traveled"] = ""

        # Remove route shells with no remaining trips. No placeholder trips
        # or service times are created.
        used_routes = {row.get("route_id", "") for row in kept_trips}
        removed_routes = {row.get("route_id", "") for row in routes} - used_routes
        kept_routes = [row for row in routes if row.get("route_id", "") in used_routes]

        tables["trips.txt"] = (trips_fields, kept_trips)
        tables["stop_times.txt"] = (stop_fields, kept_stop_times)
        tables["routes.txt"] = (routes_fields, kept_routes)
        if "shapes.txt" in tables:
            tables["shapes.txt"] = (shapes_fields, shapes)

        if "fare_rules.txt" in tables and removed_routes:
            fields, rows = tables["fare_rules.txt"]
            tables["fare_rules.txt"] = (fields, [row for row in rows if not row.get("route_id") or row["route_id"] not in removed_routes])

        transformed_tables = {
            "calendar_dates.txt", "trips.txt", "stop_times.txt", "routes.txt",
            "shapes.txt", "fare_rules.txt",
        }
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(output_path, "w", compression=zipfile.ZIP_DEFLATED) as target_zip:
            for info in source_zip.infolist():
                if info.filename in transformed_tables and info.filename in tables:
                    fields, rows = tables[info.filename]
                    target_zip.writestr(info, _write_csv(fields, rows), compress_type=zipfile.ZIP_DEFLATED)
                else:
                    target_zip.writestr(info, source_zip.read(info), compress_type=info.compress_type)

    return {
        "normalizer": "passbi-schedule-safe/v1",
        "network": network,
        "source_archive_sha256": hashlib.sha256(source_path.read_bytes()).hexdigest(),
        "derived_archive_sha256": hashlib.sha256(output_path.read_bytes()).hexdigest(),
        "source_archive_bytes": source_path.stat().st_size,
        "derived_archive_bytes": output_path.stat().st_size,
        "excluded_trip_counts": {
            "without_stop_times": len(removed_no_times),
            "duplicate_stop_sequence": len(removed_duplicate_sequence),
            "invalid_time_order": len(removed_time_order),
            "total_unique": len(removed_trips),
        },
        "excluded_trip_ids": {
            "without_stop_times": sorted(removed_no_times),
            "duplicate_stop_sequence": sorted(removed_duplicate_sequence),
            "invalid_time_order": sorted(removed_time_order),
        },
        "normalized_midnight_trip_ids": sorted(normalized_midnight),
        "blanked_missing_shape_ids": sorted(trip_shape_blanked - duplicate_shape_ids),
        "removed_ambiguous_shape_ids": sorted(duplicate_shape_ids),
        "blanked_non_monotonic_shape_distance_ids": sorted(distance_blanked_shapes),
        "removed_route_ids_without_trips": sorted(removed_routes),
        "calendar_dates_header_normalized": normalized_calendar_header,
        "retained_counts": {
            "routes": len(kept_routes),
            "trips": len(kept_trips),
            "stop_times": len(kept_stop_times),
            "shapes": len(shapes),
        },
    }
