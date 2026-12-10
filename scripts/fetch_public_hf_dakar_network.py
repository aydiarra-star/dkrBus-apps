#!/usr/bin/env python3
"""Fetch the public Dakar Bus Network ODbL files into research-only artifacts."""
from __future__ import annotations

import csv
import hashlib
from collections import Counter, defaultdict
import io
import json
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

REPO = "PythonMindset/dakar-bus-network"
FILES = ("lignes_dakar.csv", "itineraires_dakar.csv", "arrets_geo.csv", "lieux_geo.csv")
BASE = f"https://huggingface.co/datasets/{REPO}/resolve/main"
OUT = Path("artifacts/public-hf-dakar-network")
OUT.mkdir(parents=True, exist_ok=True)

manifest = {
    "retrievedAt": datetime.now(timezone.utc).isoformat(),
    "dataset": REPO,
    "revision": "main (resolved by public download URL; pin commit hash before production reuse)",
    "license": "ODbL-1.0 (dataset card)",
    "policy": "Public unauthenticated GET only; research-only; never overwrite production routes, stops or timetables.",
    "files": [],
}
downloaded_rows = {}
for name in FILES:
    url = f"{BASE}/{name}"
    entry = {"name": name, "url": url, "status": "failed"}
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "DakarBus-public-data-audit/1.0", "Accept": "text/csv,*/*"},
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            raw = response.read(2_000_000 + 1)
            entry["httpStatus"] = response.status
            entry["contentType"] = response.headers.get("Content-Type")
            if response.status != 200:
                raise RuntimeError(f"HTTP {response.status}")
            if not raw or len(raw) > 2_000_000:
                raise RuntimeError(f"Unexpected payload size: {len(raw)}")
            text = raw.decode("utf-8-sig")
            if text.lstrip().startswith("<"):
                raise RuntimeError("HTML returned instead of CSV")
            reader = csv.DictReader(io.StringIO(text))
            if not reader.fieldnames or len(reader.fieldnames) < 2:
                raise RuntimeError("CSV header missing or malformed")
            rows = list(reader)
            downloaded_rows[name] = rows
            if not rows:
                raise RuntimeError("CSV contains no data rows")
            entry["columns"] = reader.fieldnames
            entry["rowCount"] = len(rows)
            entry["bytes"] = len(raw)
            entry["sha256"] = hashlib.sha256(raw).hexdigest()
            if name == "itineraires_dakar.csv":
                required = {"compagnie", "ligne", "ordre"}
                if not required.issubset(set(reader.fieldnames)):
                    raise RuntimeError(f"Missing itinerary columns: {sorted(required - set(reader.fieldnames))}")
            if name == "arrets_geo.csv":
                required = {"lat", "lon"}
                if not required.issubset(set(reader.fieldnames)):
                    raise RuntimeError(f"Missing coordinate columns: {sorted(required - set(reader.fieldnames))}")
                valid = missing = invalid = outside = 0
                for row in rows:
                    raw_lat, raw_lon = (row.get("lat") or "").strip(), (row.get("lon") or "").strip()
                    if not raw_lat or not raw_lon:
                        missing += 1
                        continue
                    try:
                        lat, lon = float(raw_lat), float(raw_lon)
                    except (TypeError, ValueError):
                        invalid += 1
                        continue
                    if 12 <= lat <= 17.5 and -17.8 <= lon <= -11.2:
                        valid += 1
                    else:
                        outside += 1
                entry["senegalCoordinateRows"] = valid
                entry["missingCoordinateRows"] = missing
                entry["invalidCoordinateValues"] = invalid
                entry["outsideSenegalCoordinates"] = outside
                entry["confidenceCounts"] = dict(Counter((r.get("confiance") or "missing") for r in rows))
            entry["status"] = "downloaded"
            (OUT / name).write_bytes(raw)
    except Exception as exc:  # noqa: BLE001 - record source failures without hiding them
        entry["error"] = str(exc)
    manifest["files"].append(entry)

manifest["downloadedFiles"] = sum(f["status"] == "downloaded" for f in manifest["files"])
manifest["allFilesDownloaded"] = manifest["downloadedFiles"] == len(FILES)
manifest["warnings"] = [
    "Dataset card declares ODbL-1.0; preserve attribution and ODbL obligations on derived database outputs.",
    "Dataset card states some DDD lines are known only by termini and some places are missing.",
    "The dataset viewer reports a schema-cast error because its four CSVs have different schemas; inspect files separately.",
    "This dataset contains routes/stops/geographic coordinates, not live vehicle GPS or stop-by-stop timetables.",
    "Pin the resolved Hugging Face commit hash and validate all line/stop crosswalks before any production use.",
]
(OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(OUT / "README.md").write_text(
    "# Dakar Bus Network — public research snapshot\n\n"
    "Source: https://huggingface.co/datasets/PythonMindset/dakar-bus-network\n"
    "License declared by dataset card: ODbL-1.0.\n"
    "Files are stored separately because their CSV schemas differ.\n"
    "This is static route/stop/coordinate data, not a GPS or timetable feed.\n"
    "See manifest.json for retrieval status, schemas, row counts and SHA-256 checksums.\n",
    encoding="utf-8",
)
print(json.dumps(manifest, ensure_ascii=False, indent=2))
if manifest["downloadedFiles"] != len(FILES):
    raise SystemExit("One or more public Hugging Face CSV files could not be downloaded and validated.")
