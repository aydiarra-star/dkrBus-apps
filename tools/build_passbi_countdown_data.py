#!/usr/bin/env python3
"""Build a display-only timetable projection from pinned GTFS feeds.

Original ZIP bytes are never modified. The derived archive retains every source
trip, stop_time and shape. Anomaly flags remain attached to their source trip;
the countdown calculation skips only records whose departure cannot be
computed unambiguously.
"""
from __future__ import annotations
import argparse, csv, gzip, hashlib, io, json, sys, tarfile, tempfile, urllib.error, urllib.request, zipfile
from collections import defaultdict
from datetime import datetime
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts.normalize_passbi_gtfs import normalize_passbi_archive

COMMIT = "7a2b99824699cb10daf69852c8fbecb746200d77"
BASE = f"https://raw.githubusercontent.com/impactsolutionsas/passbi_core/{COMMIT}/gtfs_folder"
FEEDS = {
 "TER": ("gtfs_TER.zip", "09cb31f4291b28aae072b9b053dc31d06154a7eeb8c212b4bc08825823197408", 109650, "SETER", "2025-08-18", "2025-08-31"),
 "BRT": ("gtfs_BRT.zip", "f5e27b7ee446d52a6c32961db3684637cb0ebb319bb80883c82bcc47104e46c4", 520189, "BRT / Dakar Mobilité", "2024-10-24", "2024-12-31"),
 "DDD": ("gtfs_Dem_Dikk.zip", "578323c9fa4375313d57c4120071da3d0da499eb9216e5a4a22a28ffae707159", 2635299, "Dakar Dem Dikk", "2022-01-01", "2023-12-31"),
 "AFTU": ("gtfs_AFTU.zip", "7fae6b438de6177ff1d777546684e83c8882927b67efa4645dbecca3d77af428", 10693791, "AFTU", "2022-01-01", "2023-12-31"),
}
DATE_SOURCE = "2026-02-10"

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def time_sec(value: str | None) -> int | None:
    if not value:
        return None
    try:
        h, m, s = (int(part) for part in value.split(":"))
        if h < 0 or m < 0 or m > 59 or s < 0 or s > 59:
            return None
        return h * 3600 + m * 60 + s
    except (ValueError, AttributeError):
        return None

def read_table(archive: zipfile.ZipFile, name: str) -> list[dict[str, str]]:
    member = next((item for item in archive.namelist() if item.endswith(name)), None)
    if member is None:
        return []
    lines = archive.read(member).decode("utf-8-sig").splitlines()
    if not lines:
        return []
    # Historical DDD/AFTU exception files have a semicolon header but comma rows.
    if name == "calendar_dates.txt" and ";" in lines[0] and "," not in lines[0] and len(lines) > 1 and "," in lines[1] and ";" not in lines[1]:
        lines[0] = lines[0].replace(";", ",")
    return list(csv.DictReader(io.StringIO("\n".join(lines))))

