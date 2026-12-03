from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from tools.import_passbi_gtfs import FEEDS, import_feed


class PassBiImportReportTests(unittest.TestCase):
    def test_import_summary_preserves_route_level_exclusion_ids(self) -> None:
        source_payload = b"immutable source archive fixture"
        route_breakdown = [
            {
                "route_id": "AFTU_84",
                "route_short_name": "84",
                "route_long_name": "Ligne 84",
                "without_stop_times": 0,
                "duplicate_stop_sequence": 82,
                "invalid_time_order": 109,
                "total_unique": 191,
                "trip_ids": {
                    "without_stop_times": [],
                    "duplicate_stop_sequence": ["trip-duplicate-1", "trip-duplicate-2"],
                    "invalid_time_order": ["trip-invalid-1"],
                },
            }
        ]
        normalization = {
            "normalizer": "passbi-schedule-safe/v1",
            "source_archive_sha256": "a" * 64,
            "derived_archive_sha256": "b" * 64,
            "excluded_trip_counts": {
                "without_stop_times": 0,
                "duplicate_stop_sequence": 82,
                "invalid_time_order": 109,
                "total_unique": 191,
            },
            "excluded_trip_breakdown_by_route": route_breakdown,
            "routes_without_trips": ["AFTU_47", "AFTU_84"],
            "route_direction_audit": [
                {
                    "route_id": "AFTU_84",
                    "route_short_name": "84",
                    "route_long_name": "Ligne 84",
                    "direction_id": "1",
                    "source_trip_count": 109,
                    "retained_trip_count": 0,
                    "excluded_trip_count": 109,
                    "excluded_trip_counts": {
                        "without_stop_times": 0,
                        "duplicate_stop_sequence": 0,
                        "invalid_time_order": 109,
                    },
                    "excluded_trip_ids": {
                        "without_stop_times": [],
                        "duplicate_stop_sequence": [],
                        "invalid_time_order": ["trip-invalid-1"],
                    },
                    "no_retained_trips": True,
                }
            ],
            "route_trip_audit": [
                {
                    "route_id": "AFTU_47",
                    "route_short_name": "A47",
                    "route_long_name": "Route sans service source",
                    "source_trip_count": 0,
                    "retained_trip_count": 0,
                    "excluded_trip_count": 0,
                    "excluded_trip_counts": {
                        "without_stop_times": 0,
                        "duplicate_stop_sequence": 0,
                        "invalid_time_order": 0,
                    },
                    "excluded_trip_ids": {
                        "without_stop_times": [],
                        "duplicate_stop_sequence": [],
                        "invalid_time_order": [],
                    },
                    "no_retained_trips": True,
                }
            ],
            "normalized_midnight_trip_ids": [],
            "blanked_missing_shape_ids": [],
            "removed_ambiguous_shape_ids": [],
            "blanked_non_monotonic_shape_distance_ids": [],
        }

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            output_dir = root / "staging"
            temp_dir = root / "temp"
            source_archive_dir = root / "source"
            temp_dir.mkdir()
            staged_dir = output_dir / "candidate-aftu-84"

            def fake_download(_feed: dict[str, object], destination: Path) -> dict[str, object]:
                destination.write_bytes(source_payload)
                return {
                    "url": "https://example.invalid/aftu.zip",
                    "bytes": len(source_payload),
                    "sha256": "a" * 64,
                }

            def fake_normalize(_source: Path, destination: Path, _network: str) -> dict[str, object]:
                destination.write_bytes(b"derived schedule fixture")
                return normalization

            def fake_stage(_archive: Path, _output: Path, _metadata: object) -> dict[str, object]:
                staged_dir.mkdir(parents=True)
                (staged_dir / "manifest.json").write_text(
                    json.dumps({"dataset_id": "candidate-aftu-84"}),
                    encoding="utf-8",
                )
                return {
                    "staged": True,
                    "staged_directory": str(staged_dir),
                    "dataset_id": "candidate-aftu-84",
                    "validation": {"structure_valid": True},
                }

            with (
                patch("tools.import_passbi_gtfs.download_verified", side_effect=fake_download),
                patch("tools.import_passbi_gtfs.normalize_passbi_archive", side_effect=fake_normalize),
                patch("tools.import_passbi_gtfs.stage_gtfs_archive", side_effect=fake_stage),
                patch(
                    "tools.import_passbi_gtfs.inspect_staged_dataset",
                    return_value={"integrity": "OK"},
                ),
            ):
                result = import_feed("AFTU", FEEDS["AFTU"], output_dir, temp_dir, source_archive_dir)

            self.assertTrue(result["staged"])
            self.assertEqual(
                result["normalization"]["excluded_trip_breakdown_by_route"],
                route_breakdown,
            )
            self.assertEqual(
                result["normalization"]["routes_without_trips"],
                ["AFTU_47", "AFTU_84"],
            )
            self.assertEqual(
                result["normalization"]["route_trip_audit"],
                normalization["route_trip_audit"],
            )
            self.assertEqual(
                result["normalization"]["route_direction_audit"],
                normalization["route_direction_audit"],
            )
            self.assertEqual(
                (source_archive_dir / FEEDS["AFTU"]["filename"]).read_bytes(),
                source_payload,
            )
            staged_report = json.loads((staged_dir / "normalization.json").read_text(encoding="utf-8"))
            self.assertEqual(staged_report["excluded_trip_breakdown_by_route"], route_breakdown)


if __name__ == "__main__":
    unittest.main()
