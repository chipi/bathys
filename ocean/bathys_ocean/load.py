"""The range load of days and the command ``days-load``.

A day is stored as ``oisst.py`` and ``dayfile.py`` store it, with these differences:

- A raw file already on disk is used and not downloaded again, when its SHA-256 and size match a
  manifest line that records it; its ``retrieved_at`` is that line's. With no line or other bytes
  it is downloaded again. A manifest is never rebuilt and no time is invented. The baseline's
  fetch writes ``baseline-manifest.jsonl``; the files fetched here go to ``days-manifest.jsonl``.
- A day's observation rows are deleted and inserted in one transaction, so none of an older file
  stays and every row of a day names one evidence record. ``err_mean`` is the unweighted mean of
  ``err`` over the points of ``sst_mean``, null only where the file holds no ``err``; evidence
  ``variables`` reads ``sst,anom,err``.
- A final file's evidence names the preliminary one in ``supersedes_id``; the older row stays. A
  conflict updates ``variables`` only, never ``retrieved_at``, size, SHA-256 or URL. A final day
  is never replaced by a preliminary file.
- The day file is written after the rows. A day whose ``current.json`` does not name its best
  evidence is unfinished, whatever the run rows say; older revisions stay.
- Every day still held as preliminary is asked for again, however old.
- A day the provider has not published is success with 0 records. A second run writes nothing.

The command prints one JSON line and exits 0 when done, also with nothing to do, 1 on a failure or
a held lock and 2 on bad arguments. It runs through ``runs.run_range``, one run row per day, under
the lock of ``oisst.daily``.
"""

from __future__ import annotations

import argparse
import functools
import hashlib
import json
import logging
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Sequence

import httpx
from sqlalchemy import select
from sqlalchemy.engine import Connection, Row

from . import dayfile, jobs, oisst, runs
from .tables import ocean_evidence, ocean_observation

#: The first day of the record that is loaded (D93).
FIRST_DAY = date(2020, 1, 1)
#: The manifest of the files this command fetches. The baseline's is another file, because its
#: fetch may be appending to it while this runs.
MANIFEST = "days-manifest.jsonl"
MANIFESTS = ("baseline-manifest.jsonl", MANIFEST)


def _client() -> httpx.Client:
    return httpx.Client(headers={"User-Agent": oisst.USER_AGENT}, timeout=120)


@functools.lru_cache(maxsize=len(MANIFESTS))
def _lines(path: Path, _mtime_ns: int, _size: int) -> dict[tuple[str, str], list[dict]]:
    """A manifest's lines by day and product state; a line cut short is not one."""
    found: dict[tuple[str, str], list[dict]] = {}
    with path.open(encoding="utf-8", errors="replace") as lines:
        for text in lines:
            try:
                line = json.loads(text)
                found.setdefault((line["day"], line["state"]), []).append(line)
            except (ValueError, TypeError, KeyError):
                continue
    return found


def _held(day: date, root: Path, state: str) -> oisst.RawFile | None:
    lines: list[dict] = []
    for name in MANIFESTS:
        path = root / "raw" / "oisst" / name
        if path.exists():
            stat = path.stat()
            lines += _lines(path, stat.st_mtime_ns, stat.st_size).get((day.isoformat(), state), [])
    name = oisst.file_name(day, state)
    folder = root / "raw" / "oisst" / day.strftime("%Y%m")
    for line in sorted(lines, key=lambda held: str(held.get("retrieved_at")), reverse=True):
        if line.get("file") != name or not {"url", "sha256", "bytes", "retrieved_at"} <= set(line):
            continue
        for path in oisst.places(folder, name, line["sha256"]):
            if not path.is_file() or path.stat().st_size != line["bytes"]:
                continue
            if hashlib.sha256(path.read_bytes()).hexdigest() != line["sha256"]:
                continue
            return oisst.RawFile(
                path=path,
                file_name=name,
                source_url=line["url"],
                product_state=state,
                retrieved_at=datetime.fromisoformat(line["retrieved_at"]),
                size_bytes=line["bytes"],
                sha256=line["sha256"],
                dataset_version=oisst.VERSION,
            )
    return None


def held_raw(day: date, root: Path) -> oisst.RawFile | None:
    """The day's raw file on disk as its manifest line describes it, final before preliminary, or
    ``None`` when no file there matches a line."""
    return _held(day, root, "final") or _held(day, root, "preliminary")


def _record(root: Path, day: date, raw: oisst.RawFile) -> None:
    line = {
        "day": day.isoformat(),
        "file": raw.file_name,
        "url": raw.source_url,
        "state": raw.product_state,
        "sha256": raw.sha256,
        "bytes": raw.size_bytes,
        "retrieved_at": raw.retrieved_at.isoformat(),
    }
    with (root / "raw" / "oisst" / MANIFEST).open("a+b") as out:
        text = json.dumps(line).encode() + b"\n"
        if out.tell():
            out.seek(-1, 2)
            if out.read(1) != b"\n":
                text = b"\n" + text
        out.write(text)


def _raw(day: date, state: str, root: Path, client: httpx.Client) -> oisst.RawFile | None:
    """The file of that state from disk, else from the provider."""
    raw = _held(day, root, state)
    if raw is None:
        raw = oisst.fetch(day, state, root, client)
        if raw is not None:
            _record(root, day, raw)
    return raw