def parse_feed(network: str, zip_bytes: bytes, *, source_bytes: bytes | None = None, normalization: dict | None = None) -> dict:
    filename, expected, size, operator, valid_from, valid_to = FEEDS[network]
    original = source_bytes if source_bytes is not None else zip_bytes
    actual = sha256(original)
    if len(original) != size or actual != expected:
        raise ValueError(f"{network}: source size/SHA-256 mismatch")
    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as archive:
        routes_raw = read_table(archive, "routes.txt")
        stops_raw = read_table(archive, "stops.txt")
        trips_raw = read_table(archive, "trips.txt")
        stop_times_raw = read_table(archive, "stop_times.txt")
        calendar_raw = read_table(archive, "calendar.txt")
        exceptions_raw = read_table(archive, "calendar_dates.txt")

    routes, route_index = [], {}
    for route in routes_raw:
        route_id = route.get("route_id")
        if not route_id:
            continue
        route_index[route_id] = len(routes)
        routes.append([route_id, route.get("route_short_name") or route_id,
                       route.get("route_long_name") or route.get("route_short_name") or route_id,
                       int(route.get("route_type") or 3)])

    stops, stop_index = [], {}
    for stop in stops_raw:
        stop_id = stop.get("stop_id")
        if not stop_id:
            continue
        try:
            lat, lon = float(stop.get("stop_lat") or "nan"), float(stop.get("stop_lon") or "nan")
        except ValueError:
            lat = lon = float("nan")
        stop_index[stop_id] = len(stops)
        stops.append([stop_id, stop.get("stop_name") or stop_id, lat, lon, 0])

    services, service_index = [], {}
    day_keys = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")
    for calendar in calendar_raw:
        service_id = calendar.get("service_id")
        if not service_id:
            continue
        mask = sum(1 << index for index, key in enumerate(day_keys) if calendar.get(key) == "1")
        service_index[service_id] = len(services)
        services.append([service_id, mask, calendar.get("start_date") or "", calendar.get("end_date") or ""])

    exceptions = []
    for exception in exceptions_raw:
        try:
            kind = int(exception.get("exception_type") or "0")
        except ValueError:
            kind = 0
        if exception.get("service_id") and exception.get("date"):
            exceptions.append([exception["service_id"], exception["date"], kind])

    # BRT has an empty calendar.txt. Derive weekday masks from its own dated
    # additions, while preserving every original calendar_dates exception.
    if not services and exceptions:
        masks: dict[str, int] = {}
        for service_id, date, kind in exceptions:
            if kind != 1 or len(date) != 8:
                continue
            try:
                weekday = datetime.strptime(date, "%Y%m%d").weekday()
            except ValueError:
                continue
            masks[service_id] = masks.get(service_id, 0) | (1 << weekday)
        for service_id, mask in masks.items():
            dates = [item[1] for item in exceptions if item[0] == service_id and item[2] == 1]
            service_index[service_id] = len(services)
            services.append([service_id, mask, min(dates), max(dates)])

    trips, trip_index = [], {}
    for trip in trips_raw:
        trip_id = trip.get("trip_id")
        if not trip_id:
            continue
        trip_index[trip_id] = len(trips)
        trips.append([trip_id, route_index.get(trip.get("route_id"), -1),
                      service_index.get(trip.get("service_id"), -1),
                      trip.get("direction_id") or "", trip.get("trip_headsign") or ""])

    stop_times, used_stops, unmapped_stop_times = [], set(), []
    for stop_time in stop_times_raw:
        trip_idx = trip_index.get(stop_time.get("trip_id"))
        stop_idx = stop_index.get(stop_time.get("stop_id"))
        if trip_idx is None or stop_idx is None:
            unmapped_stop_times.append(stop_time)
            continue
        try:
            sequence = int(stop_time.get("stop_sequence") or 0)
        except ValueError:
            sequence = 0
        try:
            pickup_type = int(stop_time.get("pickup_type") or 0)
        except ValueError:
            pickup_type = -1
        stop_times.append([trip_idx, stop_idx, sequence,
                           time_sec(stop_time.get("arrival_time")),
                           time_sec(stop_time.get("departure_time")), pickup_type])
        used_stops.add(stop_idx)
    for index, stop in enumerate(stops):
        stop[4] = 1 if index in used_stops else 0
    stop_times.sort(key=lambda row: (row[0], row[2], row[1]))

    by_trip: dict[int, list[list[int | None]]] = defaultdict(list)
    for row in stop_times:
        by_trip[row[0]].append(row)
    quarantined, no_times = {}, []
    for trip_idx in range(len(trips)):
        rows = by_trip.get(trip_idx, [])
        if not rows:
            no_times.append(trip_idx)
            continue
        sequences = [row[2] for row in rows]
        if len(sequences) != len(set(sequences)):
            quarantined[trip_idx] = "DUPLICATE_STOP_SEQUENCE"
            continue
        ordered = sorted(rows, key=lambda row: row[2])
        previous = -1
        for row in ordered:
            arrival, departure = row[3], row[4]
            if arrival is not None and departure is not None and departure < arrival:
                quarantined[trip_idx] = "DEPARTURE_BEFORE_ARRIVAL"
                break
            instant = departure if departure is not None else arrival
            if instant is not None and previous > instant:
                quarantined[trip_idx] = "TIME_BEFORE_PREVIOUS_STOP"
                break
            if instant is not None:
                previous = instant

    payload = {
      "meta": {
        "network": network, "source": "PassBi (impactsolutionsas/passbi_core)",
        "source_commit": COMMIT, "source_date": DATE_SOURCE, "source_sha256": actual,
        "source_bytes": len(original), "derived_archive_bytes": len(zip_bytes), "derived_archive_sha256": sha256(zip_bytes), "source_valid_from": valid_from, "source_valid_to": valid_to,
        "operational_status": "ACTIVE", "calendar_mode": "ROLLING",
        "time_semantics": "SCHEDULED_ONLY", "calendar_basis": "WEEKLY_CALENDAR" if calendar_raw else ("WEEKDAYS_DERIVED_FROM_DATED_EXCEPTIONS" if exceptions else "NONE"), "operator": operator,
        "trip_count": len(trips),
        "source_trip_count": len(trips),
        "stop_time_count": len(stop_times),
        "source_stop_time_count": normalization["retained_counts"]["stop_times"] if normalization else len(stop_times) + len(unmapped_stop_times),
        "unmapped_stop_time_count": len(unmapped_stop_times),
        "trip_without_stop_times": normalization["flagged_trip_counts"]["without_stop_times"] if normalization else len(no_times),
        "trip_quarantined": (normalization["flagged_trip_counts"]["duplicate_stop_sequence"] + normalization["flagged_trip_counts"]["invalid_time_order"]) if normalization else len(quarantined),
        "trip_flagged": normalization["flagged_trip_counts"]["total_unique"] if normalization else len(no_times) + len(quarantined),
        "quarantined_trip_reasons": ({"DUPLICATE_STOP_SEQUENCE": normalization["flagged_trip_counts"]["duplicate_stop_sequence"], "INVALID_TIME_ORDER": normalization["flagged_trip_counts"]["invalid_time_order"]} if normalization else {key: sum(1 for value in quarantined.values() if value == key) for key in sorted(set(quarantined.values()))}),
        "normalized_midnight_trip_count": 0,
      },
      "routes": routes, "stops": stops, "services": services, "exceptions": exceptions,
      "trips": trips, "stop_times": stop_times,
      "unmapped_stop_times": unmapped_stop_times,
      "quarantined_trip_indexes": sorted(
          set(quarantined) | set(no_times) |
          {index for index, trip in enumerate(trips)
           if normalization and trip[0] in set(
               normalization["flagged_trip_ids"]["without_stop_times"] +
               normalization["flagged_trip_ids"]["duplicate_stop_sequence"] +
               normalization["flagged_trip_ids"]["invalid_time_order"]
           )}
      ),
    }
    return payload

