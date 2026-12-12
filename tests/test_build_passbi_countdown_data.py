import hashlib
import io
import tarfile
import tempfile
import unittest
from pathlib import Path
import zipfile
from unittest.mock import patch

from tools import build_passbi_countdown_data as builder


def make_zip(tables: dict[str, str]) -> bytes:
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name, value in tables.items():
            archive.writestr(name, value)
    return output.getvalue()


class PassBiProjectionTests(unittest.TestCase):
    def test_pinned_codeload_archive_extracts_only_hash_verified_feed_bytes(self):
        source = b"fixed source archive bytes"
        digest = hashlib.sha256(source).hexdigest()
        feeds = {network: (f"{network}.zip", digest, len(source), "Fixture", "2022-01-01", "2023-12-31") for network in builder.FEEDS}
        for root in ("passbi_core", "impactsolutionsas-passbi_core-7a2b998"):
            with self.subTest(root=root), tempfile.TemporaryDirectory() as cache:
                archive_bytes = io.BytesIO()
                with tarfile.open(fileobj=archive_bytes, mode="w:gz") as archive:
                    for network in feeds:
                        info = tarfile.TarInfo(f"{root}/gtfs_folder/{network}.zip")
                        info.size = len(source)
                        archive.addfile(info, io.BytesIO(source))
                with patch.object(builder, "FEEDS", feeds), patch.object(builder.urllib.request, "urlopen", side_effect=[
                    builder.urllib.error.URLError("EOF"), io.BytesIO(archive_bytes.getvalue()),
                ]) as fetch:
                    for network in feeds:
                        self.assertEqual(builder.fetch_feed(network, Path(cache)), source)
                        self.assertEqual((Path(cache) / f"{network}.zip").read_bytes(), source)
                    self.assertEqual(fetch.call_count, 2)
                    self.assertTrue(fetch.call_args.args[0].full_url.endswith(f"/legacy.tar.gz/{builder.COMMIT}"))

    def test_pinned_archive_reader_rejects_decompressed_byte_limit(self):
        reader = builder._BoundedArchiveReader(io.BytesIO(b"123456"), 5)
        with self.assertRaisesRegex(ValueError, "128 MiB uncompressed limit"):
            reader.read(6)

    def test_pinned_archive_rejects_wrong_directory_and_duplicate_feed_members(self):
        source = b"fixed source archive bytes"
        digest = hashlib.sha256(source).hexdigest()
        original = builder.FEEDS
        builder.FEEDS = {network: (f"{network}.zip", digest, len(source), "Fixture", "2022-01-01", "2023-12-31") for network in original}
        try:
            for invalid_case in ("wrong_directory", "wrong_root", "wrong_commit", "mixed_roots", "duplicate"):
                archive_bytes = io.BytesIO()
                with tarfile.open(fileobj=archive_bytes, mode="w:gz") as archive:
                    for network in original:
                        root = "another_root" if invalid_case == "wrong_root" and network == "TER" else "passbi_core"
                        if invalid_case == "wrong_commit":
                            root = "impactsolutionsas-passbi_core-7a2b999"
                        if invalid_case == "mixed_roots" and network == "AFTU":
                            root = f"impactsolutionsas-passbi_core-{builder.COMMIT[:7]}"
                        folder = "not_gtfs_folder" if invalid_case == "wrong_directory" and network == "TER" else "gtfs_folder"
                        path = f"{root}/{folder}/{network}.zip"
                        info = tarfile.TarInfo(path)
                        info.size = len(source)
                        archive.addfile(info, io.BytesIO(source))
                    if invalid_case == "duplicate":
                        info = tarfile.TarInfo("passbi_core/gtfs_folder/TER.zip")
                        info.size = len(source)
                        archive.addfile(info, io.BytesIO(source))
                response = unittest.mock.Mock()
                response.__enter__ = lambda self: self
                response.__exit__ = lambda *args: None
                response.read.return_value = archive_bytes.getvalue()
                with tempfile.TemporaryDirectory() as cache:
                    with patch.object(builder.urllib.request, "urlopen", return_value=response):
                        with self.assertRaisesRegex(ValueError, "missing exact feeds|invalid|duplicate feed"):
                            builder.fetch_pinned_archive(Path(cache))
                    self.assertEqual(list(Path(cache).glob("*.zip")), [])
        finally:
            builder.FEEDS = original

    def parse(self, network: str, data: bytes, valid_from: str = "2022-01-01", valid_to: str = "2023-12-31"):
        original = builder.FEEDS
        builder.FEEDS = {**original, network: ("fixture.zip", hashlib.sha256(data).hexdigest(), len(data), "Fixture operator", valid_from, valid_to)}
        try:
            return builder.parse_feed(network, data)
        finally:
            builder.FEEDS = original

    def test_preserves_native_ids_rolling_dates_and_quarantines_duplicate_trip(self):
        data = make_zip({
            "routes.txt": "route_id,route_short_name,route_long_name,route_type\nR1,7,Origin - Destination,3\n",
            "stops.txt": "stop_id,stop_name,stop_lat,stop_lon\nS1,Stop One,14.7,-17.4\nS2,Stop Two,14.8,-17.5\n",
            "calendar.txt": "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nWK,1,1,1,1,1,0,0,20220101,20231231\n",
            "calendar_dates.txt": "service_id,date,exception_type\nWK,20220404,2\n",
            "trips.txt": "route_id,service_id,trip_id,direction_id,trip_headsign\nR1,WK,T1,0,\nR1,WK,T2,1,\nR1,WK,T3,0,\nR1,WK,T4,0,\nR1,WK,T5,0,\n",
            "stop_times.txt": "trip_id,arrival_time,departure_time,stop_id,stop_sequence\nT1,08:00:00,08:00:00,S1,1\nT1,08:10:00,08:10:00,S2,2\nT2,09:00:00,09:00:00,S1,1\nT2,09:10:00,09:10:00,S2,2\nT3,10:00:00,10:00:00,S1,1\nT3,10:01:00,10:01:00,S1,1\nT4,11:00:00,11:00:00,S1,1\nORPHAN,12:00:00,12:00:00,S9,9\n",
        })
        result = self.parse("DDD", data)
        self.assertEqual(result["meta"]["calendar_mode"], "ROLLING")
        self.assertEqual(result["meta"]["source_valid_to"], "2023-12-31")
        self.assertEqual([row[0] for row in result["routes"]], ["R1"])
        self.assertEqual(result["exceptions"], [["WK", "20220404", 2]])
        self.assertEqual(result["meta"]["trip_without_stop_times"], 1)
        self.assertEqual(result["meta"]["trip_quarantined"], 1)
        self.assertEqual(result["meta"]["trip_flagged"], 2)
        self.assertEqual(result["meta"]["trip_count"], 5)
        self.assertEqual(result["meta"]["source_trip_count"], 5)
        self.assertEqual(result["quarantined_trip_indexes"], [2, 4])
        self.assertEqual(len(result["unmapped_stop_times"]), 1)
        self.assertEqual(result["meta"]["unmapped_stop_time_count"], 1)
        self.assertEqual(result["meta"]["source_stop_time_count"], 8)

    def test_compact_network_summary_keeps_weekly_boardable_departures_only(self):
        data = make_zip({
            "routes.txt": "route_id,route_short_name,route_long_name,route_type\nR1,7,Origin - Destination,3\n",
            "stops.txt": "stop_id,stop_name,stop_lat,stop_lon\nS1,Stop One,14.7,-17.4\nS2,Stop Two,14.8,-17.5\n",
            "calendar.txt": "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nWK,1,1,1,1,1,0,0,20220101,20231231\n",
            "trips.txt": "route_id,service_id,trip_id\nR1,WK,T1\n",
            "stop_times.txt": "trip_id,arrival_time,departure_time,stop_id,stop_sequence,pickup_type\nT1,08:00:00,08:00:00,S1,1,0\nT1,08:10:00,08:10:00,S2,2,0\n",
        })
        feed = self.parse("DDD", data)
        summary = builder.build_network_summary(feed)
        self.assertEqual(summary["network"], "DDD")
        self.assertEqual(summary["time_semantics"], "SCHEDULED_ONLY")
        self.assertEqual(summary["weekdays"][0], [[8 * 3600, "7", "Stop One", "R1"]])
        self.assertEqual(summary["weekdays"][4], [[8 * 3600, "7", "Stop One", "R1"]])
        self.assertEqual(summary["weekdays"][5], [])

    def test_network_summary_keeps_two_lines_departing_at_the_same_time(self):
        data = make_zip({
            "routes.txt": "route_id,route_short_name,route_long_name,route_type\nR1,7,Origin A - Destination A,3\nR2,73,Origin B - Destination B,3\n",
            "stops.txt": "stop_id,stop_name,stop_lat,stop_lon\nS1,Stop One,14.7,-17.4\nS2,Stop Two,14.8,-17.5\nS3,Terminal A,14.9,-17.6\nS4,Terminal B,14.6,-17.3\n",
            "calendar.txt": "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nWK,1,1,1,1,1,1,1,20220101,20231231\n",
            "trips.txt": "route_id,service_id,trip_id\nR1,WK,T1\nR2,WK,T2\n",
            "stop_times.txt": "trip_id,arrival_time,departure_time,stop_id,stop_sequence,pickup_type\nT1,08:00:00,08:00:00,S1,1,0\nT1,08:10:00,08:10:00,S3,2,0\nT2,08:00:00,08:00:00,S2,1,0\nT2,08:12:00,08:12:00,S4,2,0\n",
        })
        feed = self.parse("DDD", data)
        summary = builder.build_network_summary(feed)
        expected = [[8 * 3600, "7", "Stop One", "R1"], [8 * 3600, "73", "Stop Two", "R2"]]
        self.assertEqual(summary["weekdays"][0], expected)
        self.assertEqual(summary["weekdays"][6], expected)

    def test_network_summary_keeps_each_trip_origin_and_skips_downstream_stops(self):
        data = make_zip({
            "routes.txt": "route_id,route_short_name,route_long_name,route_type\nR1,7,Origin - Destination,3\n",
            "stops.txt": "stop_id,stop_name,stop_lat,stop_lon\nS1,Stop One,14.7,-17.4\nS2,Stop Two,14.8,-17.5\nS3,Stop Three,14.9,-17.6\n",
            "calendar.txt": "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nWK,1,1,1,1,1,1,1,20220101,20231231\n",
            "trips.txt": "route_id,service_id,trip_id\nR1,WK,T1\nR1,WK,T2\n",
            "stop_times.txt": "trip_id,arrival_time,departure_time,stop_id,stop_sequence,pickup_type\nT1,08:00:00,08:00:00,S1,1,0\nT1,08:10:00,08:10:00,S2,2,0\nT2,09:00:00,09:00:00,S3,1,0\nT2,09:10:00,09:10:00,S2,2,0\n",
        })
        feed = self.parse("DDD", data)
        summary = builder.build_network_summary(feed)
        expected = [[8 * 3600, "7", "Stop One", "R1"], [9 * 3600, "7", "Stop Three", "R1"]]
        self.assertEqual(summary["weekdays"][0], expected)
        self.assertEqual(summary["weekdays"][6], expected)

    def test_normalizes_historical_calendar_dates_header_without_mutating_source(self):
        data = make_zip({
            "routes.txt": "route_id,route_short_name,route_long_name,route_type\nR1,7,Origin - Destination,3\n",
            "stops.txt": "stop_id,stop_name,stop_lat,stop_lon\nS1,Stop One,14.7,-17.4\n",
            "calendar.txt": "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nWK,1,0,0,0,0,0,0,20220101,20231231\n",
            "calendar_dates.txt": "service_id;date;exception_type\nWK,20220404,2\n",
            "trips.txt": "route_id,service_id,trip_id\nR1,WK,T1\n",
            "stop_times.txt": "trip_id,arrival_time,departure_time,stop_id,stop_sequence\nT1,08:00:00,08:00:00,S1,1\n",
        })
        result = self.parse("DDD", data)
        self.assertEqual(result["exceptions"], [["WK", "20220404", 2]])

    def test_derives_brt_rolling_weekday_mask_from_dated_additions(self):
        data = make_zip({
            "routes.txt": "route_id,route_short_name,route_long_name,route_type\nB1,B1,Guediawaye - Petersen,3\n",
            "stops.txt": "stop_id,stop_name,stop_lat,stop_lon\nS1,Stop One,14.7,-17.4\n",
            "calendar.txt": "",
            "calendar_dates.txt": "service_id,date,exception_type\nSVC,20241024,1\nSVC,20241025,1\n",
            "trips.txt": "route_id,service_id,trip_id\nB1,SVC,T1\n",
            "stop_times.txt": "trip_id,arrival_time,departure_time,stop_id,stop_sequence\nT1,08:00:00,08:00:00,S1,1\n",
        })
        result = self.parse("BRT", data, "2024-10-24", "2024-12-31")
        self.assertEqual(result["services"][0][0], "SVC")
        self.assertEqual(result["services"][0][1], (1 << 3) | (1 << 4))
        self.assertEqual(result["exceptions"], [["SVC", "20241024", 1], ["SVC", "20241025", 1]])

    def test_quarantines_time_reversal_and_keeps_source_stop_times(self):
        data = make_zip({
            "routes.txt": "route_id,route_short_name,route_long_name,route_type\nR1,7,Origin - Destination,3\n",
            "stops.txt": "stop_id,stop_name,stop_lat,stop_lon\nS1,Stop One,14.7,-17.4\nS2,Stop Two,14.8,-17.5\n",
            "calendar.txt": "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nWK,1,1,1,1,1,0,0,20220101,20231231\n",
            "trips.txt": "route_id,service_id,trip_id\nR1,WK,T1\n",
            "stop_times.txt": "trip_id,arrival_time,departure_time,stop_id,stop_sequence\nT1,08:00:00,08:00:00,S1,1\nT1,07:59:00,07:59:00,S2,2\n",
        })
        result = self.parse("TER", data)
        self.assertEqual(result["meta"]["trip_quarantined"], 1)
        self.assertEqual(len(result["stop_times"]), 2)
        self.assertEqual(result["quarantined_trip_indexes"], [0])


if __name__ == "__main__":
    unittest.main()
