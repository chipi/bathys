"""The CLI subcommand ``curated-import``: the keys of the content files into the curated tables."""

from __future__ import annotations

import argparse
import hashlib
import json
import logging
import subprocess
import time
from collections import Counter
from dataclasses import dataclass
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any, Iterator, Sequence

from sqlalchemy import and_, select
from sqlalchemy.engine import Connection

from .roots import line as roots_line, schema_dir
from .tables import ocean_curated_record, ocean_curated_relation, ocean_import

RECORD_KEY = ("kind", "id")
RELATION_KEY = ("from_kind", "from_id", "relation", "to_kind", "to_id")

Rows = dict[tuple[str, ...], dict[str, Any]]


class ContentError(Exception):
    pass


@dataclass(frozen=True)
class Content:
    records: Rows
    relations: Rows


def record_hash(document: Any) -> str:
    canonical = json.dumps(document, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def _points(coordinates: Any) -> Iterator[Sequence[float]]:
    if coordinates and isinstance(coordinates[0], (int, float)):
        yield coordinates
        return
    for part in coordinates:
        yield from _points(part)


def _bounds(geometry: dict[str, Any] | None) -> dict[str, float | None]:
    if geometry is None:
        return dict.fromkeys(("min_lon", "min_lat", "max_lon", "max_lat"))
    lons, lats = zip(*((p[0], p[1]) for p in _points(geometry["coordinates"])))
    return {"min_lon": min(lons), "min_lat": min(lats), "max_lon": max(lons), "max_lat": max(lats)}


def _date(value: str | None) -> date | None:
    return None if value is None else date.fromisoformat(value)


def _year(value: dict[str, Any] | None, month: int, day: int) -> date | None:
    return None if value is None else date(value["year"], month, day)


def _record(kind: str, document: dict[str, Any]) -> dict[str, Any]:
    position = document.get("position") or {}
    geometry = document.get("geometry")
    return {
        "kind": kind,
        "id": document["id"],
        "subkind": document["kind"],
        "lon": position.get("lon"),
        "lat": position.get("lat"),
        "geometry": geometry,
        **_bounds(geometry),
        "depth_m": document.get("depth_m", document.get("depth")),
        "position_precision": position.get("precision"),
        # The columns hold days: a year is stored as its first and its last.
        "date_start": _year(document.get("start_year"), 1, 1),
        "date_end": _year(document.get("end_year"), 12, 31),
        "record_hash": record_hash(document),
        "external_id": document.get("external_id"),
    }


def _folders(root: Path) -> list[Path]:
    """The folders whose files become rows."""
    folders = sorted(p for p in root.iterdir() if p.is_dir() and p.name[0] not in "_.")
    kinds_file = schema_dir() / "kinds.json"
    if not kinds_file.is_file():
        return folders
    kinds = json.loads(kinds_file.read_text("utf-8"))
    unknown = [p.name for p in folders if p.name not in kinds["catalogue"] + kinds["written"]]
    if unknown:
        raise ContentError(f"{root}: folder {unknown[0]!r} is not listed in {kinds_file}")
    # Only the written kinds are left out, by name: a kind left out by mistake would lose its rows.
    return [p for p in folders if p.name not in kinds["written"]]


def read_content(root: Path) -> Content:
    vocabulary_file = schema_dir() / "relations.json"
    if not vocabulary_file.is_file():
        raise ContentError(f"{vocabulary_file}: no vocabulary of relations")
    # A mistyped --content must not reconcile every row away: it holds no record.
    if not root.is_dir() or not any(any(f.glob("*.json")) for f in _folders(root)):
        raise ContentError(f"{root}: no record, so this is no content folder")
    imported = {r["name"]: r["imported"] for r in json.loads(vocabulary_file.read_text("utf-8"))}

    records: Rows = {}
    relations: Rows = {}
    for folder in _folders(root):
        for path in sorted(folder.glob("*.json")):
            name = f"{folder.name}/{path.name}"
            try:
                document = json.loads(path.read_text("utf-8"))
                if document["id"] != path.stem:
                    raise ContentError(f"{name}: id {document['id']!r} is not the file's name")
                records[(folder.name, path.stem)] = _record(folder.name, document)
                for item in document["relations"]:
                    if item["relation"] not in imported:
                        raise ContentError(
                            f"{name}: relation {item['relation']!r} is not in the vocabulary"
                        )
                    if not imported[item["relation"]]:
                        continue
                    key = (
                        folder.name,
                        path.stem,
                        item["relation"],
                        item["to_kind"],
                        item["to_id"],
                    )
                    if key in relations:
                        raise ContentError(f"{name}: relation {' '.join(key[2:])} is stated twice")
                    relations[key] = {**dict(zip(RELATION_KEY, key)), "on": _date(item.get("on"))}
            except KeyError as exc:
                raise ContentError(f"{name}: no key {exc}") from exc
            except ValueError as exc:
                raise ContentError(f"{name}: {exc}") from exc
    return Content(records=records, relations=relations)


def _stored(conn: Connection, table: Any, key: Sequence[str]) -> Rows:
    return {tuple(row[k] for k in key): dict(row) for row in conn.execute(select(table)).mappings()}


def _changed(wanted: dict[str, Any], stored: dict[str, Any]) -> list[str]:
    return [column for column, value in wanted.items() if stored[column] != value]


def _show(key: tuple[str, ...]) -> str:
    if len(key) == len(RECORD_KEY):
        return "record " + "/".join(key)
    return f"relation {key[0]}/{key[1]} {key[2]} {key[3]}/{key[4]}"


def differences(conn: Connection, content: Content) -> list[str]:
    found: list[str] = []
    for table, key_columns, wanted in (
        (ocean_curated_record, RECORD_KEY, content.records),
        (ocean_curated_relation, RELATION_KEY, content.relations),
    ):
        stored = _stored(conn, table, key_columns)
        found += [
            f"{_show(k)}: in the files, no row" for k in sorted(wanted.keys() - stored.keys())
        ]
        found += [
            f"{_show(k)}: a row, not in the files" for k in sorted(stored.keys() - wanted.keys())
        ]
        for k in sorted(wanted.keys() & stored.keys()):
            found += [
                f"{_show(k)}: {column} is {stored[k][column]!r} in the row, "
                f"{wanted[k][column]!r} in the files"
                for column in _changed(wanted[k], stored[k])
            ]
    return found


def _reconcile_table(
    conn: Connection,
    table: Any,
    key_columns: Sequence[str],
    wanted: Rows,
    on_write: dict[str, Any],
) -> dict[str, int]:
    stored = _stored(conn, table, key_columns)

    def match(key: tuple[str, ...]) -> Any:
        return and_(*(table.c[column] == value for column, value in zip(key_columns, key)))

    gone = stored.keys() - wanted.keys()
    new = wanted.keys() - stored.keys()
    changed = [k for k in wanted.keys() & stored.keys() if _changed(wanted[k], stored[k])]
    for key in gone:
        conn.execute(table.delete().where(match(key)))
    for key in sorted(new):
        conn.execute(table.insert().values(**wanted[key], **on_write))
    for key in changed:
        conn.execute(table.update().where(match(key)).values(**wanted[key], **on_write))
    return {
        "inserted": len(new),
        "updated": len(changed),
        "deleted": len(gone),
        "unchanged": len(wanted) - len(new) - len(changed),
    }


def content_commit(root: Path) -> str | None:
    try:
        done = subprocess.run(
            ["git", "-C", str(root), "rev-parse", "HEAD"], capture_output=True, text=True
        )
    except FileNotFoundError:
        return None
    return done.stdout.strip() if done.returncode == 0 else None


def import_content(root: Path) -> dict[str, Any]:
    """Reconcile the curated rows with the files in one transaction, verified before it commits."""
    from podcast_scraper.db.engines import rw_engine

    run = {"commit": content_commit(root), "imported_at": datetime.now(timezone.utc)}
    try:
        content = read_content(root)
        with rw_engine().begin() as conn:
            import_id = conn.execute(
                ocean_import.insert()
                .values(**run, status="succeeded", counts={})
                .returning(ocean_import.c.id)
            ).scalar_one()
            records = _reconcile_table(
                conn,
                ocean_curated_record,
                RECORD_KEY,
                content.records,
                {"import_id": import_id},
            )
            relations = _reconcile_table(
                conn, ocean_curated_relation, RELATION_KEY, content.relations, {}
            )
            left = differences(conn, content)
            if left:
                raise ContentError("rows differ from the files after the write: " + left[0])
            unmatched = Counter(
                key[3] for key in content.relations if (key[3], key[4]) not in content.records
            )
            counts = {
                "files": len(content.records),
                **records,
                "relations": len(content.relations),
                **{f"relations_{name}": n for name, n in relations.items()},
                "records_by_kind": dict(sorted(Counter(k for k, _ in content.records).items())),
                "relations_without_record": dict(sorted(unmatched.items())),
            }
            conn.execute(
                ocean_import.update().where(ocean_import.c.id == import_id).values(counts=counts)
            )
    except Exception as exc:
        with rw_engine().begin() as conn:
            conn.execute(
                ocean_import.insert().values(**run, status="failed", counts={"error": str(exc)})
            )
        raise
    return {"import_id": import_id, "commit": run["commit"], **counts}


def verify_content(root: Path) -> tuple[Content, list[str]]:
    from podcast_scraper.db.engines import rw_engine

    content = read_content(root)
    with rw_engine().connect() as conn:
        return content, differences(conn, content)


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper curated-import")
    p.add_argument("--content", required=True, type=Path, help="the content folder of a checkout")
    p.add_argument("--verify", action="store_true", help="compare only; change nothing")
    ns = p.parse_args(list(argv))
    ns.command = "curated-import"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    started = time.perf_counter()
    moved = roots_line(content=args.content)
    if moved:
        log.warning("%s", moved)
    try:
        if args.verify:
            content, found = verify_content(args.content)
            for line in found:
                print(f"DIFF {line}")
            print(
                f"verify: {len(content.records)} files, {len(content.relations)} relations, "
                f"{len(found)} differences"
            )
            return 1 if found else 0
        result = import_content(args.content)
    except ContentError as exc:
        log.error("%s", exc)
        return 1
    print(json.dumps({**result, "seconds": round(time.perf_counter() - started, 3)}))
    return 0
