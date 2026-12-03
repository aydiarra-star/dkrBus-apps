from __future__ import annotations

import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

from scripts.export_static_gtfs import build_static_export


class StaticGtfsExportUnavailableTests(unittest.TestCase):
    def test_no_publication_replaces_old_assets_with_unavailable_manifest(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            published = root / "published"
            output = root / "public" / "data" / "network"
            output.mkdir(parents=True)
            (output / "passenger-network.json").write_text('{"stale":true}', encoding="utf-8")
            (output / "manifest.json").write_text('{"status":"PUBLISHED"}', encoding="utf-8")

            manifest = build_static_export(
                published,
                output,
                now=datetime(2026, 12, 3, 12, tzinfo=timezone.utc),
            )

            self.assertEqual(manifest["status"], "UNAVAILABLE")
            self.assertIsNone(manifest["snapshot_id"])
            self.assertFalse(manifest["capabilities"]["routes"])
            self.assertFalse(manifest["capabilities"]["passenger_network"])
            self.assertFalse(manifest["capabilities"]["realtime"])
            self.assertEqual({path.name for path in output.iterdir()}, {"manifest.json"})
            written = json.loads((output / "manifest.json").read_text(encoding="utf-8"))
            self.assertEqual(written, manifest)

    def test_corrupt_publication_journal_fails_closed_and_removes_old_bundle(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            published = root / "published"
            published.mkdir()
            (published / "publication.jsonl").write_text('{"entry_id":"tampered"}\n', encoding="utf-8")
            output = root / "network"
            output.mkdir()
            (output / "routes.json").write_text('{"old":true}', encoding="utf-8")

            manifest = build_static_export(
                published,
                output,
                now=datetime(2026, 12, 3, 12, tzinfo=timezone.utc),
            )

            self.assertEqual(manifest["status"], "UNAVAILABLE")
            self.assertIn("journal", manifest["reason"].lower())
            self.assertEqual({path.name for path in output.iterdir()}, {"manifest.json"})

    def test_naive_evaluation_datetime_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            with self.assertRaisesRegex(ValueError, "fuseau horaire"):
                build_static_export(
                    Path(temporary) / "published",
                    Path(temporary) / "network",
                    now=datetime(2026, 12, 3, 12),
                )


if __name__ == "__main__":
    unittest.main()
