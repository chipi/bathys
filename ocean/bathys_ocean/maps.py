"""Routes 3, 18, 19 and 20 of TA §contracts/route-table, the daily maps, and the day file (D95).

The files are opened for reading only; ``tiles.py`` and ``dayfile.py`` write them.
"""

from __future__ import annotations

import hashlib
import re
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Literal

import numpy as np
from fastapi import APIRouter, HTTPException, Query, Request, Response
from pydantic import BaseModel
from sqlalchemy import and_, func, select
from sqlalchemy.engine import Connection, RowMapping

from . import dayfile, tiles
from .tables import (
    ocean_dataset as dataset,
    ocean_evidence as evidence,
    ocean_map_day as map_day,
)
from .timeline import answer, as_evidence, DAILY, Evidence, NO_STORE, read

# RFC-002 §6: a day that can no longer change, and a picture under its revision.
FINAL_DAY = "public, max-age=86400, s-maxage=604800"
PICTURE = "public, max-age=31536000, immutable"
CAN_STILL_CHANGE = timedelta(days=30)
# Route 20's window (RFC-002 §4).
MAX_WINDOW = 366
_REV = re.compile(r"[0-9a-f]{16}")

Variable = Literal["sst", "anom"]
State = Literal["current", "late", "unavailable"]

router = APIRouter()


class Step(BaseModel):
    value: float
    colour: str


class Frame(BaseModel):
    variable: str
    day: date
    rev: str
    unit: str
    climatology: str | None
    product_state: str | None
    state: State
    max_zoom: int
    scale: list[Step]
    # Not in TA route 3: the address of route 18 with this frame's revision filled in.
    tile_url_template: str
    evidence_id: int
    evidence: list[Evidence]


class Value(BaseModel):
    value: float | None
    err: float | None
    state: State
    unit: str
    cell_lat: float
    cell_lon: float
    product_state: str | None
    evidence_id: int
    evidence: list[Evidence]


class Days(BaseModel):
    state: State
    first_day: date | None
    last_day: date | None
    missing: list[date]


def _missing_day(variable: str, day: date) -> HTTPException:
    return HTTPException(404, f"no {variable} map for {day}", NO_STORE)


def _shift(day: date, days: int) -> date:
    # A caller may name a day at either end of the calendar.
    ordinal = day.toordinal() + days
    return date.fromordinal(min(max(ordinal, 1), date.max.toordinal()))


def _cleared(columns: tuple):  # type: ignore[no-untyped-def]
    # A dataset with no row, or one not cleared, is never returned (rights-never-inferred).
    return (
        select(*columns)
        .select_from(map_day)
        .join(evidence, evidence.c.id == map_day.c.evidence_id)
        .join(dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes"))
    )


def _day(conn: Connection, variable: str, day: date) -> tuple[RowMapping, Evidence] | None:
    where = (map_day.c.variable == variable, map_day.c.day == day)
    row = conn.execute(_cleared((map_day,)).where(*where)).mappings().first()
    if row is None:
        return None
    # Read apart from the day: both tables have a "product_state" and a "climatology".
    found = (
        conn.execute(_cleared((evidence, dataset.c.credit_text, dataset.c.licence)).where(*where))
        .mappings()
        .one()
    )
    return row, as_evidence(found)


def _cache(day: date, product_state: str | None) -> str:
    today = datetime.now(timezone.utc).date()
    settled = product_state == "final" and today - day >= CAN_STILL_CHANGE
    return FINAL_DAY if settled else DAILY


@router.get("/maps/{variable}/{day}", response_model=Frame)
def frame(request: Request, variable: Variable, day: date) -> Response:
    found = read(lambda conn: _day(conn, variable, day))
    if found is None:
        raise _missing_day(variable, day)
    row, record = found
    prefix = request.url.path.rsplit("/", 1)[0]
    body = Frame(
        variable=variable,
        day=day,
        rev=row["rev"],
        unit=row["unit"],
        climatology=row["climatology"],
        product_state=row["product_state"],
        # A past day's frame is never late (RFC-001 §6).
        state="current",
        max_zoom=row["max_zoom"],
        scale=[Step(**step) for step in tiles.scale()],
        tile_url_template=f"{prefix}/{day.isoformat()}/{row['rev']}/{{z}}/{{x}}/{{y}}.png",
        evidence_id=record.id,
        evidence=[record],
    )
    return answer(request, body, _cache(day, row["product_state"]))


def _cell(path: Path, row: int, col: int) -> float | None:
    with path.open("rb") as grid:
        grid.seek((row * tiles.COLS + col) * 2)
        stored = int(np.frombuffer(grid.read(2), dtype="<i2")[0])
    return None if stored == tiles.MISSING else stored / 100


@router.get("/maps/{variable}/{day}/value", response_model=Value)
def value(
    request: Request,
    variable: Variable,
    day: date,
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
) -> Response:
    found = read(lambda conn: _day(conn, variable, day))
    if found is None:
        raise _missing_day(variable, day)
    row, record = found
    south = min(int((lat + 90) / 0.25), tiles.ROWS - 1)
    east = int((lon % 360) / 0.25) % tiles.COLS
    folder = tiles.maps_dir() / variable / day.isoformat() / row["rev"]
    try:
        held = _cell(folder / "value.i16", south, east)
        err = _cell(folder / "err.i16", south, east)
    except OSError as exc:
        raise HTTPException(503, "the value grid cannot be read", NO_STORE) from exc
    cell_lon = east * 0.25 + 0.125
    body = Value(
        value=held,
        err=err,
        state="current",
        unit=row["unit"],
        cell_lat=south * 0.25 - 89.875,
        cell_lon=cell_lon - 360 if cell_lon >= 180 else cell_lon,
        product_state=row["product_state"],
        evidence_id=record.id,
        evidence=[record],
    )
    return answer(request, body, _cache(day, row["product_state"]))


@router.get(
    "/maps/{variable}/{day}/{rev}/{z}/{x}/{y}.png",
    response_class=Response,
    responses={200: {"content": {"image/png": {}}}, 404: {"description": "No such tile"}},
)
def tile(
    request: Request, variable: Variable, day: date, rev: str, z: int, x: int, y: int
) -> Response:
    gone = HTTPException(404, "no such tile", NO_STORE)
    # The levels the revision holds are on disk; an older revision stays served beside the day's
    # newest.
    if not _REV.fullmatch(rev) or min(z, x, y) < 0 or z > tiles.MAX_ZOOM:
        raise gone
    if x >= 2 ** (z + 1) or y >= 2**z:
        raise gone
    stmt = _cleared((map_day.c.day,)).where(map_day.c.variable == variable, map_day.c.day == day)
    if read(lambda conn: conn.execute(stmt).first()) is None:
        raise gone
    path = tiles.maps_dir() / variable / day.isoformat() / rev / str(z) / str(x) / f"{y}.png"
    try:
        content = path.read_bytes()
    except OSError as exc:
        raise gone from exc
    etag = f'"{hashlib.sha256(content).hexdigest()[:32]}"'
    headers = {"Cache-Control": PICTURE, "ETag": etag}
    if etag in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=headers)
    return Response(content, media_type="image/png", headers=headers)


