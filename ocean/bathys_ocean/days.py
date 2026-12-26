"""Routes 26 (the days held) and 27 (one day's evidence) of TA §contracts/route-table.

A day is held when its ``current.json`` names a revision that is on disk and the evidence of that
day, of a dataset that may be shown.
"""

from __future__ import annotations

import re
from collections.abc import Iterable
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Literal, NamedTuple

from fastapi import APIRouter, HTTPException, Query, Request, Response
from pydantic import BaseModel
from sqlalchemy import and_, select
from sqlalchemy.engine import Connection, RowMapping

from . import dayfile, jobs
from .common import answer, as_evidence, Evidence, NO_STORE, read
from .state import state_for
from .tables import ocean_dataset as dataset, ocean_evidence as evidence

# The longest window of the index, and the one it answers without ``from`` and ``to``.
WINDOW = 366
# The newest day held is almost always among the last few folders.
FIRST_PROBE = 8
_REV = re.compile(r"[0-9a-f]{16}")
# ``days-load`` records its runs under the fetch's job, ``day-file`` under its own.
_WRITERS = (jobs.JOB_KIND, dayfile.JOB)

router = APIRouter()


class Pointer(NamedTuple):
    rev: str
    evidence_id: int


class Days(BaseModel):
    state: Literal["current", "late", "unavailable"]
    first_day: date | None
    last_day: date | None
    missing: list[date]


class Day(BaseModel):
    day: date
    rev: str
    evidence_id: int
    product_state: str | None
    state: Literal["current", "late"]
    evidence: list[Evidence]


def _today() -> date:
    return datetime.now(timezone.utc).date()


def _unreadable(exc: OSError) -> HTTPException:
    return HTTPException(503, "the day files cannot be read", NO_STORE)


def _folders(root: Path) -> list[date]:
    """The days that have a folder of day files, oldest first."""
    found = []
    try:
        for folder in (root / "day").iterdir():
            try:
                day = date.fromisoformat(folder.name)
            except ValueError:
                continue
            if folder.name == day.isoformat():
                found.append(day)
    except FileNotFoundError:
        return []
    except OSError as exc:
        raise _unreadable(exc) from exc
    return sorted(found)


def _pointer(root: Path, day: date) -> Pointer | None:
    """The one read of the day's ``current.json``: ``None`` when it is absent or malformed, and a
    503 when it is there and cannot be read."""
    try:
        held = dayfile.current(root, day)
        if held is None:
            return None
        rev, evidence_id = held["rev"], held["evidence_id"]
        if not (isinstance(rev, str) and _REV.fullmatch(rev) and type(evidence_id) is int):
            return None
        if not (dayfile.day_dir(root, day) / f"{rev}.bin.gz").is_file():
            return None
    except (FileNotFoundError, NotADirectoryError, ValueError, KeyError, TypeError):
        return None
    except OSError as exc:
        raise _unreadable(exc) from exc
    return Pointer(rev, evidence_id)


def _records(conn: Connection, pointers: dict[date, Pointer]) -> dict[date, RowMapping]:
    """The evidence each pointer names, where it is that day's and its dataset may be shown."""
    if not pointers:
        return {}
    # A dataset with no row, or one not cleared, is never returned (rights-never-inferred).
    stmt = (
        select(evidence, dataset.c.short_name, dataset.c.credit_text, dataset.c.licence)
        .join(dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes"))
        .where(evidence.c.id.in_([p.evidence_id for p in pointers.values()]))
    )
    rows = {row["id"]: row for row in conn.execute(stmt).mappings()}
    return {
        day: row
        for day, p in pointers.items()
        if (row := rows.get(p.evidence_id)) is not None and row["obs_date"] == day
    }


def _held(conn: Connection, root: Path, days: Iterable[date]) -> list[date]:
    pointers = {day: p for day in days if (p := _pointer(root, day)) is not None}
    return sorted(_records(conn, pointers))


def _newest(conn: Connection, root: Path, days: list[date]) -> date | None:
    """The newest day held of ``days``, which are sorted: read from the end, the last few first
    and then a window at a time."""
    end, size = len(days), FIRST_PROBE
    while end > 0:
        start = max(end - size, 0)
        if found := _held(conn, root, days[start:end]):
            return found[-1]
        end, size = start, WINDOW
    return None


def _shift(day: date, by: int) -> date:
    ordinal = min(max(day.toordinal() + by, date.min.toordinal()), date.max.toordinal())
    return date.fromordinal(ordinal)


@router.get("/days", response_model=Days)
def held_days(
    request: Request,
    first: date | None = Query(None, alias="from"),
    last: date | None = Query(None, alias="to"),
) -> Response:
    if first and last and not 0 <= (last - first).days < WINDOW:
        raise HTTPException(422, f"from and to are a window of 1 to {WINDOW} days", NO_STORE)
    root = dayfile.maps_dir()

    def query(conn: Connection) -> Days:
        folders = _folders(root)
        newest = _newest(conn, root, folders)
        found: list[date] = []
        if newest is not None:
            end = last or (_shift(first, WINDOW - 1) if first else newest)
            start = first or _shift(end, 1 - WINDOW)
            found = _held(conn, root, [day for day in folders if start <= day <= end])
        if not found:
            return Days(state="unavailable", first_day=None, last_day=None, missing=[])
        between = (found[0] + timedelta(days=n) for n in range((found[-1] - found[0]).days))
        have = set(found)
        return Days(
            # Lateness belongs to the newest day (RFC-001 section 6).
            state=(
                state_for(conn, _WRITERS, newest, today=_today())
                if found[-1] == newest
                else "current"
            ),
            first_day=found[0],
            last_day=found[-1],
            missing=[day for day in between if day not in have],
        )

    return answer(request, read(query))


@router.get("/days/{day}", response_model=Day)
def one_day(request: Request, day: date) -> Response:
    """The revision to ask route 25 for and the evidence of its values, both as ``current.json``
    names them: never the day's best evidence in the database, which can be ahead of the file."""
    root = dayfile.maps_dir()
    pointer = _pointer(root, day)

    def query(conn: Connection) -> Day | None:
        if pointer is None or (row := _records(conn, {day: pointer}).get(day)) is None:
            return None
        newer = [other for other in _folders(root) if other > day]
        return Day(
            day=day,
            rev=pointer.rev,
            evidence_id=pointer.evidence_id,
            product_state=row["product_state"],
            state=(
                state_for(conn, _WRITERS, day, today=_today())
                if _newest(conn, root, newer) is None
                else "current"
            ),
            evidence=[as_evidence(row)],
        )

    body = read(query)
    if body is None:
        raise HTTPException(404, f"no day {day} is held", NO_STORE)
    return answer(request, body)
