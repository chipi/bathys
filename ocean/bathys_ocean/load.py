"""The range load of days and the command ``days-load``.

A day is stored as ``oisst.py`` and ``dayfile.py`` store it, with these differences:

- A raw file already on disk is used and not downloaded again, when its SHA-256 and size match a
  manifest line that records it and it is a usable file of the day; its ``retrieved_at`` is that
  line's. With no line or other bytes it is downloaded again. A manifest is never rebuilt and no
  time is invented. The baseline's fetch writes ``baseline-manifest.jsonl``; the files fetched
  here go to ``days-manifest.jsonl``.
- A usable file opens as a daily file on the source's grid, is of the day it is stored as, has sea
  cells and holds what the day file needs. A download that is not is never kept or listed: the day
  fails, and the next run asks again. A file on disk that is not stays as it is and is passed over.
- A day's observation rows are deleted and inserted in one transaction, so none of an older file
  stays and every row of a day names one evidence record. ``err_mean`` is the unweighted mean of
  ``err`` over the points of ``sst_mean``, null only where the file holds no ``err``; evidence
  ``variables`` reads ``sst,anom,err``.
- A final file's evidence names the preliminary one in ``supersedes_id``; the older row stays. A
  conflict updates ``variables`` only, never ``retrieved_at``, size, SHA-256 or URL. A final day
  is never replaced by a preliminary file.
- The day file is written after the rows. A day whose ``current.json`` does not name its best
  evidence is unfinished, whatever the run rows say; older revisions stay.
- Every day still held as preliminary is asked for again, however old, for its final file only. A
  preliminary file republished with other bytes is not taken; the final file replaces it.
- A day the provider has not published is success with 0 records. A second run writes nothing.
  ``UNPUBLISHED_LIMIT`` days in a row without a file, all older than ``PRELIMINARY_LAG_DAYS``, stop
  the range as a failure.
- A day held without its error estimate, whose rows the file on disk may not replace, is asked of
  the provider afresh. When that file may not replace them either, the day is noted with its
  evidence in ``days-stuck.jsonl`` under the data directory and reported as stuck, not tried again;
  removing its line, or new evidence for the day, has it tried.

The command prints one JSON line and exits 0 when done, also with nothing to do, 1 on a failure or
a held lock and 2 on bad arguments. The line counts the unpublished days, with the first and last,
and lists the stuck ones, when there are any. It runs through ``runs.run_range``, one run row per
day, under the lock of ``oisst.daily``.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import logging
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Iterator, Sequence

import httpx
from sqlalchemy import select
from sqlalchemy.engine import Connection, Row

from . import dayfile, jobs, oisst, runs
from .tables import ocean_evidence, ocean_observation

logger = logging.getLogger(__name__)

#: The first day of the record that is loaded (D93).
FIRST_DAY = date(2020, 1, 1)
#: After each request to the provider, as the baseline's fetch pauses.
PAUSE_S = 0.3
#: The provider publishes a preliminary file within about a day and the final one about two weeks
#: later, so a day older than this with neither file is not merely late.
PRELIMINARY_LAG_DAYS = 21
#: A day younger than this is not asked for its final file: none has come sooner.
FINAL_AFTER_DAYS = 14
#: This many such days in a row mean the provider's address or service has changed, not that the
#: days do not exist; fewer may be a gap in the record.
UNPUBLISHED_LIMIT = 5
STUCK = "days-stuck.jsonl"


class ProviderSilent(RuntimeError):
    """Old days in a row have no file at the provider."""


def _client() -> httpx.Client:
    return httpx.Client(headers={"User-Agent": oisst.USER_AGENT}, timeout=120)


def _matching(day: date, root: Path, state: str) -> Iterator[oisst.RawFile]:
    """The files on disk of one product state that are as a manifest line describes them."""
    name = oisst.file_name(day, state)
    folder = root / "raw" / "oisst" / day.strftime("%Y%m")
    for line in oisst.manifest_lines(root, day, state):
        for path in oisst.places(folder, name, line["sha256"]):
            if not path.is_file() or path.stat().st_size != line["bytes"]:
                continue
            if hashlib.sha256(path.read_bytes()).hexdigest() != line["sha256"]:
                continue
            yield oisst.RawFile(
                path=path,
                file_name=name,
                source_url=line["url"],
                product_state=state,
                retrieved_at=datetime.fromisoformat(line["retrieved_at"]),
                size_bytes=line["bytes"],
                sha256=line["sha256"],
                dataset_version=oisst.VERSION,
            )


def held_raw(day: date, root: Path) -> oisst.RawFile | None:
    """The day's raw file on disk as its manifest line describes it, final before preliminary, or
    ``None`` when no file there matches a line."""
    return next(_matching(day, root, "final"), None) or next(
        _matching(day, root, "preliminary"), None
    )


def _append(path: Path, line: dict) -> None:
    with path.open("a+b") as out:
        text = json.dumps(line).encode() + b"\n"
        if out.tell():
            out.seek(-1, 2)
            if out.read(1) != b"\n":
                text = b"\n" + text
        out.write(text)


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
    _append(root / "raw" / "oisst" / oisst.DAYS_MANIFEST, line)


def _noted_stuck(root: Path) -> set[tuple[date, int]]:
    """The days noted as able to make no progress, each with the evidence its rows named."""
    path = root / STUCK
    found: set[tuple[date, int]] = set()
    if path.exists():
        for text in path.read_text(encoding="utf-8", errors="replace").splitlines():
            try:
                line = json.loads(text)
                found.add((date.fromisoformat(line["day"]), int(line["evidence_id"])))
            except (ValueError, TypeError, KeyError):
                continue
    return found


def _cells(path: Path, day: date) -> list[dict]:
    """The day's cells, of a file that the day file can be made from as well."""
    cells = oisst.day_cells(path, day)
    try:
        dayfile._read(path)
    except (OSError, RuntimeError, ValueError, KeyError, IndexError) as exc:
        raise oisst.Unfit(f"no day file can be made of it ({type(exc).__name__})") from exc
    return cells


