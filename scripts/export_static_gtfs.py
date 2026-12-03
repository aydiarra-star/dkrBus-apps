#!/usr/bin/env python3
"""Build a fail-closed, read-only static export of the active GTFS publication.

This exporter never reads staging data. It only emits a public bundle when the
publication journal, snapshot, graph, and date-specific passenger review all
match. When nothing valid is published it replaces any previous bundle with a
small unavailable manifest, preventing stale data from surviving a rollback.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import sys
import tempfile
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

try:
    from .network_graph import GraphError, graph_status
    from .passenger_network import PackError, compile_day
    from .snapshot_gtfs import SnapshotError, connect_read_only, resolve_active_snapshot, stop_detail
    from .serve_read_api import routes_payload
except ImportError:  # pragma: no cover - direct script execution
    from network_graph import GraphError, graph_status
    from passenger_network import PackError, compile_day
    from snapshot_gtfs import SnapshotError, connect_read_only, resolve_active_snapshot, stop_detail
    from serve_read_api import routes_payload


SCHEMA_VERSION = 1
MAX_STATIC_STOPS = 10_000
MAX_STATIC_BYTES = 50 * 1024 * 1024


class ExportError(ValueError):
    """The public bundle could not be proven safe to publish."""


def _json_bytes(value: Any) -> bytes:
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n").encode("utf-8")


def _digest(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()


def _unavailable(reason: str, now: datetime) -> dict[str, Any]:
    return {
        "schema_version": SCHEMA_VERSION,
        "status": "UNAVAILABLE",
        "generated_at": now.astimezone(timezone.utc).isoformat(),
        "reason": reason,
        "snapshot_id": None,
        "service_date": None,
        "files": {},
        "capabilities": {
            "routes": False,
            "stops": False,
            "passenger_network": False,
            "arbitrary_journey_search": False,
            "realtime": False,
        },
    }


def _write_bundle(target: Path, files: dict[str, bytes]) -> None:
    target = target.absolute()
    if target == Path(target.anchor) or target.is_symlink():
        raise ExportError("Le dossier de sortie doit être un dossier dédié et non symbolique.")
    parent = target.parent
    parent.mkdir(parents=True, exist_ok=True)
    if parent.is_symlink() or not parent.is_dir():
        raise ExportError("Le parent du dossier de sortie n’est pas sûr.")

    temporary = Path(tempfile.mkdtemp(prefix=f".{target.name}.build-", dir=parent))
    backup = parent / f".{target.name}.previous-{os.getpid()}"
    try:
        for name, content in files.items():
            path = temporary / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content)
        if backup.exists():
            if backup.is_symlink() or not backup.is_dir():
                raise ExportError("Sauvegarde de sortie non sûre.")
            shutil.rmtree(backup)
        if target.exists():
            if target.is_symlink() or not target.is_dir():
                raise ExportError("La sortie existante n’est pas un dossier sûr.")
            os.replace(target, backup)
        try:
            os.replace(temporary, target)
        except Exception:
            if backup.exists() and not target.exists():
                os.replace(backup, target)
            raise
        if backup.exists():
            shutil.rmtree(backup)
    finally:
        if temporary.exists():
            shutil.rmtree(temporary, ignore_errors=True)


def build_static_export(
    published_root: str | Path,
    output_dir: str | Path,
    *,
    service_date: date | None = None,
    now: datetime | None = None,
) -> dict[str, Any]:
    current = now or datetime.now(timezone.utc)
    if current.tzinfo is None or current.utcoffset() is None:
        raise ExportError("La date d’évaluation doit inclure un fuseau horaire.")
    current = current.astimezone(timezone.utc)

    active = resolve_active_snapshot(published_root, now=current)
    snapshot = active.get("snapshot") if isinstance(active.get("snapshot"), dict) else None
    blocked = active.get("blocked_reason") or "Aucun snapshot publié et vérifié."
    if not active.get("available") or snapshot is None:
        manifest = _unavailable(str(blocked), current)
        _write_bundle(Path(output_dir), {"manifest.json": _json_bytes(manifest)})
        return manifest

    if snapshot.get("effective_validity_status", snapshot.get("validity_status")) != "CURRENT":
        manifest = _unavailable("Le snapshot publié n’est pas admissible selon sa politique de calendrier.", current)
        _write_bundle(Path(output_dir), {"manifest.json": _json_bytes(manifest)})
        return manifest
    if service_date is None:
        manifest = _unavailable("Une date de service explicite est requise pour exporter le réseau passager.", current)
        _write_bundle(Path(output_dir), {"manifest.json": _json_bytes(manifest)})
        return manifest

    try:
        graph = graph_status(published_root, now=current)
    except Exception:
        graph = {"usable": False, "reason": "Le contrôle du graphe a échoué."}
    if not graph.get("usable") or graph.get("snapshot_id") != snapshot.get("snapshot_id"):
        manifest = _unavailable(str(graph.get("reason") or "Le graphe ne correspond pas au snapshot actif."), current)
        _write_bundle(Path(output_dir), {"manifest.json": _json_bytes(manifest)})
        return manifest

    try:
        passenger = compile_day(Path(published_root), snapshot, service_date)
    except (PackError, SnapshotError, OSError, ValueError, KeyError, TypeError) as error:
        manifest = _unavailable(f"Réseau passager non publiable pour {service_date.isoformat()} : {error}", current)
        _write_bundle(Path(output_dir), {"manifest.json": _json_bytes(manifest)})
        return manifest

    if passenger.get("snapshot_id") != snapshot.get("snapshot_id") or passenger.get("date") != service_date.isoformat():
        manifest = _unavailable("Le pack passager ne correspond pas au snapshot et au jour demandés.", current)
        _write_bundle(Path(output_dir), {"manifest.json": _json_bytes(manifest)})
        return manifest

    connection = None
    try:
        connection = connect_read_only(Path(published_root) / str(snapshot["snapshot_id"]))
        stop_rows = connection.execute('SELECT stop_id FROM stops ORDER BY stop_id LIMIT ?', (MAX_STATIC_STOPS + 1,)).fetchall()
        if len(stop_rows) > MAX_STATIC_STOPS:
            raise ExportError(f"Le snapshot dépasse la limite statique de {MAX_STATIC_STOPS} arrêts.")
        stops = []
        for row in stop_rows:
            detail = stop_detail(connection, str(row["stop_id"]))
            if detail is None:
                raise ExportError("Un arrêt a disparu pendant la génération de l’export.")
            stops.append(detail)
        routes = routes_payload(Path(published_root), {"limit": ["500"]}, now=current)["results"]
        expected_routes = int((snapshot.get("record_count") or {}).get("routes", len(routes)))
        if expected_routes != len(routes):
            raise ExportError("La liste des lignes est tronquée ou ne correspond pas au snapshot.")
    except Exception as error:
        manifest = _unavailable(f"Export statique interrompu ; aucune donnée partielle n’est servie : {error}", current)
        _write_bundle(Path(output_dir), {"manifest.json": _json_bytes(manifest)})
        return manifest
    finally:
        if connection is not None:
            connection.close()

    public_network = {
        "available": True,
        "publication_status": "PUBLISHED",
        "snapshot": {
            "snapshot_id": snapshot["snapshot_id"],
            "built_at": snapshot.get("built_at"),
            "valid_from": snapshot.get("valid_from"),
            "valid_until": snapshot.get("valid_until"),
            "validity_status": snapshot.get("validity_status"),
            "database_sha256": snapshot.get("database_sha256"),
        },
        "dataset": active.get("dataset"),
        "data_policy": "GTFS Static vérifié : horaires théoriques uniquement, sans positions ni temps réel.",
        "realtime": False,
    }
    contents = {
        "network.json": _json_bytes(public_network),
        "routes.json": _json_bytes({"snapshot_id": snapshot["snapshot_id"], "results": routes, "realtime": False}),
        "stops.json": _json_bytes({"snapshot_id": snapshot["snapshot_id"], "results": stops, "realtime": False}),
        "passenger-network.json": _json_bytes(passenger),
    }
    total_bytes = sum(len(content) for content in contents.values())
    if total_bytes > MAX_STATIC_BYTES:
        manifest = _unavailable(f"L’export dépasse la limite de {MAX_STATIC_BYTES} octets.", current)
        _write_bundle(Path(output_dir), {"manifest.json": _json_bytes(manifest)})
        return manifest
    manifest = {
        "schema_version": SCHEMA_VERSION,
        "status": "PUBLISHED",
        "generated_at": current.isoformat(),
        "snapshot_id": snapshot["snapshot_id"],
        "service_date": service_date.isoformat(),
        "dataset": active.get("dataset"),
        "valid_from": snapshot.get("valid_from"),
        "valid_until": snapshot.get("valid_until"),
        "timezone": snapshot.get("timezone"),
        "files": {
            name: {"sha256": _digest(content), "bytes": len(content)}
            for name, content in sorted(contents.items())
        },
        "capabilities": {
            "routes": True,
            "stops": True,
            "passenger_network": True,
            "arbitrary_journey_search": False,
            "realtime": False,
        },
    }
    contents["manifest.json"] = _json_bytes(manifest)
    _write_bundle(Path(output_dir), contents)
    return manifest


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--published-root", type=Path, default=Path("data/published"))
    parser.add_argument("--output-dir", type=Path, default=Path("public/data/network"))
    parser.add_argument("--date", help="Jour de service explicite au format AAAA-MM-JJ (heure de Dakar).")
    args = parser.parse_args(argv)
    try:
        day = date.fromisoformat(args.date) if args.date else None
        if args.date and day.isoformat() != args.date:
            raise ValueError
        manifest = build_static_export(args.published_root, args.output_dir, service_date=day)
    except (ValueError, OSError, ExportError, SnapshotError, GraphError) as error:
        print(f"ERREUR: {error}", file=sys.stderr)
        return 2
    print(json.dumps(manifest, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
