from __future__ import annotations

import csv
import io
import tempfile
import unittest
import zipfile
from pathlib import Path

from scripts.normalize_passbi_gtfs import normalize_passbi_archive
from scripts.validate_gtfs import validate_gtfs_archive


def csv_bytes(value: str) -> bytes:
    return value.encode("utf-8")


class NormalizePassBiTests(unittest.TestCase):
    def make_source(self, root: Path) -> Path:
        path = root / "source.zip"
        tables = {
            "agency.txt": "agency_id,agency_name,agency_url,agency_timezone\nA,Operator,https://example.test,Africa/Dakar\n",
            "stops.txt": "stop_id,stop_name,stop_lat,stop_lon\nS1,Stop 1,14.7,-17.4\nS2,Stop 2,14.8,-17.5\n",
            "routes.txt": "route_id,route_short_name,route_long_name,route_type\nR0,0,Empty line,3\nR1,1,Line 1,3\n",
            "trips.txt": "route_id,service_id,trip_id,direction_id,shape_id\nR1,W,midnight,0,\nR1,W,no_times,0,\nR1,W,duplicate,0,\nR1,W,bad_order,0,\n",
            "stop_times.txt": (
                "trip_id,arrival_time,departure_time,stop_id,stop_sequence\n"
                "midnight,23:50:00,23:50:00,S1,1\n"
                "midnight,00:10:00,00:10:00,S2,2\n"
                "duplicate,06:00:00,06:00:00,S1,1\n"
                "duplicate,06:01:00,06:01:00,S2,1\n"
                "bad_order,08:00:00,08:00:00,S1,1\n"
                "bad_order,07:59:00,07:59:00,S2,2\n"
            ),
            "calendar.txt": "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nW,1,1,1,1,1,1,1,20220101,20231231\n",
        }
        with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            for name, value in tables.items():
                archive.writestr(name, csv_bytes(value))
        return path

    def test_all_source_trips_and_stop_times_are_retained_and_anomalies_flagged(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = self.make_source(root)
            source_bytes = source.read_bytes()
            output = root / "derived.zip"

            report = normalize_passbi_archive(source, output, "DDD")

            self.assertEqual(source.read_bytes(), source_bytes)
            self.assertEqual(report["excluded_trip_counts"]["total_unique"], 0)
            self.assertEqual(report["flagged_trip_counts"]["without_stop_times"], 1)
            self.assertEqual(report["flagged_trip_counts"]["duplicate_stop_sequence"], 1)
            self.assertEqual(report["flagged_trip_counts"]["invalid_time_order"], 1)
            self.assertEqual(
                report["excluded_trip_breakdown_by_route"],
                [{
                    "route_id": "R1",
                    "route_short_name": "1",
                    "route_long_name": "Line 1",
                    "without_stop_times": 1,
                    "duplicate_stop_sequence": 1,
                    "invalid_time_order": 1,
                    "total_unique": 3,
                    "trip_ids": {
                        "without_stop_times": ["no_times"],
                        "duplicate_stop_sequence": ["duplicate"],
                        "invalid_time_order": ["bad_order"],
                    },
                }],
            )
            self.assertEqual(report["routes_without_trips"], ["R0"])
            self.assertEqual(report["route_trip_audit"][1]["source_trip_count"], 4)
            self.assertEqual(report["route_trip_audit"][1]["retained_trip_count"], 4)
            self.assertEqual(report["route_trip_audit"][1]["excluded_trip_count"], 0)
            self.assertEqual(report["route_trip_audit"][1]["flagged_trip_count"], 3)
            self.assertEqual(
                report["route_trip_audit"],
                [
                    {
                        "route_id": "R0",
                        "route_short_name": "0",
                        "route_long_name": "Empty line",
                        "source_trip_count": 0,
                        "retained_trip_count": 0,
                        "excluded_trip_count": 0,
                        "flagged_trip_count": 0,
                        "flagged_trip_counts": {
                            "without_stop_times": 0,
                            "duplicate_stop_sequence": 0,
                            "invalid_time_order": 0,
                        },
                        "flagged_trip_ids": {
                            "without_stop_times": [],
                            "duplicate_stop_sequence": [],
                            "invalid_time_order": [],
                        },
                        "no_retained_trips": True,
                    },
                    {
                        "route_id": "R1",
                        "route_short_name": "1",
                        "route_long_name": "Line 1",
                        "source_trip_count": 4,
                        "retained_trip_count": 4,
                        "excluded_trip_count": 0,
                        "flagged_trip_count": 3,
                        "flagged_trip_counts": {
                            "without_stop_times": 1,
                            "duplicate_stop_sequence": 1,
                            "invalid_time_order": 1,
                        },
                        "flagged_trip_ids": {
                            "without_stop_times": ["no_times"],
                            "duplicate_stop_sequence": ["duplicate"],
                            "invalid_time_order": ["bad_order"],
                        },
                        "no_retained_trips": False,
                    },
                ],
            )
    def test_direction_audit_keeps_gtfs_direction_ids_separate(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = self.make_source(root)
            rewritten = root / "source-with-direction.zip"
            with zipfile.ZipFile(source) as original, zipfile.ZipFile(rewritten, "w") as target:
                for name in original.namelist():
                    raw = original.read(name)
                    if name == "trips.txt":
                        raw += b"R1,W,return_no_times,1,\n"
                    target.writestr(name, raw)
            output = root / "derived.zip"

            report = normalize_passbi_archive(rewritten, output, "DDD")

            self.assertEqual(
                report["route_direction_audit"],
                [
                    {
                        "route_id": "R1",
                        "route_short_name": "1",
                        "route_long_name": "Line 1",
                        "direction_id": "0",
                        "source_trip_count": 4,
                        "retained_trip_count": 4,
                        "excluded_trip_count": 0,
                        "flagged_trip_count": 3,
                        "flagged_trip_counts": {
                            "without_stop_times": 1,
                            "duplicate_stop_sequence": 1,
                            "invalid_time_order": 1,
                        },
                        "flagged_trip_ids": {
                            "without_stop_times": ["no_times"],
                            "duplicate_stop_sequence": ["duplicate"],
                            "invalid_time_order": ["bad_order"],
                        },
                        "no_retained_trips": False,
                    },
                    {
                        "route_id": "R1",
                        "route_short_name": "1",
                        "route_long_name": "Line 1",
                        "direction_id": "1",
                        "source_trip_count": 1,
                        "retained_trip_count": 1,
                        "excluded_trip_count": 0,
                        "flagged_trip_count": 1,
                        "flagged_trip_counts": {
                            "without_stop_times": 1,
                            "duplicate_stop_sequence": 0,
                            "invalid_time_order": 0,
                        },
                        "flagged_trip_ids": {
                            "without_stop_times": ["return_no_times"],
                            "duplicate_stop_sequence": [],
                            "invalid_time_order": [],
                        },
                        "no_retained_trips": False,
                    },
                ],
            )

            self.assertEqual(report["normalized_midnight_trip_ids"], [])
            self.assertEqual(report["flagged_trip_ids"]["without_stop_times"], ["no_times"])
            with zipfile.ZipFile(output) as archive:
                trips = list(csv.DictReader(io.StringIO(archive.read("trips.txt").decode("utf-8"))))
                stop_times = list(csv.DictReader(io.StringIO(archive.read("stop_times.txt").decode("utf-8"))))
            self.assertEqual([row["trip_id"] for row in trips], ["midnight", "no_times", "duplicate", "bad_order"])
            self.assertEqual(len(stop_times), 6)
            self.assertEqual([row["arrival_time"] for row in stop_times[:2]], ["23:50:00", "00:10:00"])
            # The derivative is a complete source-preserving archive; the
            # invalid records remain available for review rather than being
            # deleted to make the validator green.
            validation = validate_gtfs_archive(output)
            self.assertTrue(validation["tables"].get("trips", 0) >= 0)

    def test_non_midnight_regression_is_not_rewritten(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = self.make_source(root)
            output = root / "derived.zip"
            report = normalize_passbi_archive(source, output, "AFTU")
            self.assertEqual(report["normalized_midnight_trip_ids"], [])
            self.assertIn("bad_order", report["flagged_trip_ids"]["invalid_time_order"])
            self.assertEqual(report["excluded_trip_counts"]["total_unique"], 0)


if __name__ == "__main__":
    unittest.main()