def _fetched(
    day: date, state: str, root: Path, client: httpx.Client
) -> tuple[oisst.RawFile, list[dict]] | None:
    cells: list[dict] = []

    def check(path: Path) -> None:
        cells[:] = _cells(path, day)

    try:
        raw = oisst.fetch(day, state, root, client, check)
    finally:
        time.sleep(PAUSE_S)
    if raw is None:
        return None
    _record(root, day, raw)
    return raw, cells


def _raw(
    day: date, state: str, root: Path, client: httpx.Client
) -> tuple[oisst.RawFile, list[dict]] | None:
    """The file of that state and its cells: from disk, else from the provider once it is due."""
    for raw in _matching(day, root, state):
        try:
            return raw, _cells(raw.path, day)
        except oisst.Unfit as why:
            logger.warning("%s on disk is not used: %s", raw.path.name, why)
    age = datetime.now(timezone.utc).date() - day
    if state == "final" and age < timedelta(days=FINAL_AFTER_DAYS):
        return None
    return _fetched(day, state, root, client)


def _stored(conn: Connection, first: date, last: date) -> dict[date, Row]:
    """The evidence each held day's rows name."""
    ev, ob = ocean_evidence, ocean_observation
    stmt = (
        select(ob.c.obs_date, ev.c.id, ev.c.product_state, ev.c.variables)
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
    unfinished, oldest first. A day held without its error estimate is unfinished, unless it is
    noted as stuck."""
    stored, best = _stored(conn, first, last), _best(conn, first, last)
    stuck = _noted_stuck(root)
    days = (first + timedelta(days=n) for n in range((last - first).days + 1))
    return [
        day
        for day in days
        if (held := stored.get(day)) is None
        or held.product_state != "final"
        or (held.variables != oisst.VARIABLES and (day, held.id) not in stuck)
        or not _finished(root, day, best.get(day))
    ]


def _load(day: date, root: Path, client: httpx.Client, stuck: list[date]) -> int | None:
    """The records written, or ``None`` when the day is not held and the provider has no file."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        held = _stored(conn, day, day).get(day)
    final = held is not None and held.product_state == "final"
    complete = held is not None and (
        held.variables == oisst.VARIABLES or (day, held.id) in _noted_stuck(root)
    )
    wanting = held is not None and not complete
    if final and complete and (done := _finish(day, root)) is not None:
        return done
    found = _raw(day, "final", root, client)
    if found is None:
        if final or complete:
            done = _finish(day, root)
            if done is not None:
                if wanting:
                    stuck.append(day)
                return done
            if final:
                raise LookupError(f"no final file to write the day file of {day} from")
        found = _raw(day, "preliminary", root, client)
        if found is None:
            if held is None:
                return None
            if wanting:
                stuck.append(day)
            return 0
    written = oisst.store(day, *found)["cells"]
    if wanting and not written:
        # The rows stayed over the file on disk; the provider may have a later one.
        fresh = _fetched(day, "final", root, client)
        if fresh is None and not final:
            fresh = _fetched(day, "preliminary", root, client)
        if fresh is not None:
            written = oisst.store(day, *fresh)["cells"]
        if not written:
            logger.warning("day %s can make no progress and keeps its rows", day)
            stuck.append(day)
            if fresh is not None:
                _append(root / STUCK, {"day": day.isoformat(), "evidence_id": held.id})
    finished = _finish(day, root)
    if finished is None:
        raise LookupError(f"no raw file of {day} matches its evidence")
    return written or finished


def load_day(day: date, root: Path, client: httpx.Client | None = None) -> int:
    """Store one day, rows and then day file; returns the records written, 0 for a day already
    complete or not published."""
    if client is not None:
        return _load(day, root, client, []) or 0
    with _client() as own:
        return _load(day, root, own, []) or 0


def load_days(
    first: date,
    last: date,
    root: Path,
    client: httpx.Client | None = None,
    *,
    unpublished: list[date] | None = None,
    stuck: list[date] | None = None,
) -> runs.RangeRun:
    """``_load`` over ``days_to_load`` under ``runs.run_range``. Fills ``unpublished`` with the
    days the provider had no file for, and ``stuck`` with those of the range that can make no
    progress."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        todo = days_to_load(conn, root, first, last)
    missing = [] if unpublished is None else unpublished
    found_stuck: list[date] = []
    old_before = datetime.now(timezone.utc).date() - timedelta(days=PRELIMINARY_LAG_DAYS)
    http = client or _client()

    def work(day: date) -> int:
        count = _load(day, root, http, found_stuck)
        if count is not None:
            return count
        if day not in missing:
            missing.append(day)
        if day < old_before and all(
            day - timedelta(days=n) in missing for n in range(UNPUBLISHED_LIMIT)
        ):
            raise ProviderSilent(
                f"{UNPUBLISHED_LIMIT} days in a row up to {day}, all over "
                f"{PRELIMINARY_LAG_DAYS} days old, have no file: has the provider moved?"
            )
        return 0

    try:
        job = runs.Job(name=jobs.JOB_KIND, dataset_id=oisst.DATASET_ID, work=work)
        ran = runs.run_range(job, todo)
    finally:
        if client is None:
            http.close()
    if stuck is not None:
        with rw_engine().connect() as conn:
            stored = _stored(conn, first, last)
        noted = {
            day
            for day, evidence_id in _noted_stuck(root)
            if day in stored and stored[day].id == evidence_id
        }
        stuck[:] = sorted(noted | set(found_stuck))
    return ran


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
    unpublished: list[date] = []
    stuck: list[date] = []
    try:
        ran = load_days(
            args.first, args.last, oisst.data_dir(), unpublished=unpublished, stuck=stuck
        )
    except Exception as exc:
        ran = runs.RangeRun({}, error=runs._short(exc))
    extra: dict = {}
    if unpublished:
        extra = {
            "unpublished": len(unpublished),
            "first_unpublished": min(unpublished).isoformat(),
            "last_unpublished": max(unpublished).isoformat(),
        }
    if stuck:
        extra["stuck"] = [day.isoformat() for day in stuck]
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
                **extra,
            }
        )
    )
    if ran.held:
        log.error("%s is held by another process", jobs.JOB_KIND)
    elif ran.error:
        log.error("days-load: %s", ran.error)
    return 1 if ran.held or ran.error else 0