def _stored(conn: Connection, first: date, last: date) -> dict[date, Row]:
    """The evidence each held day's rows name."""
    ev, ob = ocean_evidence, ocean_observation
    stmt = (
        select(ob.c.obs_date, ev.c.product_state, ev.c.variables)
        .join(ev, ev.c.id == ob.c.evidence_id)
        .where(ob.c.obs_date.between(first, last))
        .distinct()
    )
    return {row.obs_date: row for row in conn.execute(stmt)}


def _best(conn: Connection, first: date, last: date) -> dict[date, int]:
    """Each day's best evidence, ranked as ``dayfile.py`` picks the file it writes from."""
    ev = ocean_evidence
    stmt = (
        select(ev.c.obs_date, ev.c.id)
        .where(ev.c.dataset_id == oisst.DATASET_ID, ev.c.obs_date.between(first, last))
        .order_by((ev.c.product_state == "final"), ev.c.retrieved_at)
    )
    # Worst first, so the last one kept for a day is its best.
    return {row.obs_date: row.id for row in conn.execute(stmt)}


def _finished(root: Path, day: date, best: int | None) -> bool:
    maps = dayfile.maps_dir(root)
    pointer = dayfile.current(maps, day)
    return (
        pointer is not None
        and pointer.get("evidence_id") == best
        and (dayfile.day_dir(maps, day) / f"{pointer['rev']}.bin.gz").exists()
    )


def _finish(day: date, root: Path) -> int | None:
    """Write a stored day's file if it is missing or behind: the records written, or ``None`` when
    the raw file it needs is not on disk."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        best = _best(conn, day, day).get(day)
    if _finished(root, day, best):
        return 0
    try:
        dayfile.write_day(day, root)
    except LookupError:
        return None
    return 1


def days_to_load(conn: Connection, root: Path, first: date, last: date) -> list[date]:
    """The days from ``first`` to ``last``, both included, that are missing, preliminary or
    unfinished, oldest first. A day held without its error estimate is unfinished."""
    stored, best = _stored(conn, first, last), _best(conn, first, last)
    days = (first + timedelta(days=n) for n in range((last - first).days + 1))
    return [
        day
        for day in days
        if (held := stored.get(day)) is None
        or held.product_state != "final"
        or held.variables != oisst.VARIABLES
        or not _finished(root, day, best.get(day))
    ]


def _load(day: date, root: Path, client: httpx.Client) -> int:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        held = _stored(conn, day, day).get(day)
    final = held is not None and held.product_state == "final"
    complete = held is not None and held.variables == oisst.VARIABLES
    if final and complete and (done := _finish(day, root)) is not None:
        return done
    raw = _raw(day, "final", root, client)
    if raw is None:
        if final or complete:
            done = _finish(day, root)
            if done is not None:
                return done
            if final:
                raise LookupError(f"no final file to write the day file of {day} from")
        raw = _raw(day, "preliminary", root, client)
        if raw is None:
            return 0
    written = oisst.store(day, raw, oisst.aggregate_cells(raw.path))["cells"]
    finished = _finish(day, root)
    if finished is None:
        raise LookupError(f"no raw file of {day} matches its evidence")
    return written or finished


def load_day(day: date, root: Path, client: httpx.Client | None = None) -> int:
    """Store one day, rows and then day file; returns the records written, 0 for a day already
    complete or not published."""
    if client is not None:
        return _load(day, root, client)
    with _client() as own:
        return _load(day, root, own)


def load_days(
    first: date, last: date, root: Path, client: httpx.Client | None = None
) -> runs.RangeRun:
    """``load_day`` over ``days_to_load`` under ``runs.run_range``."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        todo = days_to_load(conn, root, first, last)
    http = client or _client()
    try:
        job = runs.Job(
            name=jobs.JOB_KIND,
            dataset_id=oisst.DATASET_ID,
            work=lambda day: load_day(day, root, http),
        )
        return runs.run_range(job, todo)
    finally:
        if client is None:
            http.close()


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper days-load")
    p.add_argument("--from", dest="first", type=date.fromisoformat, default=FIRST_DAY)
    p.add_argument("--to", dest="last", type=date.fromisoformat, help="YYYY-MM-DD")
    ns = p.parse_args(list(argv))
    if ns.last is None:
        ns.last = datetime.now(timezone.utc).date() - timedelta(days=1)
    elif ns.last < ns.first:
        p.error("--to is before --from")
    ns.command = "days-load"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    try:
        ran = load_days(args.first, args.last, oisst.data_dir())
    except Exception as exc:
        ran = runs.RangeRun({}, error=runs._short(exc))
    print(
        json.dumps(
            {
                "from": args.first.isoformat(),
                "to": args.last.isoformat(),
                "days_written": sum(1 for count in ran.done.values() if count),
                "records": sum(ran.done.values()),
                "days_left": len(ran.left),
                "failed": ran.failed.isoformat() if ran.failed else None,
                "error": ran.error,
                "held": ran.held,
            }
        )
    )
    if ran.held:
        log.error("%s is held by another process", jobs.JOB_KIND)
    elif ran.error:
        log.error("days-load: %s", ran.error)
    return 1 if ran.held or ran.error else 0
