#!/usr/bin/env python3
"""Compare the public ODbL route/stop dataset with Dakar Bus' current inventory.

This produces research-only candidate matches. It never writes application data.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

GENERIC_STOPS = {"arret de bus", "stop", "arret", "terminus", "bus stop"}


def normalize(value: str) -> str:
    value = unicodedata.normalize("NFKD", str(value or ""))
    value = "".join(ch for ch in value if not unicodedata.combining(ch))
    value = re.sub(r"[^a-z0-9]+", " ", value.lower())
    return " ".join(value.split())


def parse_line_code(value: str) -> str:
    match = re.match(r"^\s*Ligne\s+(.+?)\s*$", str(value or ""), re.IGNORECASE)
    return (match.group(1) if match else str(value or "")).strip()


def classify_termini(origin: str, destination: str, pairs: list[tuple[str, str]]) -> str:
    direct = any(normalize(a) == normalize(origin) and normalize(b) == normalize(destination) for a, b in pairs)
    reverse = any(normalize(a) == normalize(destination) and normalize(b) == normalize(origin) for a, b in pairs)
    if direct and reverse:
        return "direct_and_reverse"
    if direct:
        return "direct"
    if reverse:
        return "reversed"
    return "code_only" if pairs else "no_code_match"


def load_csv(path: Path) -> list[dict[str, str]]:
    with path.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def build_crosswalk(source_dir: Path, inventory_path: Path) -> tuple[list[dict], dict]:
    lines = load_csv(source_dir / "lignes_dakar.csv")
    itineraries = load_csv(source_dir / "itineraires_dakar.csv")
    inventory = json.loads(inventory_path.read_text(encoding="utf-8"))
    by_route = defaultdict(list)
    for row in itineraries:
        by_route[(row["compagnie"], row["ligne"])].append(row)

    local_by_network_code = {
        (row["network"], normalize(row["code"])): row for row in inventory["lines"]
    }
    output = []
    for line in lines:
        company, label = line["compagnie"], line["ligne"]
        code = parse_line_code(label)
        is_ddd = normalize(company) == normalize("Dakar Dem Dikk")
        networks = {"ddd"} if is_ddd else {"aftu", "tata"}
        candidates = [
            row for row in inventory["lines"]
            if row["network"] in networks and normalize(row["code"]) == normalize(code)
        ]
        terms = []
        labels = []
        for candidate in candidates:
            for evidence in candidate.get("evidence", []):
                pair = evidence.get("termini")
                if isinstance(pair, list) and len(pair) == 2 and all(pair):
                    terms.append((str(pair[0]), str(pair[1])))
                labels.extend(evidence.get("labels") or [])
        route_rows = sorted(by_route[(company, label)], key=lambda row: int(row["ordre"]))
        stops = [row["arret"] for row in route_rows]
        meaningful = [stop for stop in stops if normalize(stop) not in GENERIC_STOPS]
        label_set = {normalize(label) for label in labels if normalize(label) not in GENERIC_STOPS}
        matched = sum(normalize(stop) in label_set for stop in meaningful)
        candidate_sequences = [
            [normalize(label) for label in evidence.get("labels", [])]
            for candidate in candidates for evidence in candidate.get("evidence", [])
            if evidence.get("labels")
        ]
        normalized_stops = [normalize(stop) for stop in stops]
        exact_sequence = any(
            normalized_stops == sequence or normalized_stops == list(reversed(sequence))
            for sequence in candidate_sequences
        )
        terms_status = classify_termini(line["terminus_a"], line["terminus_b"], terms)
        output.append({
            "company": company,
            "line": label,
            "code": code,
            "sourceOrigin": line["terminus_a"],
            "sourceDestination": line["terminus_b"],
            "candidateNetworks": ";".join(sorted({row["network"] for row in candidates})),
            "candidateInventoryRecords": len(candidates),
            "terminiMatch": terms_status,
            "itineraryStops": len(stops),
            "meaningfulStopNames": len(meaningful),
            "exactStopNameMatches": matched,
            "stopNameMatchRate": round(matched / len(meaningful), 4) if meaningful else None,
            "exactOrderedSequenceMatch": exact_sequence,
            "source": line.get("source", ""),
        })

    statuses = Counter(row["terminiMatch"] for row in output)
    summary = {
        "sourceLines": len(lines),
        "itineraryRouteGroups": len(by_route),
        "lineCrosswalkStatuses": dict(statuses),
        "exactOrderedSequenceMatches": sum(row["exactOrderedSequenceMatch"] for row in output),
        "linesWithAnyCandidateInventoryCode": sum(row["candidateInventoryRecords"] > 0 for row in output),
        "meanStopNameMatchRate": round(
            sum(row["stopNameMatchRate"] or 0 for row in output) / len(output), 4
        ) if output else 0,
        "policy": "Research-only fuzzy/exact crosswalk. No automatic route, stop, schedule or UI changes.",
    }
    return output, summary


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", type=Path, required=True)
    parser.add_argument("--inventory", type=Path, required=True)
    args = parser.parse_args()
    rows, summary = build_crosswalk(args.source_dir, args.inventory)
    with (args.source_dir / "line-crosswalk.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    (args.source_dir / "crosswalk-summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