class _BoundedArchiveReader:
    """Cap bytes emitted by gzip before tarfile can consume a decompression bomb."""
    def __init__(self, stream, limit: int):
        self.stream = stream
        self.remaining = limit

    def read(self, size: int = -1) -> bytes:
        request_size = self.remaining + 1 if size < 0 else min(size, self.remaining + 1)
        data = self.stream.read(request_size)
        if len(data) > self.remaining:
            raise ValueError("Pinned PassBi archive exceeds 128 MiB uncompressed limit")
        self.remaining -= len(data)
        return data


def fetch_pinned_archive(cache_dir: Path) -> None:
    """Cache only the four exact, hash-pinned feeds from the immutable archive.

    Both compressed and decompressed archive sizes, member count, aggregate
    member size, member paths, duplicate targets, per-feed sizes and hashes
    are bounded/validated before a feed is admitted to the cache.
    """
    url = f"https://codeload.github.com/impactsolutionsas/passbi_core/legacy.tar.gz/{COMMIT}"
    request = urllib.request.Request(url, headers={"User-Agent": "dkrBus-apps-passbi-countdown/1.0"})
    with urllib.request.urlopen(request, timeout=90) as response:
        archive_bytes = response.read(32 * 1024 * 1024 + 1)
    if len(archive_bytes) > 32 * 1024 * 1024:
        raise ValueError("Pinned PassBi source archive exceeds 32 MiB compressed limit")

    expected = {feed[0]: (feed[2], feed[1]) for feed in FEEDS.values()}
    cache_dir.mkdir(parents=True, exist_ok=True)
    # GitHub legacy.tar.gz currently prefixes files with owner-repo-shortSHA.
    # Accept only this pinned root or the original literal root, never a mix.
    roots = {"passbi_core", f"impactsolutionsas-passbi_core-{COMMIT[:7]}"}
    feed_root: str | None = None
    found: set[str] = set()
    extracted: dict[str, bytes] = {}
    member_count = 0
    aggregate_member_bytes = 0
    with gzip.GzipFile(fileobj=io.BytesIO(archive_bytes), mode="rb") as decompressed:
        bounded = _BoundedArchiveReader(decompressed, 128 * 1024 * 1024)
        with tarfile.open(fileobj=bounded, mode="r|") as archive:
            for member in archive:
                member_count += 1
                if member_count > 10_000:
                    raise ValueError("Pinned PassBi archive exceeds 10,000 members")
                aggregate_member_bytes += max(member.size, 0)
                if aggregate_member_bytes > 64 * 1024 * 1024:
                    raise ValueError("Pinned PassBi archive exceeds 64 MiB aggregate member size")
                parts = Path(member.name).parts
                if len(parts) < 3 or parts[-2] != "gtfs_folder":
                    continue
                filename = parts[-1]
                if filename not in expected:
                    continue
                if (len(parts) != 3 or parts[0] not in roots or feed_root not in (None, parts[0])
                        or member.name != f"{parts[0]}/gtfs_folder/{filename}" or not member.isfile()):
                    raise ValueError(f"Pinned PassBi archive member path/type invalid: {member.name}")
                feed_root = parts[0]
                if filename in found:
                    raise ValueError(f"Pinned PassBi archive contains duplicate feed: {filename}")
                expected_size, expected_hash = expected[filename]
                if member.size != expected_size:
                    raise ValueError(f"Pinned PassBi archive member size invalid: {member.name}")
                source = archive.extractfile(member)
                if source is None:
                    raise ValueError(f"Cannot read pinned PassBi archive member: {member.name}")
                with source:
                    data = source.read(expected_size + 1)
                if len(data) != expected_size or sha256(data) != expected_hash:
                    raise ValueError(f"{filename}: pinned source size/SHA-256 mismatch")
                extracted[filename] = data
                found.add(filename)

    missing = set(expected) - found
    if missing:
        raise ValueError(f"Pinned PassBi archive missing exact feeds: {', '.join(sorted(missing))}")

    # Commit to cache only after the entire archive has passed every check.
    for filename, data in extracted.items():
        (cache_dir / filename).write_bytes(data)


