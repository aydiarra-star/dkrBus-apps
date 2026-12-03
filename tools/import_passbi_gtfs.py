#!/usr/bin/env python3
"""Download and stage the four pinned public PassBi GTFS feeds.

This is an additive ingestion step only: it never approves, publishes, rewrites,
or deletes an existing dataset. Original ZIP bytes are SHA-256 checked against
the archived source manifest before they enter the normal GTFS staging gates.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from scripts.stage_gtfs import IngestMetadata, stage_gtfs_archive  # noqa: E402
from scripts.normalize_passbi_gtfs import normalize_passbi_archive  # noqa: E402
from scripts.catalog_gtfs import inspect_staged_dataset  # noqa: E402

SOURCE_COMMIT = "7a2b99824699cb10daf69852c8fbecb746200d77"
SOURCE_BASE = f"https://raw.githubusercontent.com/impactsolutionsas/passbi_core/{SOURCE_COMMIT}/gtfs_folder"

FEEDS = {
    "TER": {
        "filename": "gtfs_TER.zip",
        "sha256": "09cb31f4291b28aae072b9b053dc31d06154a7eeb8c212b4bc08825823197408",
        "bytes": 109650,
        "operator": "SETER",
        "valid_from": "2025-08-18",
        "valid_to": "2025-08-31",
    },
    "BRT": {
        "filename": "gtfs_BRT.zip",
        "sha256": "f5e27b7ee446d52a6c32961db3684637cb0ebb319bb80883c82bcc47104e46c4",
        "bytes": 520189,
        "operator": "BRT / Dakar Mobilité",
        "valid_from": "2024-10-24",
        "valid_to": "2024-12-31",
    },
    "DDD": {
        "filename": "gtfs_Dem_Dikk.zip",
        "sha256": "578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159",
        "bytes": 2635299,
        "operator": "Dakar Dem Dikk",
        "valid_from": "2022-01-01",
        "valid_to": "2023-12-31",
    },
    "AFTU": {
        "filename": "gtfs_AFTU.zip",
        "sha256": "7fae6b438de6177ff1d777546684e83c8882927b67efa4645dbecca3d77af428",
        "bytes": 10693791,
        "operator": "Association de Financement des Professionnels du Transport Urbain",
        "valid_from": "2022-01-01",
        "valid_to": "2023-12-31",
    },
}

SOURCE_VERIFIED_AT = "2026-09-27T00:00:00Z"
SOURCE_DATE = "2026-02-10"


def download_verified(feed: dict[str, object], destination: Path) -> dict[str, object]:
    filename = str(feed["filename"])
    url = f"{SOURCE_BASE}/{filename}"
    request = Request(url, headers={"User-Agent": "dkrBus-apps-passbi-ingest/1.0"})
    digest = hashlib.sha256()
    size = 0
    with urlopen(request, timeout=60) as response, destination.open("xb") as output:
        while True:
            chunk = response.read(1024 * 1024)
            if not chunk:
                break
            size += len(chunk)
            if size > int(feed["bytes"]):
                raise ValueError(f"{filename}: archive plus grande que la taille source attendue.")
            digest.update(chunk)
            output.write(chunk)
    actual_hash = digest.hexdigest()
    if size != int(feed["bytes"]):
        raise ValueError(f"{filename}: taille {size}, attendue {feed['bytes']}.")
    if actual_hash != str(feed["sha256"]):
        raise ValueError(f"{filename}: SHA-256 {actual_hash}, attendu {feed['sha256']}.")
    return {"url": url, "bytes": size, "sha256": actual_hash}


def import_feed(network: str, feed: dict[str, object], output_dir: Path, temp_dir: Path, source_archive_dir: Path | None) -> dict[str, object]:
    archive_path = temp_dir / str(feed["filename"])
    source = download_verified(feed, archive_path)
    if source_archive_dir is not None:
        source_archive_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(archive_path, source_archive_dir / str(feed["filename"]))
    normalized_path = temp_dir / f"{network.lower()}-schedule-safe.zip"
    normalization = normalize_passbi_archive(archive_path, normalized_path, network)
    metadata = IngestMetadata(
        source="PassBi (impactsolutionsas/passbi_core)",
        source_type="GTFS",
        source_url=str(source["url"]),
        operator=str(feed["operator"]),
        dataset_version=f"passbi-{SOURCE_COMMIT[:7]}-{network.lower()}",
        date_source=SOURCE_DATE,
        verified_at=SOURCE_VERIFIED_AT,
        valid_from=f"{feed['valid_from']}T00:00:00Z",
        valid_until=f"{feed['valid_to']}T23:59:59Z",
        confidence=0.5,
        service_status="ACTIVE",
        calendar_mode="ROLLING",
    )
    staged = stage_gtfs_archive(normalized_path, output_dir, metadata)
    if staged.get("staged"):
        staged_directory = Path(staged["staged_directory"])
        shutil.copy2(archive_path, staged_directory / "source.zip")
        manifest_path = staged_directory / "manifest.json"
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        manifest["source_archive"] = {
            "filename": str(feed["filename"]),
            "bytes": source["bytes"],
            "sha256": source["sha256"],
            "url": source["url"],
            "preserved_as": "source.zip",
        }
        manifest["normalization"] = {
            "report_file": "normalization.json",
            "normalizer": normalization["normalizer"],
            "excluded_trip_counts": normalization["excluded_trip_counts"],
            "normalized_midnight_trip_count": len(normalization["normalized_midnight_trip_ids"]),
            "blanked_missing_shape_count": len(normalization["blanked_missing_shape_ids"]),
            "removed_ambiguous_shape_count": len(normalization["removed_ambiguous_shape_ids"]),
            "blanked_non_monotonic_shape_distance_count": len(normalization["blanked_non_monotonic_shape_distance_ids"]),
            "routes_without_trips_count": len(normalization["routes_without_trips"]),
            "derived_archive_sha256": normalization["derived_archive_sha256"],
        }
        manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        (staged_directory / "normalization.json").write_text(json.dumps(normalization, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        catalog_check = inspect_staged_dataset(staged_directory)
        if catalog_check.get("integrity") != "OK":
            raise RuntimeError(f"Le candidat stagé {network} a échoué au contrôle catalogue : {catalog_check.get('integrity_issue')}")
    return {
        "network": network,
        "source": source,
        "normalization": {
            "excluded_trip_counts": normalization["excluded_trip_counts"],
            "normalized_midnight_trip_count": len(normalization["normalized_midnight_trip_ids"]),
            "blanked_missing_shape_count": len(normalization["blanked_missing_shape_ids"]),
            "removed_ambiguous_shape_count": len(normalization["removed_ambiguous_shape_ids"]),
            "blanked_non_monotonic_shape_distance_count": len(normalization["blanked_non_monotonic_shape_distance_ids"]),
            "routes_without_trips_count": len(normalization["routes_without_trips"]),
            # Preserve the route-level quarantine audit in the CI JSON artifact;
            # normalization.json in each staged candidate remains the full record.
            "routes_without_trips": normalization["routes_without_trips"],
            "excluded_trip_breakdown_by_route": normalization["excluded_trip_breakdown_by_route"],
            "route_trip_audit": normalization["route_trip_audit"],
            "route_direction_audit": normalization["route_direction_audit"],
        },
        "staged": staged.get("staged", False),
        "dataset_id": staged.get("dataset_id"),
        "stage_error": staged.get("stage_error"),
        "validation": staged.get("validation"),
        "message": staged.get("message"),
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Télécharge les quatre feeds PassBi épinglés, vérifie leurs SHA-256 et les stage en ACTIVE/ROLLING."
    )
    parser.add_argument("--output-dir", type=Path, default=Path("data/staging"))
    parser.add_argument("--networks", nargs="+", choices=sorted(FEEDS), default=sorted(FEEDS))
    parser.add_argument("--source-archive-dir", type=Path, default=None, help="Copie les ZIP sources vérifiés dans ce dossier pour audit ; aucune modification des ZIP.")
    args = parser.parse_args()

    results: list[dict[str, object]] = []
    with tempfile.TemporaryDirectory(prefix="passbi-gtfs-") as directory:
        temp_dir = Path(directory)
        for network in args.networks:
            try:
                result = import_feed(network, FEEDS[network], args.output_dir, temp_dir, args.source_archive_dir)
            except Exception as error:  # surfaced in the JSON report; no destructive recovery
                result = {"network": network, "staged": False, "stage_error": "IMPORT_FAILED", "message": str(error)}
            results.append(result)

    summary = {
        "source_repository": "https://github.com/impactsolutionsas/passbi_core",
        "source_commit": SOURCE_COMMIT,
        "operational_status": "ACTIVE",
        "calendar_mode": "ROLLING",
        "time_semantics": "SCHEDULED_ONLY",
        "source_dates_preserved": True,
        "publication_performed": False,
        "results": results,
    }
    json.dump(summary, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")
    return 0 if all(item.get("staged") is True for item in results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
