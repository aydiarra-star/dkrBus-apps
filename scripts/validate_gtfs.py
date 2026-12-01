#!/usr/bin/env python3
"""Read-only GTFS Static structure and cross-reference validator.

This tool does not certify a feed's source, licence, operator authority, active
service, schedule freshness, or suitability for public routing. A structurally
valid feed is never marked production-ready by this script.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import lzma
import math
import re
import sqlite3
import stat
import sys
import tempfile
import zipfile
import zlib
from dataclasses import dataclass
from datetime import date, datetime, timezone
from pathlib import Path, PurePosixPath
from typing import Callable
from urllib.parse import urlsplit
from zoneinfo import available_timezones


REQUIRED_TABLES = {
    "agency.txt": {"agency_name", "agency_url", "agency_timezone"},
    "stops.txt": {"stop_id", "stop_name", "stop_lat", "stop_lon"},
    "routes.txt": {"route_id", "route_type"},
    "trips.txt": {"route_id", "service_id", "trip_id"},
    "stop_times.txt": {"trip_id", "arrival_time", "departure_time", "stop_id", "stop_sequence"},
}
CALENDAR_TABLES = {"calendar.txt", "calendar_dates.txt"}
EXTENDED_TABLES = {
    "frequencies.txt", "pathways.txt", "levels.txt", "translations.txt",
    "fare_attributes.txt", "fare_rules.txt", "attributions.txt",
}
OPTIONAL_HEADERS = {
    "frequencies.txt": {"trip_id", "start_time", "end_time", "headway_secs"},
    "calendar.txt": {"service_id", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "start_date", "end_date"},
    "calendar_dates.txt": {"service_id", "date", "exception_type"},
    "shapes.txt": {"shape_id", "shape_pt_lat", "shape_pt_lon", "shape_pt_sequence"},
    "transfers.txt": {"from_stop_id", "to_stop_id", "transfer_type"},
    "feed_info.txt": {"feed_publisher_name", "feed_publisher_url", "feed_lang"},
}
KNOWN_TABLES = set(REQUIRED_TABLES) | CALENDAR_TABLES | set(OPTIONAL_HEADERS) | EXTENDED_TABLES
SUPPORTED_TABLES = set(REQUIRED_TABLES) | CALENDAR_TABLES | {"frequencies.txt", "shapes.txt", "transfers.txt", "feed_info.txt", "fare_rules.txt", "fare_attributes.txt"}

# A file is accepted only when every declared column is actually checked below.
# Standard GTFS columns that are not implemented yet fail closed instead of
# being silently ignored and allowing a false structural-validity result.
VALIDATED_COLUMNS = {
    "agency.txt": {"agency_id", "agency_name", "agency_url", "agency_timezone", "agency_lang", "agency_phone", "agency_email"},
    "stops.txt": {"stop_id", "stop_name", "stop_lat", "stop_lon", "location_type", "parent_station", "wheelchair_boarding", "stop_desc", "stop_url", "zone_id", "stop_code", "platform_code", "stop_timezone", "vehicle_type"},
    "routes.txt": {"route_id", "agency_id", "route_short_name", "route_long_name", "route_type", "route_color", "route_text_color", "route_desc", "route_url", "route_sort_order"},
    "trips.txt": {"route_id", "service_id", "trip_id", "direction_id", "shape_id", "wheelchair_accessible", "block_id", "trip_headsign", "trip_short_name"},
    "stop_times.txt": {
        "trip_id", "arrival_time", "departure_time", "stop_id", "stop_sequence",
        "timepoint", "pickup_type", "drop_off_type", "shape_dist_traveled", "stop_headsign",
    },
    "calendar.txt": OPTIONAL_HEADERS["calendar.txt"],
    "calendar_dates.txt": OPTIONAL_HEADERS["calendar_dates.txt"],
    "frequencies.txt": OPTIONAL_HEADERS["frequencies.txt"] | {"exact_times"},
    "shapes.txt": OPTIONAL_HEADERS["shapes.txt"] | {"shape_dist_traveled"},
    "transfers.txt": OPTIONAL_HEADERS["transfers.txt"] | {
        "from_route_id", "to_route_id", "from_trip_id", "to_trip_id", "min_transfer_time",
    },
    "feed_info.txt": OPTIONAL_HEADERS["feed_info.txt"] | {"feed_start_date", "feed_end_date"},
    "fare_rules.txt": {"fare_id", "route_id", "origin_id", "destination_id", "contains_id"},
    "fare_attributes.txt": {"fare_id", "price", "currency_type", "payment_method", "transfers", "transfer_duration"},
}

TIME_RE = re.compile(r"^(\d{1,3}):(\d{2}):(\d{2})$")

MAX_ISSUE_MESSAGE_CHARS = 512
MAX_ISSUE_TABLE_CHARS = 64



def _valid_http_url(value: str) -> bool:
    """Return true only for an absolute HTTP(S) URL with a valid authority."""
    if not value or value != value.strip() or "\\" in value:
        return False
    if any(character.isspace() or ord(character) < 0x20 or ord(character) == 0x7f for character in value):
        return False
    try:
        parsed = urlsplit(value)
        hostname = parsed.hostname
        port = parsed.port
    except ValueError:
        return False
    return (
        parsed.scheme.lower() in {"http", "https"}
        and bool(parsed.netloc)
        and bool(hostname)
        and parsed.username is None
        and parsed.password is None
        and (port is None or 1 <= port <= 65535)
    )


@dataclass(frozen=True)
class ValidationLimits:
    max_archive_bytes: int = 100 * 1024 * 1024
    max_entries: int = 1_000
    max_member_bytes: int = 200 * 1024 * 1024
    max_total_uncompressed_bytes: int = 500 * 1024 * 1024
    max_rows_per_table: int = 2_000_000
    max_issue_details: int = 3_000


class Report:
    def __init__(self, filename: str, limits: ValidationLimits) -> None:
        self.filename = filename
        self.limits = limits
        self.errors = 0
        self.warnings = 0
        self.issues: list[dict[str, object]] = []
        self.tables: dict[str, int] = {}
        self.archive_bytes: int | None = None
        self.sha256: str | None = None

    def add(self, severity: str, code: str, message: str, table: str | None = None, row: int | None = None) -> None:
        if severity == "ERROR":
            self.errors += 1
        else:
            self.warnings += 1
        if len(self.issues) < self.limits.max_issue_details:
            bounded_message = message
            if len(bounded_message) > MAX_ISSUE_MESSAGE_CHARS:
                bounded_message = bounded_message[:MAX_ISSUE_MESSAGE_CHARS - 1] + "…"
            issue: dict[str, object] = {"severity": severity, "code": code, "message": bounded_message}
            if table:
                issue["table"] = table[:MAX_ISSUE_TABLE_CHARS]
            if row is not None:
                issue["row"] = row
            self.issues.append(issue)

    def to_dict(self) -> dict[str, object]:
        return {
            "schema_version": "1.0",
            "dataset": {
                "filename": self.filename,
                "archive_bytes": self.archive_bytes,
                "sha256": self.sha256,
            },
            "validated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "structure_valid": self.errors == 0,
            "production_ready": False,
            "scope": "Supported GTFS Static core and selected optional-table structure/reference checks only; unrecognized or unvalidated root tables are rejected. This does not verify provenance, reuse rights, operator approval, current service, schedule freshness, or production readiness.",
            "counts": {"errors": self.errors, "warnings": self.warnings},
            "tables": self.tables,
            "issues": self.issues,
            "limits": {
                "max_archive_bytes": self.limits.max_archive_bytes,
                "max_entries": self.limits.max_entries,
                "max_member_bytes": self.limits.max_member_bytes,
                "max_total_uncompressed_bytes": self.limits.max_total_uncompressed_bytes,
                "max_rows_per_table": self.limits.max_rows_per_table,
                "max_issue_details": self.limits.max_issue_details,
                "max_issue_message_chars": MAX_ISSUE_MESSAGE_CHARS,
                "max_issue_table_chars": MAX_ISSUE_TABLE_CHARS,
            },
        }


class GTFSValidator:
    def __init__(self, archive_path: Path, limits: ValidationLimits | None = None) -> None:
        self.path = archive_path
        self.limits = limits or ValidationLimits()
        self.report = Report(archive_path.name, self.limits)
        try:
            self.timezone_names = available_timezones()
        except OSError:
            self.timezone_names = set()
        self.archive: zipfile.ZipFile | None = None
        self.table_infos: dict[str, zipfile.ZipInfo] = {}
        self.agency_ids: set[str] = set()
        self.agency_missing_id_rows: list[int] = []
        self.agency_rows = 0
        self.stop_ids: set[str] = set()
        self.stop_types: dict[str, int] = {}
        self.parent_stations: list[tuple[int, str, str]] = []
        self.route_ids: set[str] = set()
        self.fare_ids: set[str] = set()
        self.route_agencies: dict[str, str] = {}
        self.route_trip_counts: dict[str, int] = {}
        self.trip_rows: dict[str, tuple[str, str, str]] = {}
        self.trip_ids_with_stop_times: set[str] = set()
        self.calendar_ids: set[str] = set()
        self.calendar_date_ids: set[str] = set()
        self.calendar_date_keys: set[tuple[str, str]] = set()
        self.trip_last_sequence: dict[str, int] = {}
        self.unsorted_trip_lines: dict[str, int] = {}
        self.validation_db: sqlite3.Connection | None = None
        self.stop_time_trip_ids: set[str] = set()
        self.stop_time_stop_ids: set[str] = set()
        self.stop_time_stop_refs: list[tuple[int, str]] = []
        self.frequency_trip_ids: list[tuple[int, str]] = []
        self.frequency_ranges: dict[str, list[tuple[int, int, int]]] = {}
        self.frequency_exact_times: dict[str, tuple[str, int]] = {}
        self.shape_distances: dict[str, list[tuple[int, float, int]]] = {}
        self.shape_ids: set[str] = set()
        self.trip_shape_ids: list[tuple[int, str, str]] = []
        self.transfer_stop_ids: list[tuple[int, str, str]] = []
        self.transfer_route_refs: list[tuple[int, str, str]] = []
        self.transfer_trip_refs: list[tuple[int, str, str, str, str]] = []

    def validate(self) -> dict[str, object]:
        try:
            with tempfile.TemporaryDirectory(prefix="dakar-bus-gtfs-") as temporary_dir:
                self.validation_db = sqlite3.connect(Path(temporary_dir) / "validation-index.sqlite")
                self.validation_db.execute("PRAGMA journal_mode=OFF")
                self.validation_db.execute("PRAGMA synchronous=OFF")
                self.validation_db.execute("PRAGMA cache_size=-8192")
                self.validation_db.execute("CREATE TABLE stop_sequences (trip_id TEXT NOT NULL, sequence INTEGER NOT NULL, arrival_time INTEGER, departure_time INTEGER, source_line INTEGER NOT NULL, PRIMARY KEY (trip_id, sequence))")
                self.validation_db.execute("CREATE TABLE shape_sequences (shape_id TEXT NOT NULL, sequence INTEGER NOT NULL, PRIMARY KEY (shape_id, sequence))")
                try:
                    return self._validate_archive()
                finally:
                    self.validation_db.close()
                    self.validation_db = None
        except (OSError, sqlite3.Error) as error:
            self.report.add("ERROR", "VALIDATION_STORAGE_ERROR", f"Impossible de préparer l’index temporaire de validation : {error}.")
            return self.report.to_dict()

    def _validate_archive(self) -> dict[str, object]:
        if not self.path.is_file():
            self.report.add("ERROR", "ARCHIVE_NOT_FOUND", "Le fichier GTFS indiqué n’existe pas ou n’est pas un fichier.")
            return self.report.to_dict()

        try:
            self.report.archive_bytes = self.path.stat().st_size
        except OSError as error:
            self.report.add("ERROR", "ARCHIVE_READ_ERROR", f"Impossible de lire les métadonnées du fichier : {error}.")
            return self.report.to_dict()

        if self.report.archive_bytes > self.limits.max_archive_bytes:
            self.report.add("ERROR", "ARCHIVE_TOO_LARGE", f"L’archive dépasse la limite de {self.limits.max_archive_bytes} octets.")
            return self.report.to_dict()

        self.report.sha256 = self._sha256()
        if self.report.errors:
            return self.report.to_dict()

        try:
            self.archive = zipfile.ZipFile(self.path, "r")
        except (OSError, zipfile.BadZipFile, zipfile.LargeZipFile) as error:
            self.report.add("ERROR", "INVALID_ZIP", f"Archive ZIP illisible : {error}.")
            return self.report.to_dict()

        with self.archive:
            if not self._inspect_archive():
                return self.report.to_dict()
            self._scan_tables()
            self._check_references()
            self._warn_unsupported_tables()

        return self.report.to_dict()

    def _sha256(self) -> str | None:
        digest = hashlib.sha256()
        try:
            with self.path.open("rb") as file:
                for chunk in iter(lambda: file.read(1024 * 1024), b""):
                    digest.update(chunk)
        except OSError as error:
            self.report.add("ERROR", "ARCHIVE_READ_ERROR", f"Impossible de calculer l’empreinte du fichier : {error}.")
            return None
        return digest.hexdigest()

    def _inspect_archive(self) -> bool:
        assert self.archive is not None
        try:
            infos = self.archive.infolist()
        except (OSError, zipfile.BadZipFile, RuntimeError) as error:
            self.report.add("ERROR", "INVALID_ZIP_DIRECTORY", f"Répertoire ZIP invalide : {error}.")
            return False

        if len(infos) > self.limits.max_entries:
            self.report.add("ERROR", "TOO_MANY_ENTRIES", f"L’archive dépasse la limite de {self.limits.max_entries} entrées.")
            return False

        total_uncompressed = 0
        seen_names: set[str] = set()
        valid_infos: list[zipfile.ZipInfo] = []
        for info in infos:
            # ZipInfo.filename is truncated at the first NUL by Python's zipfile
            # reader. orig_filename retains the decoded central-directory name;
            # reject any mismatch before using a potentially sanitized path.
            raw_filename = getattr(info, "orig_filename", info.filename)
            if not isinstance(raw_filename, str) or raw_filename != info.filename or "\x00" in raw_filename:
                self.report.add(
                    "ERROR",
                    "UNSAFE_ARCHIVE_PATH",
                    "Une entrée ZIP contient un nom brut tronqué ou un octet NUL.",
                )
                continue

            if raw_filename in seen_names:
                self.report.add("ERROR", "DUPLICATE_ARCHIVE_ENTRY", f"L’entrée ZIP « {raw_filename} » apparaît plusieurs fois.")
                continue
            seen_names.add(raw_filename)

            member_path = PurePosixPath(raw_filename)
            unix_mode = info.external_attr >> 16
            if (
                member_path.is_absolute()
                or ".." in member_path.parts
                or "\\" in raw_filename
                or re.match(r"^[A-Za-z]:", raw_filename) is not None
                or stat.S_ISLNK(unix_mode)
            ):
                self.report.add("ERROR", "UNSAFE_ARCHIVE_PATH", f"Chemin ZIP refusé : « {info.filename} ».")
                continue
            if info.flag_bits & 0x1:
                self.report.add("ERROR", "ENCRYPTED_ENTRY", f"L’entrée chiffrée « {info.filename} » ne peut pas être inspectée.")
                continue
            if info.compress_type not in {
                zipfile.ZIP_STORED,
                zipfile.ZIP_DEFLATED,
                zipfile.ZIP_BZIP2,
            }:
                self.report.add(
                    "ERROR",
                    "UNSUPPORTED_COMPRESSION",
                    f"L’entrée « {info.filename} » utilise une méthode de compression ZIP non prise en charge.",
                )
                continue
            if info.is_dir():
                continue
            if info.file_size > self.limits.max_member_bytes:
                self.report.add("ERROR", "ENTRY_TOO_LARGE", f"L’entrée « {info.filename} » dépasse la limite de taille décompressée.")
                continue
            total_uncompressed += info.file_size
            valid_infos.append(info)

        if total_uncompressed > self.limits.max_total_uncompressed_bytes:
            self.report.add("ERROR", "FEED_TOO_LARGE", "La taille décompressée totale de l’archive dépasse la limite autorisée.")

        if self.report.errors:
            return False

        text_infos = [info for info in valid_infos if PurePosixPath(info.filename).suffix.lower() == ".txt"]
        known_infos = [info for info in text_infos if PurePosixPath(info.filename).name.lower() in KNOWN_TABLES]
        if not known_infos:
            self.report.add("ERROR", "NO_GTFS_TABLES", "Aucun nom de table GTFS reconnu n’a été trouvé dans l’archive.")
            return False

        root = self._find_feed_root(known_infos)
        if root is None:
            return False

        for info in text_infos:
            path = PurePosixPath(info.filename)
            try:
                relative = path.relative_to(root)
            except ValueError:
                self.report.add(
                    "ERROR",
                    "NESTED_GTFS_TABLE",
                    f"La table « {info.filename} » n’est pas directement à la racine de l’archive ZIP.",
                    info.filename,
                )
                continue
            if len(relative.parts) != 1:
                self.report.add(
                    "ERROR",
                    "NESTED_GTFS_TABLE",
                    f"La table « {info.filename} » n’est pas directement à la racine de l’archive ZIP.",
                    info.filename,
                )
                continue
            name = relative.name
            canonical = name.lower()
            if canonical in KNOWN_TABLES:
                if name != canonical:
                    self.report.add("ERROR", "NONCANONICAL_FILENAME", f"Nom de table non canonique « {name} » ; GTFS attend « {canonical} ».")
                    continue
                if canonical in self.table_infos:
                    self.report.add("ERROR", "DUPLICATE_TABLE_FILE", f"Plusieurs entrées représentent la table « {canonical} ».", canonical)
                    continue
                self.table_infos[canonical] = info
            else:
                self.report.add(
                    "ERROR",
                    "UNRECOGNIZED_TEXT_TABLE",
                    f"Le fichier texte « {name} » à la racine GTFS n’est pas une table reconnue ; sa structure ne peut pas être attestée.",
                    name,
                )

        for filename in sorted(REQUIRED_TABLES):
            if filename not in self.table_infos:
                self.report.add("ERROR", "MISSING_REQUIRED_TABLE", f"La table obligatoire « {filename} » est absente.", filename)
        if not any(filename in self.table_infos for filename in CALENDAR_TABLES):
            self.report.add("ERROR", "MISSING_SERVICE_CALENDAR", "Il faut au moins une table calendar.txt ou calendar_dates.txt.")

        return self.report.errors == 0

    def _find_feed_root(self, infos: list[zipfile.ZipInfo]) -> PurePosixPath | None:
        paths = [PurePosixPath(info.filename) for info in infos]
        root_files = {path.name.lower() for path in paths if len(path.parts) == 1}
        core = {"agency.txt", "stops.txt", "routes.txt", "trips.txt", "stop_times.txt"}
        if core.intersection(root_files):
            return PurePosixPath(".")

        self.report.add(
            "ERROR",
            "GTFS_TABLES_NOT_AT_ROOT",
            "Les tables GTFS doivent être placées directement à la racine de l’archive ZIP, sans dossier enveloppe.",
        )
        return None

    def _scan_tables(self) -> None:
        self._scan("agency.txt", REQUIRED_TABLES["agency.txt"], self._agency_row)
        self._scan("stops.txt", REQUIRED_TABLES["stops.txt"], self._stop_row)
        self._scan("routes.txt", REQUIRED_TABLES["routes.txt"], self._route_row)
        self._scan("trips.txt", REQUIRED_TABLES["trips.txt"], self._trip_row)
        if "calendar.txt" in self.table_infos:
            self._scan("calendar.txt", OPTIONAL_HEADERS["calendar.txt"], self._calendar_row)
        if "calendar_dates.txt" in self.table_infos:
            self._scan("calendar_dates.txt", OPTIONAL_HEADERS["calendar_dates.txt"], self._calendar_date_row)
        if "frequencies.txt" in self.table_infos:
            self._scan("frequencies.txt", OPTIONAL_HEADERS["frequencies.txt"], self._frequency_row)
        if "shapes.txt" in self.table_infos:
            self._scan("shapes.txt", OPTIONAL_HEADERS["shapes.txt"], self._shape_row)
        self._scan("stop_times.txt", REQUIRED_TABLES["stop_times.txt"], self._stop_time_row)
        if "transfers.txt" in self.table_infos:
            self._scan("transfers.txt", OPTIONAL_HEADERS["transfers.txt"], self._transfer_row)
        if "feed_info.txt" in self.table_infos:
            self._scan("feed_info.txt", OPTIONAL_HEADERS["feed_info.txt"], self._feed_info_row)
        if "fare_attributes.txt" in self.table_infos:
            self._scan("fare_attributes.txt", {"fare_id", "price", "currency_type", "payment_method"}, self._fare_attribute_row)
        if "fare_rules.txt" in self.table_infos:
            self._scan("fare_rules.txt", {"fare_id"}, self._fare_rule_row)

    def _scan(self, filename: str, required_headers: set[str], handler: Callable[[dict[str, str | None], int], None]) -> None:
        assert self.archive is not None
        info = self.table_infos.get(filename)
        if info is None:
            self.report.tables[filename] = 0
            return
        if filename == "calendar.txt" and info.file_size == 0 and "calendar_dates.txt" in self.table_infos:
            # BRT's pinned feed has no weekly calendar rows and relies on
            # calendar_dates exceptions; an empty calendar.txt is harmless.
            self.report.add(
                "WARNING", "EMPTY_CALENDAR_WITH_EXCEPTIONS",
                "calendar.txt est vide ; le feed fournit ses services via calendar_dates.txt.",
                filename, 1,
            )
            self.report.tables[filename] = 0
            return

        count = 0
        try:
            with self.archive.open(info, "r") as binary:
                with io.TextIOWrapper(binary, encoding="utf-8-sig", newline="") as text:
                    delimiter = ","
                    if filename == "calendar_dates.txt":
                        raw_text = text.read()
                        lines = raw_text.splitlines()
                        header_index = next((i for i, value in enumerate(lines) if value.strip()), None)
                        data_line = next((value for value in lines[(header_index + 1):] if value.strip()), "") if header_index is not None else ""
                        if header_index is not None and ";" in lines[header_index] and "," not in lines[header_index]:
                            # Archived PassBi DDD/AFTU feeds have a semicolon
                            # header but comma-separated data rows. Normalize
                            # only the in-memory header; source ZIP bytes remain untouched.
                            if "," in data_line and ";" not in data_line:
                                lines[header_index] = lines[header_index].replace(";", ",")
                            elif ";" in data_line and "," not in data_line:
                                delimiter = ";"
                            self.report.add(
                                "WARNING", "NONSTANDARD_CALENDAR_DATES_HEADER_DELIMITER",
                                "calendar_dates.txt utilise un séparateur d’en-tête non standard ; le contenu source reste inchangé.",
                                filename, 1,
                            )
                        text = io.StringIO("\n".join(lines))
                    reader = csv.DictReader(text, strict=True, delimiter=delimiter)
                    headers = reader.fieldnames
                    if not headers:
                        self.report.add("ERROR", "EMPTY_TABLE", "La table ne contient pas de ligne d’en-tête.", filename)
                        self.report.tables[filename] = 0
                        return
                    if len(headers) != len(set(headers)):
                        self.report.add("ERROR", "DUPLICATE_COLUMN", "La table contient des noms de colonnes dupliqués.", filename, 1)
                    allowed_headers = VALIDATED_COLUMNS.get(filename, set())
                    for column in sorted(set(headers).difference(allowed_headers)):
                        self.report.add(
                            "ERROR",
                            "UNVALIDATED_COLUMN",
                            f"La colonne « {column} » de « {filename} » n’est pas encore contrôlée ; l’archive reste non validée.",
                            filename,
                            1,
                        )
                    missing_headers = sorted(required_headers.difference(headers))
                    if missing_headers:
                        self.report.add("ERROR", "MISSING_COLUMNS", f"Colonnes requises absentes : {', '.join(missing_headers)}.", filename, 1)
                        self.report.tables[filename] = 0
                        return

                    for row_number, row in enumerate(reader, start=2):
                        count += 1
                        if count > self.limits.max_rows_per_table:
                            self.report.add("ERROR", "TOO_MANY_ROWS", f"La table dépasse la limite de {self.limits.max_rows_per_table} lignes.", filename, row_number)
                            break
                        if None in row:
                            self.report.add("ERROR", "CSV_EXTRA_FIELDS", "La ligne contient plus de champs que l’en-tête.", filename, row_number)
                            continue
                        if any(value is None for value in row.values()):
                            self.report.add("ERROR", "CSV_MISSING_FIELDS", "La ligne contient moins de champs que l’en-tête.", filename, row_number)
                            continue
                        handler(row, row_number)
        except (
            UnicodeDecodeError,
            csv.Error,
            OSError,
            RuntimeError,
            zipfile.BadZipFile,
            EOFError,
            NotImplementedError,
            lzma.LZMAError,
            zlib.error,
        ) as error:
            self.report.add("ERROR", "TABLE_READ_ERROR", f"Erreur de lecture CSV : {error}.", filename)
        self.report.tables[filename] = count
        if count == 0 and filename in REQUIRED_TABLES:
            self.report.add("ERROR", "EMPTY_TABLE", "La table ne contient aucune donnée.", filename)

    def _agency_row(self, row: dict[str, str | None], line: int) -> None:
        self.agency_rows += 1
        agency_id = self._value(row, "agency_id")
        if agency_id:
            if agency_id in self.agency_ids:
                self.report.add("ERROR", "DUPLICATE_ID", f"agency_id « {agency_id} » dupliqué.", "agency.txt", line)
            self.agency_ids.add(agency_id)
        else:
            self.agency_missing_id_rows.append(line)
        for column in ("agency_name", "agency_url", "agency_timezone"):
            value = self._value(row, column)
            if not value and column == "agency_url":
                self.report.add("WARNING", "MISSING_AGENCY_URL", "agency_url est absent ; le champ source reste vide et n’est pas utilisé pour les horaires.", "agency.txt", line)
            elif not value:
                self.report.add("ERROR", "EMPTY_REQUIRED_VALUE", f"La valeur « {column} » est vide.", "agency.txt", line)
            elif column == "agency_url" and not _valid_http_url(value):
                self.report.add("ERROR", "INVALID_URL", "agency_url doit être une URL HTTP(S) absolue valide.", "agency.txt", line)
            elif column == "agency_timezone" and self.timezone_names and value not in self.timezone_names:
                self.report.add("ERROR", "INVALID_TIMEZONE", f"agency_timezone « {value} » n’est pas un fuseau IANA reconnu.", "agency.txt", line)
            elif column == "agency_timezone" and not self.timezone_names:
                self.report.add("ERROR", "TIMEZONE_DATABASE_UNAVAILABLE", "La base IANA des fuseaux n’est pas disponible ; le flux ne peut pas être validé.", "agency.txt", line)
        language = self._value(row, "agency_lang")
        if language and not re.fullmatch(r"[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*", language):
            self.report.add("ERROR", "INVALID_AGENCY_LANGUAGE", "agency_lang doit être une étiquette de langue valide.", "agency.txt", line)
        email = self._value(row, "agency_email")
        if email and not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
            self.report.add("ERROR", "INVALID_AGENCY_EMAIL", "agency_email n’a pas un format d’adresse valide.", "agency.txt", line)

    def _stop_row(self, row: dict[str, str | None], line: int) -> None:
        stop_id = self._value(row, "stop_id")
        if not stop_id:
            self.report.add("ERROR", "EMPTY_ID", "stop_id est vide.", "stops.txt", line)
        elif stop_id in self.stop_ids:
            self.report.add("ERROR", "DUPLICATE_ID", f"stop_id « {stop_id} » dupliqué.", "stops.txt", line)
        else:
            self.stop_ids.add(stop_id)

        vehicle_type = self._value(row, "vehicle_type")
        if vehicle_type:
            self.report.add("WARNING", "UNSTANDARD_VEHICLE_TYPE_EXTENSION", "vehicle_type est une extension fournisseur conservée mais non utilisée pour les horaires.", "stops.txt", line)
        if self._value(row, "wheelchair_boarding") not in {"", "0", "1", "2"}:
            self.report.add("ERROR", "INVALID_WHEELCHAIR_BOARDING", "wheelchair_boarding doit être vide ou valoir 0, 1 ou 2.", "stops.txt", line)
        location_type_raw = self._value(row, "location_type")
        location_type = self._integer(location_type_raw, "location_type", "stops.txt", line, required=False)
        if location_type is None:
            location_type = 0
        elif location_type not in range(0, 5):
            self.report.add("ERROR", "INVALID_LOCATION_TYPE", "location_type doit être compris entre 0 et 4.", "stops.txt", line)
        if location_type != 3 and not self._value(row, "stop_name"):
            self.report.add("ERROR", "EMPTY_REQUIRED_VALUE", "stop_name est requis sauf pour un generic node (location_type=3).", "stops.txt", line)
        coordinates_required = location_type != 3
        self._coordinate(row, "stop_lat", -90, 90, "stops.txt", line, required=coordinates_required)
        self._coordinate(row, "stop_lon", -180, 180, "stops.txt", line, required=coordinates_required)
        stop_url = self._value(row, "stop_url")
        if stop_url and not _valid_http_url(stop_url):
            self.report.add("ERROR", "INVALID_URL", "stop_url doit être une URL HTTP(S) absolue valide.", "stops.txt", line)
        stop_timezone = self._value(row, "stop_timezone")
        if stop_timezone and self.timezone_names and stop_timezone not in self.timezone_names:
            self.report.add("ERROR", "INVALID_TIMEZONE", f"stop_timezone « {stop_timezone} » n’est pas un fuseau IANA reconnu.", "stops.txt", line)
        if stop_timezone and not self.timezone_names:
            self.report.add("ERROR", "TIMEZONE_DATABASE_UNAVAILABLE", "La base IANA des fuseaux n’est pas disponible ; le flux ne peut pas être validé.", "stops.txt", line)
        if stop_id:
            self.stop_types[stop_id] = location_type
            parent = self._value(row, "parent_station")
            if parent:
                self.parent_stations.append((line, stop_id, parent))
                if location_type == 1:
                    self.report.add("ERROR", "STATION_HAS_PARENT", "Une station (location_type=1) ne doit pas avoir de parent_station.", "stops.txt", line)
            elif location_type in {2, 3, 4}:
                self.report.add("ERROR", "MISSING_PARENT_STATION", "Cette location_type doit référencer son parent station.", "stops.txt", line)

    def _route_row(self, row: dict[str, str | None], line: int) -> None:
        route_id = self._value(row, "route_id")
        if not route_id:
            self.report.add("ERROR", "EMPTY_ID", "route_id est vide.", "routes.txt", line)
        elif route_id in self.route_ids:
            self.report.add("ERROR", "DUPLICATE_ID", f"route_id « {route_id} » dupliqué.", "routes.txt", line)
        else:
            self.route_ids.add(route_id)

        if not self._value(row, "route_short_name") and not self._value(row, "route_long_name"):
            self.report.add("ERROR", "MISSING_ROUTE_NAME", "route_short_name et route_long_name sont tous deux vides.", "routes.txt", line)
        route_type = self._integer(self._value(row, "route_type"), "route_type", "routes.txt", line, required=True)
        if route_type is not None and not (route_type in range(0, 8) or route_type in {11, 12} or 100 <= route_type <= 1700):
            self.report.add("ERROR", "INVALID_ROUTE_TYPE", "route_type n’est pas une valeur GTFS reconnue.", "routes.txt", line)
        for column in ("route_color", "route_text_color"):
            color = self._value(row, column)
            if color and not re.fullmatch(r"[0-9A-Fa-f]{6}", color):
                self.report.add("ERROR", "INVALID_ROUTE_COLOR", f"{column} doit contenir six chiffres hexadécimaux.", "routes.txt", line)
        route_url = self._value(row, "route_url")
        if route_url and not _valid_http_url(route_url):
            self.report.add("ERROR", "INVALID_URL", "route_url doit être une URL HTTP(S) absolue valide.", "routes.txt", line)
        sort_order = self._value(row, "route_sort_order")
        if sort_order:
            parsed_order = self._integer(sort_order, "route_sort_order", "routes.txt", line, required=False)
            if parsed_order is not None and parsed_order < 0:
                self.report.add("ERROR", "INVALID_ROUTE_SORT_ORDER", "route_sort_order ne peut pas être négatif.", "routes.txt", line)
        if route_id:
            self.route_agencies[route_id] = self._value(row, "agency_id")

    def _trip_row(self, row: dict[str, str | None], line: int) -> None:
        if self._value(row, "wheelchair_accessible") not in {"", "0", "1", "2"}:
            self.report.add("ERROR", "INVALID_WHEELCHAIR_ACCESSIBLE", "wheelchair_accessible doit être vide ou valoir 0, 1 ou 2.", "trips.txt", line)
        trip_id = self._value(row, "trip_id")
        route_id = self._value(row, "route_id")
        service_id = self._value(row, "service_id")
        shape_id = self._value(row, "shape_id")
        if not trip_id:
            self.report.add("ERROR", "EMPTY_ID", "trip_id est vide.", "trips.txt", line)
        elif trip_id in self.trip_rows:
            self.report.add("ERROR", "DUPLICATE_ID", f"trip_id « {trip_id} » dupliqué.", "trips.txt", line)
        else:
            self.trip_rows[trip_id] = (route_id, service_id, shape_id)
        if not route_id:
            self.report.add("ERROR", "EMPTY_ROUTE_REFERENCE", "route_id est vide.", "trips.txt", line)
        if not service_id:
            self.report.add("ERROR", "EMPTY_SERVICE_REFERENCE", "service_id est vide.", "trips.txt", line)
        direction = self._value(row, "direction_id")
        if direction and direction not in {"0", "1"}:
            self.report.add("ERROR", "INVALID_DIRECTION_ID", "direction_id doit valoir 0 ou 1 lorsqu’il est renseigné.", "trips.txt", line)
        if route_id:
            self.route_trip_counts[route_id] = self.route_trip_counts.get(route_id, 0) + 1
        if shape_id:
            self.trip_shape_ids.append((line, trip_id, shape_id))

    def _calendar_row(self, row: dict[str, str | None], line: int) -> None:
        service_id = self._value(row, "service_id")
        if not service_id:
            self.report.add("ERROR", "EMPTY_ID", "service_id est vide.", "calendar.txt", line)
        elif service_id in self.calendar_ids:
            self.report.add("ERROR", "DUPLICATE_ID", f"service_id « {service_id} » dupliqué dans calendar.txt.", "calendar.txt", line)
        else:
            self.calendar_ids.add(service_id)
        for day_name in ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"):
            value = self._value(row, day_name)
            if value not in {"0", "1"}:
                self.report.add("ERROR", "INVALID_CALENDAR_DAY", f"{day_name} doit valoir 0 ou 1.", "calendar.txt", line)
        start = self._date(self._value(row, "start_date"), "start_date", "calendar.txt", line)
        end = self._date(self._value(row, "end_date"), "end_date", "calendar.txt", line)
        if start and end and end < start:
            self.report.add("ERROR", "INVALID_DATE_RANGE", "end_date précède start_date.", "calendar.txt", line)

    def _calendar_date_row(self, row: dict[str, str | None], line: int) -> None:
        service_id = self._value(row, "service_id")
        service_date = self._value(row, "date")
        self._date(service_date, "date", "calendar_dates.txt", line)
        exception = self._value(row, "exception_type")
        if exception not in {"1", "2"}:
            self.report.add("ERROR", "INVALID_EXCEPTION_TYPE", "exception_type doit valoir 1 ou 2.", "calendar_dates.txt", line)
        key = (service_id, service_date)
        if not service_id:
            self.report.add("ERROR", "EMPTY_ID", "service_id est vide.", "calendar_dates.txt", line)
        elif key in self.calendar_date_keys:
            self.report.add("ERROR", "DUPLICATE_CALENDAR_EXCEPTION", f"service_id/date dupliqué : « {service_id} / {service_date} ».", "calendar_dates.txt", line)
        self.calendar_date_keys.add(key)
        if service_id:
            self.calendar_date_ids.add(service_id)

    def _stop_time_row(self, row: dict[str, str | None], line: int) -> None:
        trip_id = self._value(row, "trip_id")
        stop_id = self._value(row, "stop_id")
        sequence_raw = self._value(row, "stop_sequence")
        sequence = self._integer(sequence_raw, "stop_sequence", "stop_times.txt", line, required=True)
        if sequence is not None and sequence < 0:
            self.report.add("ERROR", "INVALID_STOP_SEQUENCE", "stop_sequence ne peut pas être négatif.", "stop_times.txt", line)
        if not trip_id:
            self.report.add("ERROR", "EMPTY_TRIP_REFERENCE", "trip_id est vide.", "stop_times.txt", line)
        else:
            self.stop_time_trip_ids.add(trip_id)
            self.trip_ids_with_stop_times.add(trip_id)
        if not stop_id:
            self.report.add("ERROR", "EMPTY_STOP_REFERENCE", "stop_id est vide.", "stop_times.txt", line)
        else:
            self.stop_time_stop_ids.add(stop_id)
            self.stop_time_stop_refs.append((line, stop_id))

        arrival_raw = self._value(row, "arrival_time")
        departure_raw = self._value(row, "departure_time")
        arrival = self._time(arrival_raw, "arrival_time", line)
        departure = self._time(departure_raw, "departure_time", line)
        if sequence is not None and trip_id and self._record_stop_time_sequence(trip_id, sequence, arrival, departure, line):
            self.report.add("ERROR", "DUPLICATE_STOP_SEQUENCE", f"stop_sequence {sequence} répété pour le trip « {trip_id} ».", "stop_times.txt", line)
        timepoint = self._value(row, "timepoint")
        if timepoint and timepoint not in {"0", "1"}:
            self.report.add("ERROR", "INVALID_TIMEPOINT", "timepoint doit valoir 0 ou 1 lorsqu’il est renseigné.", "stop_times.txt", line)
        if timepoint == "1":
            if not arrival_raw:
                self.report.add("ERROR", "MISSING_ARRIVAL_TIME", "arrival_time est requis lorsque timepoint=1.", "stop_times.txt", line)
            if not departure_raw:
                self.report.add("ERROR", "MISSING_DEPARTURE_TIME", "departure_time est requis lorsque timepoint=1.", "stop_times.txt", line)
        for column in ("pickup_type", "drop_off_type"):
            value = self._value(row, column)
            if value and value not in {"0", "1", "2", "3"}:
                code = "INVALID_PICKUP_TYPE" if column == "pickup_type" else "INVALID_DROP_OFF_TYPE"
                self.report.add("ERROR", code, f"{column} doit valoir 0, 1, 2 ou 3.", "stop_times.txt", line)
        if arrival is not None and departure is not None and departure < arrival:
            self.report.add("ERROR", "DEPARTURE_BEFORE_ARRIVAL", "departure_time précède arrival_time au même arrêt.", "stop_times.txt", line)
        if arrival is None and departure is None and timepoint != "0" and timepoint != "1":
            self.report.add("ERROR", "MISSING_STOP_TIME", "Lorsque arrival_time et departure_time sont tous deux vides, timepoint doit valoir 0.", "stop_times.txt", line)
        shape_distance_raw = self._value(row, "shape_dist_traveled")
        if shape_distance_raw:
            try:
                shape_distance = float(shape_distance_raw)
            except ValueError:
                shape_distance = math.nan
            if not math.isfinite(shape_distance) or shape_distance < 0:
                self.report.add("ERROR", "INVALID_STOP_SHAPE_DISTANCE", "shape_dist_traveled doit être un nombre fini non négatif.", "stop_times.txt", line)

        if sequence is not None and trip_id:
            previous_sequence = self.trip_last_sequence.get(trip_id)
            if previous_sequence is None or sequence > previous_sequence:
                self.trip_last_sequence[trip_id] = sequence
            elif sequence < previous_sequence:
                self.unsorted_trip_lines.setdefault(trip_id, line)

    def _frequency_row(self, row: dict[str, str | None], line: int) -> None:
        trip_id = self._value(row, "trip_id")
        if not trip_id:
            self.report.add("ERROR", "EMPTY_TRIP_REFERENCE", "trip_id est vide.", "frequencies.txt", line)
        else:
            self.frequency_trip_ids.append((line, trip_id))
        start = self._time(self._value(row, "start_time"), "start_time", line, "frequencies.txt")
        end = self._time(self._value(row, "end_time"), "end_time", line, "frequencies.txt")
        if start is None:
            self.report.add("ERROR", "EMPTY_REQUIRED_VALUE", "start_time est vide.", "frequencies.txt", line)
        if end is None:
            self.report.add("ERROR", "EMPTY_REQUIRED_VALUE", "end_time est vide.", "frequencies.txt", line)
        if start is not None and end is not None and end <= start:
            self.report.add("ERROR", "INVALID_FREQUENCY_RANGE", "end_time doit être postérieur à start_time.", "frequencies.txt", line)
        if trip_id and start is not None and end is not None and end > start:
            self.frequency_ranges.setdefault(trip_id, []).append((start, end, line))
        headway = self._integer(self._value(row, "headway_secs"), "headway_secs", "frequencies.txt", line, required=True)
        if headway is not None and headway <= 0:
            self.report.add("ERROR", "INVALID_HEADWAY", "headway_secs doit être strictement positif.", "frequencies.txt", line)
        exact_times = self._value(row, "exact_times")
        if exact_times and exact_times not in {"0", "1"}:
            self.report.add("ERROR", "INVALID_EXACT_TIMES", "exact_times doit valoir 0 ou 1 lorsqu’il est renseigné.", "frequencies.txt", line)
        elif trip_id:
            normalized_exact_times = exact_times or "0"
            previous_exact_times = self.frequency_exact_times.get(trip_id)
            if previous_exact_times is not None and previous_exact_times[0] != normalized_exact_times:
                self.report.add(
                    "ERROR",
                    "INCONSISTENT_EXACT_TIMES",
                    f"exact_times doit rester identique pour toutes les lignes du trip « {trip_id} ».",
                    "frequencies.txt",
                    line,
                )
            else:
                self.frequency_exact_times.setdefault(trip_id, (normalized_exact_times, line))

    def _shape_row(self, row: dict[str, str | None], line: int) -> None:
        shape_id = self._value(row, "shape_id")
        sequence = self._integer(self._value(row, "shape_pt_sequence"), "shape_pt_sequence", "shapes.txt", line, required=True)
        if sequence is not None and sequence < 0:
            self.report.add("ERROR", "INVALID_SHAPE_SEQUENCE", "shape_pt_sequence ne peut pas être négatif.", "shapes.txt", line)
        self._coordinate(row, "shape_pt_lat", -90, 90, "shapes.txt", line)
        self._coordinate(row, "shape_pt_lon", -180, 180, "shapes.txt", line)

        shape_distance_raw = self._value(row, "shape_dist_traveled")
        shape_distance: float | None = None
        if shape_distance_raw:
            try:
                shape_distance = float(shape_distance_raw)
            except ValueError:
                self.report.add("ERROR", "INVALID_SHAPE_DISTANCE", "shape_dist_traveled doit être un nombre fini non négatif.", "shapes.txt", line)
            if shape_distance is not None and (not math.isfinite(shape_distance) or shape_distance < 0):
                self.report.add("ERROR", "INVALID_SHAPE_DISTANCE", "shape_dist_traveled doit être un nombre fini non négatif.", "shapes.txt", line)
                shape_distance = None

        if not shape_id:
            self.report.add("ERROR", "EMPTY_ID", "shape_id est vide.", "shapes.txt", line)
        elif sequence is not None and sequence >= 0:
            self.shape_ids.add(shape_id)
            if self._sequence_seen("shape_sequences", shape_id, sequence):
                self.report.add("ERROR", "DUPLICATE_SHAPE_SEQUENCE", f"shape_pt_sequence {sequence} répété pour « {shape_id} ».", "shapes.txt", line)
            if shape_distance is not None:
                self.shape_distances.setdefault(shape_id, []).append((sequence, shape_distance, line))

    def _fare_attribute_row(self, row: dict[str, str | None], line: int) -> None:
        fare_id = self._value(row, "fare_id")
        if not fare_id:
            self.report.add("ERROR", "EMPTY_FARE_ID", "fare_id est vide.", "fare_attributes.txt", line)
        elif fare_id in self.fare_ids:
            self.report.add("ERROR", "DUPLICATE_FARE_ID", f"fare_id « {fare_id} » dupliqué.", "fare_attributes.txt", line)
        else:
            self.fare_ids.add(fare_id)
        try:
            price = float(self._value(row, "price"))
        except ValueError:
            price = math.nan
        if not math.isfinite(price) or price < 0:
            self.report.add("ERROR", "INVALID_FARE_PRICE", "price doit être un nombre fini non négatif.", "fare_attributes.txt", line)
        currency = self._value(row, "currency_type")
        if currency and not re.fullmatch(r"[A-Z]{3}", currency):
            self.report.add("ERROR", "INVALID_FARE_CURRENCY", "currency_type doit être un code de devise ISO à trois lettres majuscules.", "fare_attributes.txt", line)
        payment = self._value(row, "payment_method")
        if payment not in {"0", "1"}:
            self.report.add("ERROR", "INVALID_FARE_PAYMENT_METHOD", "payment_method doit valoir 0 ou 1.", "fare_attributes.txt", line)
        transfers = self._value(row, "transfers")
        if transfers and transfers not in {"0", "1", "2"}:
            self.report.add("ERROR", "INVALID_FARE_TRANSFERS", "transfers doit être vide, 0, 1 ou 2.", "fare_attributes.txt", line)
        duration = self._value(row, "transfer_duration")
        if duration:
            parsed = self._integer(duration, "transfer_duration", "fare_attributes.txt", line, required=False)
            if parsed is not None and parsed <= 0:
                self.report.add("ERROR", "INVALID_TRANSFER_DURATION", "transfer_duration doit être positif.", "fare_attributes.txt", line)

    def _fare_rule_row(self, row: dict[str, str | None], line: int) -> None:
        # Fare products do not affect departure times, but the large AFTU
        # fare_rules table is retained and its route references are checked.
        fare_id = self._value(row, "fare_id")
        route_id = self._value(row, "route_id")
        if not fare_id:
            self.report.add("ERROR", "EMPTY_FARE_REFERENCE", "fare_id est vide.", "fare_rules.txt", line)
        elif self.fare_ids and fare_id not in self.fare_ids:
            self.report.add("ERROR", "UNKNOWN_FARE_RULE_FARE", f"fare_rules.txt référence un tarif absent : « {fare_id} ».", "fare_rules.txt", line)
        if route_id and route_id not in self.route_ids:
            self.report.add(
                "ERROR", "UNKNOWN_FARE_RULE_ROUTE",
                f"fare_rules.txt référence une route absente : « {route_id} ».",
                "fare_rules.txt", line,
            )

    def _transfer_row(self, row: dict[str, str | None], line: int) -> None:
        from_stop = self._value(row, "from_stop_id")
        to_stop = self._value(row, "to_stop_id")
        from_route = self._value(row, "from_route_id")
        to_route = self._value(row, "to_route_id")
        from_trip = self._value(row, "from_trip_id")
        to_trip = self._value(row, "to_trip_id")
        transfer_type = self._integer(self._value(row, "transfer_type"), "transfer_type", "transfers.txt", line, required=True)
        min_transfer_time = self._integer(self._value(row, "min_transfer_time"), "min_transfer_time", "transfers.txt", line, required=False)

        if transfer_type is not None and transfer_type not in {0, 1, 2, 3, 4, 5}:
            self.report.add("ERROR", "INVALID_TRANSFER_TYPE", "transfer_type doit être une valeur GTFS reconnue (0 à 5).", "transfers.txt", line)
        if transfer_type == 2 and min_transfer_time is None:
            self.report.add("ERROR", "MISSING_MIN_TRANSFER_TIME", "min_transfer_time est requis lorsque transfer_type=2.", "transfers.txt", line)
        if min_transfer_time is not None and min_transfer_time < 0:
            self.report.add("ERROR", "INVALID_MIN_TRANSFER_TIME", "min_transfer_time doit être un entier non négatif.", "transfers.txt", line)
        if transfer_type in {4, 5} and (not from_trip or not to_trip):
            self.report.add("ERROR", "MISSING_IN_SEAT_TRANSFER_TRIPS", "from_trip_id et to_trip_id sont requis pour transfer_type=4 ou 5.", "transfers.txt", line)

        self.transfer_stop_ids.append((line, from_stop, to_stop))
        self.transfer_route_refs.append((line, from_route, to_route))
        self.transfer_trip_refs.append((line, from_trip, to_trip, from_route, to_route))

    def _feed_info_row(self, row: dict[str, str | None], line: int) -> None:
        for column in ("feed_publisher_name", "feed_publisher_url", "feed_lang"):
            value = self._value(row, column)
            if not value:
                self.report.add("ERROR", "EMPTY_REQUIRED_VALUE", f"La valeur « {column} » est vide.", "feed_info.txt", line)
            elif column == "feed_publisher_url" and not _valid_http_url(value):
                self.report.add("ERROR", "INVALID_URL", "feed_publisher_url doit être une URL HTTP(S) absolue valide.", "feed_info.txt", line)
        start = self._date(self._value(row, "feed_start_date"), "feed_start_date", "feed_info.txt", line, required=False)
        end = self._date(self._value(row, "feed_end_date"), "feed_end_date", "feed_info.txt", line, required=False)
        if start and end and end < start:
            self.report.add("ERROR", "INVALID_DATE_RANGE", "feed_end_date précède feed_start_date.", "feed_info.txt", line)

    def _check_references(self) -> None:
        self._check_stop_time_chronology()
        self._check_frequency_ranges()
        self._check_shape_distances()
        if self.calendar_ids:
            for service_id in sorted(self.calendar_date_ids.difference(self.calendar_ids)):
                self.report.add(
                    "ERROR",
                    "UNKNOWN_CALENDAR_DATE_SERVICE_REFERENCE",
                    f"calendar_dates.txt référence un service « {service_id} » absent de calendar.txt.",
                    "calendar_dates.txt",
                )

        if self.agency_rows > 1:
            for line in self.agency_missing_id_rows:
                self.report.add("ERROR", "MISSING_AGENCY_ID", "agency_id est requis lorsque plusieurs agences sont définies.", "agency.txt", line)

        if "routes.txt" in self.table_infos:
            for route_id, agency_id in self.route_agencies.items():
                if agency_id and agency_id not in self.agency_ids:
                    self.report.add("ERROR", "UNKNOWN_AGENCY_REFERENCE", f"La route « {route_id} » référence une agence inconnue « {agency_id} ».", "routes.txt")
                elif not agency_id and self.agency_rows > 1:
                    self.report.add("ERROR", "MISSING_AGENCY_REFERENCE", f"La route « {route_id} » doit indiquer agency_id lorsque plusieurs agences existent.", "routes.txt")

        for trip_id, (route_id, service_id, _shape_id) in self.trip_rows.items():
            if route_id and route_id not in self.route_ids:
                self.report.add("ERROR", "UNKNOWN_ROUTE_REFERENCE", f"Le trip « {trip_id} » référence une route inconnue « {route_id} ».", "trips.txt")
            if service_id and service_id not in self.calendar_ids and service_id not in self.calendar_date_ids:
                self.report.add("ERROR", "UNKNOWN_SERVICE_REFERENCE", f"Le trip « {trip_id} » référence un service absent des calendriers : « {service_id} ».", "trips.txt")
            if trip_id not in self.trip_ids_with_stop_times:
                self.report.add("ERROR", "TRIP_WITHOUT_STOP_TIMES", f"Le trip « {trip_id} » n’a aucune ligne dans stop_times.txt.", "trips.txt")

        for trip_id in self.stop_time_trip_ids:
            if trip_id not in self.trip_rows:
                self.report.add("ERROR", "UNKNOWN_TRIP_REFERENCE", f"stop_times.txt référence un trip inconnu « {trip_id} ».", "stop_times.txt")
        for line, trip_id in self.frequency_trip_ids:
            if trip_id not in self.trip_rows:
                self.report.add("ERROR", "UNKNOWN_TRIP_REFERENCE", f"frequencies.txt référence un trip inconnu « {trip_id} ».", "frequencies.txt", line)
        for line, stop_id in self.stop_time_stop_refs:
            if stop_id not in self.stop_ids:
                self.report.add("ERROR", "UNKNOWN_STOP_REFERENCE", f"stop_times.txt référence un arrêt inconnu « {stop_id} ».", "stop_times.txt", line)
            elif self.stop_types.get(stop_id, 0) != 0:
                self.report.add("ERROR", "INVALID_STOP_TIME_LOCATION_TYPE", f"stop_times.txt doit référencer un arrêt/une plateforme (location_type=0), pas « {stop_id} ».", "stop_times.txt", line)

        for line, child_id, parent_id in self.parent_stations:
            if parent_id not in self.stop_ids:
                self.report.add("ERROR", "UNKNOWN_PARENT_STATION", f"L’arrêt « {child_id} » référence un parent inconnu « {parent_id} ».", "stops.txt", line)
            elif self.stop_types.get(parent_id) != 1:
                self.report.add("ERROR", "INVALID_PARENT_STATION", f"Le parent « {parent_id} » de « {child_id} » n’est pas une station (location_type=1).", "stops.txt", line)

        for line, trip_id, shape_id in self.trip_shape_ids:
            if shape_id not in self.shape_ids:
                self.report.add("ERROR", "UNKNOWN_SHAPE_REFERENCE", f"Le trip « {trip_id} » référence un tracé absent « {shape_id} ».", "trips.txt", line)

        for line, from_stop, to_stop in self.transfer_stop_ids:
            if from_stop not in self.stop_ids:
                self.report.add("ERROR", "UNKNOWN_TRANSFER_STOP", f"from_stop_id « {from_stop} » est inconnu.", "transfers.txt", line)
            if to_stop not in self.stop_ids:
                self.report.add("ERROR", "UNKNOWN_TRANSFER_STOP", f"to_stop_id « {to_stop} » est inconnu.", "transfers.txt", line)

        for line, from_route, to_route in self.transfer_route_refs:
            if from_route and from_route not in self.route_ids:
                self.report.add("ERROR", "UNKNOWN_TRANSFER_ROUTE_REFERENCE", f"from_route_id « {from_route} » est inconnu.", "transfers.txt", line)
            if to_route and to_route not in self.route_ids:
                self.report.add("ERROR", "UNKNOWN_TRANSFER_ROUTE_REFERENCE", f"to_route_id « {to_route} » est inconnu.", "transfers.txt", line)

        for line, from_trip, to_trip, from_route, to_route in self.transfer_trip_refs:
            if from_trip:
                if from_trip not in self.trip_rows:
                    self.report.add("ERROR", "UNKNOWN_TRANSFER_TRIP_REFERENCE", f"from_trip_id « {from_trip} » est inconnu.", "transfers.txt", line)
                elif from_route and self.trip_rows[from_trip][0] != from_route:
                    self.report.add("ERROR", "TRANSFER_TRIP_ROUTE_MISMATCH", f"from_trip_id « {from_trip} » n’appartient pas à from_route_id « {from_route} ».", "transfers.txt", line)
            if to_trip:
                if to_trip not in self.trip_rows:
                    self.report.add("ERROR", "UNKNOWN_TRANSFER_TRIP_REFERENCE", f"to_trip_id « {to_trip} » est inconnu.", "transfers.txt", line)
                elif to_route and self.trip_rows[to_trip][0] != to_route:
                    self.report.add("ERROR", "TRANSFER_TRIP_ROUTE_MISMATCH", f"to_trip_id « {to_trip} » n’appartient pas à to_route_id « {to_route} ».", "transfers.txt", line)

        for route_id in self.route_ids:
            if self.route_trip_counts.get(route_id, 0) == 0:
                self.report.add("WARNING", "ROUTE_WITHOUT_TRIPS", f"La route « {route_id} » ne contient aucun trip.", "routes.txt")
        for stop_id in self.stop_ids.difference(self.stop_time_stop_ids):
            self.report.add("WARNING", "STOP_WITHOUT_SERVICE", f"L’arrêt « {stop_id} » n’est référencé par aucun stop_time.", "stops.txt")
        for trip_id, line in self.unsorted_trip_lines.items():
            self.report.add("WARNING", "STOP_TIMES_NOT_SORTED", f"Les lignes stop_times du trip « {trip_id} » ne sont pas ordonnées physiquement par stop_sequence ; le contrôle chronologique a été effectué après tri.", "stop_times.txt", line)

    def _warn_unsupported_tables(self) -> None:
        for filename in sorted(set(self.table_infos).difference(SUPPORTED_TABLES)):
            self.report.add("ERROR", "OPTIONAL_TABLE_NOT_VALIDATED", f"La table optionnelle « {filename} » est présente mais n’est pas contrôlée ; l’archive reste non validée.", filename)

    def _record_stop_time_sequence(
        self,
        trip_id: str,
        sequence: int,
        arrival_time: int | None,
        departure_time: int | None,
        source_line: int,
    ) -> bool:
        if self.validation_db is None:
            raise RuntimeError("Validation index is not initialized")
        cursor = self.validation_db.execute(
            "INSERT OR IGNORE INTO stop_sequences "
            "(trip_id, sequence, arrival_time, departure_time, source_line) VALUES (?, ?, ?, ?, ?)",
            (trip_id, sequence, arrival_time, departure_time, source_line),
        )
        return cursor.rowcount == 0

    def _check_frequency_ranges(self) -> None:
        for trip_id, ranges in self.frequency_ranges.items():
            previous_end: int | None = None
            for start, end, line in sorted(ranges):
                if previous_end is not None and start < previous_end:
                    self.report.add(
                        "ERROR",
                        "OVERLAPPING_FREQUENCY_RANGES",
                        f"Les plages de frequencies.txt se chevauchent pour le trip « {trip_id} ».",
                        "frequencies.txt",
                        line,
                    )
                previous_end = end if previous_end is None else max(previous_end, end)

    def _check_shape_distances(self) -> None:
        for shape_id, points in self.shape_distances.items():
            previous_sequence: int | None = None
            previous_distance: float | None = None
            for sequence, distance, line in sorted(points, key=lambda point: (point[0], point[2])):
                # Duplicate sequence values are already reported by _shape_row.
                if sequence == previous_sequence:
                    continue
                if previous_distance is not None and distance <= previous_distance:
                    self.report.add(
                        "ERROR",
                        "NON_INCREASING_SHAPE_DISTANCE",
                        f"shape_dist_traveled doit augmenter avec shape_pt_sequence pour « {shape_id} ».",
                        "shapes.txt",
                        line,
                    )
                previous_sequence = sequence
                previous_distance = distance

    def _check_stop_time_chronology(self) -> None:
        if self.validation_db is None:
            raise RuntimeError("Validation index is not initialized")
        terminal_rows = self.validation_db.execute(
            "SELECT s.trip_id, s.sequence, s.arrival_time, s.source_line "
            "FROM stop_sequences AS s "
            "JOIN (SELECT trip_id, MIN(sequence) AS first_sequence, MAX(sequence) AS last_sequence "
            "      FROM stop_sequences GROUP BY trip_id) AS bounds "
            "  ON bounds.trip_id = s.trip_id "
            " AND (s.sequence = bounds.first_sequence OR s.sequence = bounds.last_sequence) "
            "ORDER BY s.trip_id, s.sequence"
        )
        for trip_id, sequence, arrival_time, source_line in terminal_rows:
            if arrival_time is None:
                self.report.add(
                    "ERROR",
                    "MISSING_TERMINAL_ARRIVAL_TIME",
                    f"arrival_time est requis au premier et au dernier arrêt du trajet « {trip_id} » (stop_sequence={sequence}).",
                    "stop_times.txt",
                    source_line,
                )

        cursor = self.validation_db.execute(
            "SELECT trip_id, arrival_time, departure_time, source_line "
            "FROM stop_sequences ORDER BY trip_id, sequence"
        )
        current_trip: str | None = None
        previous_departure: int | None = None
        for trip_id, arrival_time, departure_time, source_line in cursor:
            if trip_id != current_trip:
                current_trip = trip_id
                previous_departure = None
            current_arrival = arrival_time if arrival_time is not None else departure_time
            if previous_departure is not None and current_arrival is not None and current_arrival < previous_departure:
                self.report.add(
                    "ERROR",
                    "TIME_BEFORE_PREVIOUS_STOP",
                    "L’heure du passage recule par rapport à l’arrêt précédent selon stop_sequence.",
                    "stop_times.txt",
                    source_line,
                )
            current_departure = departure_time if departure_time is not None else arrival_time
            if current_departure is not None:
                previous_departure = current_departure

    def _sequence_seen(self, table: str, object_id: str, sequence: int) -> bool:
        if table not in {"stop_sequences", "shape_sequences"}:
            raise ValueError("Unexpected sequence index table")
        if self.validation_db is None:
            raise RuntimeError("Validation index is not initialized")
        cursor = self.validation_db.execute(
            f"INSERT OR IGNORE INTO {table} (trip_id, sequence) VALUES (?, ?)" if table == "stop_sequences" else
            f"INSERT OR IGNORE INTO {table} (shape_id, sequence) VALUES (?, ?)",
            (object_id, sequence),
        )
        return cursor.rowcount == 0

    def _coordinate(self, row: dict[str, str | None], column: str, lower: float, upper: float, table: str, line: int, required: bool = True) -> float | None:
        raw = self._value(row, column)
        if not raw:
            if required:
                self.report.add("ERROR", "INVALID_COORDINATE", f"{column} n’est pas renseigné.", table, line)
            return None
        try:
            value = float(raw)
        except (TypeError, ValueError):
            self.report.add("ERROR", "INVALID_COORDINATE", f"{column} n’est pas un nombre valide.", table, line)
            return None
        if not math.isfinite(value) or value < lower or value > upper:
            self.report.add("ERROR", "COORDINATE_OUT_OF_RANGE", f"{column} doit être compris entre {lower} et {upper}.", table, line)
            return None
        return value

    def _integer(self, raw: str, column: str, table: str, line: int, required: bool) -> int | None:
        if not raw:
            if required:
                self.report.add("ERROR", "EMPTY_REQUIRED_VALUE", f"La valeur « {column} » est vide.", table, line)
            return None
        try:
            return int(raw)
        except ValueError:
            self.report.add("ERROR", "INVALID_INTEGER", f"{column} n’est pas un entier valide.", table, line)
            return None

    def _date(self, raw: str, column: str, table: str, line: int, required: bool = True) -> date | None:
        if not raw:
            if required:
                self.report.add("ERROR", "EMPTY_REQUIRED_VALUE", f"La date « {column} » est vide.", table, line)
            return None
        try:
            return datetime.strptime(raw, "%Y%m%d").date()
        except ValueError:
            self.report.add("ERROR", "INVALID_DATE", f"{column} doit suivre le format GTFS YYYYMMDD et être une date valide.", table, line)
            return None

    def _time(self, raw: str, column: str, line: int, table: str = "stop_times.txt") -> int | None:
        if not raw:
            return None
        match = TIME_RE.fullmatch(raw)
        if not match:
            self.report.add("ERROR", "INVALID_TIME", f"{column} doit suivre le format HH:MM:SS (les heures après minuit peuvent dépasser 24).", table, line)
            return None
        hours, minutes, seconds = (int(value) for value in match.groups())
        if minutes > 59 or seconds > 59:
            self.report.add("ERROR", "INVALID_TIME", f"{column} contient des minutes ou secondes hors plage.", table, line)
            return None
        return hours * 3600 + minutes * 60 + seconds

    @staticmethod
    def _value(row: dict[str, str | None], column: str) -> str:
        value = row.get(column)
        return value.strip() if isinstance(value, str) else ""


def validate_gtfs_archive(path: str | Path, limits: ValidationLimits | None = None) -> dict[str, object]:
    """Validate a GTFS zip without extracting it to disk."""
    return GTFSValidator(Path(path), limits).validate()


def main() -> int:
    parser = argparse.ArgumentParser(description="Valide la structure d’une archive GTFS Static sans l’extraire.")
    parser.add_argument("archive", type=Path, help="Chemin vers une archive GTFS .zip")
    parser.add_argument("--max-archive-mb", type=int, default=100, help="Taille ZIP maximale (MiB, défaut : 100)")
    parser.add_argument("--max-total-mb", type=int, default=500, help="Taille décompressée maximale (MiB, défaut : 500)")
    args = parser.parse_args()
    if args.max_archive_mb <= 0 or args.max_total_mb <= 0:
        parser.error("les limites de taille doivent être des nombres positifs")

    limits = ValidationLimits(
        max_archive_bytes=args.max_archive_mb * 1024 * 1024,
        max_total_uncompressed_bytes=args.max_total_mb * 1024 * 1024,
    )
    result = validate_gtfs_archive(args.archive, limits)
    json.dump(result, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")
    return 0 if result["structure_valid"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