@router.get(
    "/day-files/{day}",
    response_class=Response,
    responses={
        200: {"content": {"application/octet-stream": {}}},
        404: {"description": "No such day or revision"},
    },
)
def day_file(request: Request, day: date, rev: str | None = None) -> Response:
    """Without ``rev``, the day's newest file, to be revalidated; with it, that file for good."""
    gone = HTTPException(404, f"no day file for {day}", NO_STORE)
    if rev is not None and not _REV.fullmatch(rev):
        raise gone
    root = tiles.maps_dir()
    try:
        held = dayfile.current(root, day)
        if held is None:
            raise gone
        stmt = (
            select(evidence.c.id)
            .join(dataset, dataset.c.dataset_id == evidence.c.dataset_id)
            .where(
                evidence.c.id == held["evidence_id"],
                evidence.c.obs_date == day,
                dataset.c.show == "yes",
            )
        )
        if read(lambda conn: conn.execute(stmt).first()) is None:
            raise gone
        content = (dayfile.day_dir(root, day) / f"{rev or held['rev']}.bin.gz").read_bytes()
    except FileNotFoundError as exc:
        raise gone from exc
    except OSError as exc:
        raise HTTPException(503, "the day file cannot be read", NO_STORE) from exc
    etag = f'"{rev or held['rev']}"'
    headers = {"Cache-Control": PICTURE if rev else DAILY, "ETag": etag}
    if etag in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=headers)
    headers["Content-Encoding"] = "gzip"
    return Response(content, media_type="application/octet-stream", headers=headers)


@router.get("/maps/{variable}", response_model=Days)
def days(
    request: Request,
    variable: Variable,
    start: date | None = Query(None, alias="from"),
    end: date | None = Query(None, alias="to"),
) -> Response:
    if start and end and not timedelta(0) <= end - start < timedelta(days=MAX_WINDOW):
        raise HTTPException(422, f"a window is 1 to {MAX_WINDOW} days", NO_STORE)
    held = map_day.c.variable == variable

    def query(conn: Connection) -> Days:
        first, last = conn.execute(
            _cleared((func.min(map_day.c.day), func.max(map_day.c.day))).where(held)
        ).one()
        if first is None:
            return Days(state="unavailable", first_day=None, last_day=None, missing=[])
        span = MAX_WINDOW - 1
        if end:
            upper = min(end, last)
        else:
            upper = min(_shift(start, span), last) if start else last
        lower = max(start or _shift(end or last, -span), first)
        stored = set(
            conn.execute(
                _cleared((map_day.c.day,)).where(held, map_day.c.day.between(lower, upper))
            ).scalars()
        )
        wanted = (_shift(lower, n) for n in range((upper - lower).days + 1))
        return Days(
            state="current",
            first_day=first,
            last_day=last,
            missing=[d for d in wanted if d not in stored],
        )

    return answer(request, read(query), DAILY)