def fetch_feed(network: str, cache_dir: Path) -> bytes:
    filename, expected, size, *_ = FEEDS[network]
    cached = cache_dir / filename
    if cached.exists():
        data = cached.read_bytes()
    else:
        request = urllib.request.Request(f"{BASE}/{filename}", headers={"User-Agent": "dkrBus-apps-passbi-countdown/1.0"})
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                data = response.read(size + 1)
        except (urllib.error.URLError, TimeoutError, OSError):
            fetch_pinned_archive(cache_dir)
            data = (cache_dir / filename).read_bytes()
        if len(data) == size and sha256(data) == expected:
            cache_dir.mkdir(parents=True, exist_ok=True)
            cached.write_bytes(data)
    if len(data) != size or sha256(data) != expected:
        raise ValueError(f"{network}: source size/SHA-256 mismatch")
    return data

def build_network_summary(payload: dict) -> dict:
    """Small weekly index for the always-visible network tiles."""
    trips, routes, stops, services = payload["trips"], payload["routes"], payload["stops"], payload["services"]
    last_sequence = [-1] * len(trips)
    for trip_index, _stop_index, sequence, *_ in payload["stop_times"]:
        if 0 <= trip_index < len(last_sequence) and sequence > last_sequence[trip_index]:
            last_sequence[trip_index] = sequence
    quarantined = set(payload["quarantined_trip_indexes"])
    # A network-wide tile needs one boardable origin departure per trip,
    # not every downstream stop-time. Keeping every stop inflated AFTU's
    # weekly JSON and left its mobile countdown loading. Preserve every trip
    # (so later departures remain available throughout the day), while
    # retaining simultaneous departures on distinct routes.
    weekdays: list[dict[tuple[int, str], list]] = [dict() for _ in range(7)]
    seen_trips: list[set[int]] = [set() for _ in range(7)]
    for trip_index, stop_index, sequence, _arrival, departure, pickup_type in payload["stop_times"]:
        if departure is None or departure < 0 or pickup_type != 0:
            continue
        if trip_index in quarantined or not (0 <= trip_index < len(trips)) or sequence >= last_sequence[trip_index]:
            continue
        trip = trips[trip_index]
        route_index, service_index = trip[1], trip[2]
        if not (0 <= route_index < len(routes) and 0 <= service_index < len(services) and 0 <= stop_index < len(stops)):
            continue
        mask = services[service_index][1]
        route_id = routes[route_index][0]
        row = [departure, routes[route_index][1], stops[stop_index][1], route_id]
        key = (departure, route_id)
        for weekday in range(7):
            if not (mask & (1 << weekday)) or trip_index in seen_trips[weekday]:
                continue
            weekdays[weekday][key] = row
            seen_trips[weekday].add(trip_index)
    return {"network": payload["meta"]["network"], "calendar_mode": "ROLLING",
            "time_semantics": "SCHEDULED_ONLY",
            "weekdays": [[rows[key] for key in sorted(rows)] for rows in weekdays]}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", type=Path, default=Path("public/data/passbi"))
    parser.add_argument("--cache-dir", type=Path, default=Path(".cache/passbi"))
    parser.add_argument("--input-dir", type=Path, help="Use already downloaded source ZIPs (offline reproducibility)")
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    if args.input_dir:
        args.cache_dir = args.input_dir
    args.cache_dir.mkdir(parents=True, exist_ok=True)
    report = []
    for network in ("TER", "BRT", "DDD", "AFTU"):
        source = fetch_feed(network, args.cache_dir)
        with tempfile.TemporaryDirectory(prefix=f"passbi-{network.lower()}-") as directory:
            source_path = Path(directory) / FEEDS[network][0]
            derived_path = Path(directory) / f"{network.lower()}-schedule-safe.zip"
            source_path.write_bytes(source)
            normalization = normalize_passbi_archive(source_path, derived_path, network)
            derived = derived_path.read_bytes()
            payload = parse_feed(network, derived, source_bytes=source, normalization=normalization)
        raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode()
        target = args.output_dir / f"{network.lower()}.json.gz"
        with target.open("wb") as handle:
            with gzip.GzipFile(fileobj=handle, mode="wb", mtime=0, compresslevel=9) as compressed:
                compressed.write(raw)
        summary = build_network_summary(payload)
        summary_target = args.output_dir / f"{network.lower()}-summary.json"
        summary_target.write_text(json.dumps(summary, ensure_ascii=False, separators=(",", ":")) + "\n")
        report.append({"network": network, "file": target.name, "gzip_bytes": target.stat().st_size,
                       "json_bytes": len(raw), **payload["meta"]})
    manifest = {"source_commit": COMMIT, "calendar_mode": "ROLLING",
                "operational_status": "ACTIVE", "time_semantics": "SCHEDULED_ONLY", "feeds": report}
    (args.output_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps(report, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
