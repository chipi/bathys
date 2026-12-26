"""Route 10 of TA §contracts/route-table: the Argo floats in a box, each where its latest profile
was taken.

Its ``zoom`` and ``cells[]`` are not served: the contract names no zoom below which floats are
grouped, and no cell size. ``max_depth_m`` is not served either: the profile index, the one file
read, carries no depth.
"""

from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Literal

from fastapi import APIRouter, HTTPException, Query, Request, Response
from pydantic import BaseModel
from sqlalchemy import and_, or_, select
from sqlalchemy.engine import Connection
from sqlalchemy.sql import ColumnElement

from . import argo
from .common import answer, as_evidence, Evidence, NO_STORE, read
from .state import state_for
from .tables import ocean_dataset as dataset, ocean_evidence as evidence, ocean_float as floats

# No route returns everything (D13). The fleet is about 4,000 floats (BA-03 §1.5) and nothing is
# grouped, so the cap holds all of it: about 110 bytes a float, under 700 kB at the most.
MAX_FLOATS = 6000

router = APIRouter()


class Float(BaseModel):
    platform_id: str
    profiled_at: datetime
    lon: float
    lat: float
    evidence_id: int


class Floats(BaseModel):
    state: Literal["current", "late", "unavailable"]
    floats: list[Float]
    truncated: bool
    evidence: list[Evidence]


def _today() -> date:
    return datetime.now(timezone.utc).date()


def _box(bbox: str) -> list[ColumnElement[bool]]:
    """``west,south,east,north``: west and south inclusive, east and north exclusive, west greater
    than east across the date line."""
    try:
        west, south, east, north = (float(part) for part in bbox.split(","))
    except ValueError:
        raise _malformed() from None
    # A comparison with NaN is false, so it fails here too.
    if not (-180 <= west <= 180 and -180 <= east <= 180 and -90 <= south < north <= 90):
        raise _malformed()
    if west == east:
        raise _malformed()
    return [
        floats.c.lat >= south,
        floats.c.lat < north,
        (and_ if west < east else or_)(floats.c.lon >= west, floats.c.lon < east),
    ]


def _malformed() -> HTTPException:
    return HTTPException(422, "bbox is west,south,east,north in degrees", NO_STORE)


def _floats(conn: Connection, box: list[ColumnElement[bool]]) -> Floats:
    # A dataset with no row, or one not cleared, is never returned (rights-never-inferred).
    cleared = (
        select(evidence, dataset.c.short_name, dataset.c.credit_text, dataset.c.licence)
        .join(dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes"))
        .where(evidence.c.id.in_(select(floats.c.evidence_id)))
    )
    records = {row["id"]: row for row in conn.execute(cleared).mappings()}
    ours = floats.c.evidence_id.in_(list(records))
    newest = conn.execute(
        select(floats.c.profiled_at).where(ours).order_by(floats.c.profiled_at.desc()).limit(1)
    ).scalar_one_or_none()
    if newest is None:
        return Floats(state="unavailable", floats=[], truncated=False, evidence=[])
    # The newest first, so a cut drops the longest unheard.
    rows = (
        conn.execute(
            select(floats)
            .where(ours, *box)
            .order_by(floats.c.profiled_at.desc(), floats.c.platform_id)
            .limit(MAX_FLOATS + 1)
        )
        .mappings()
        .all()
    )
    shown = [
        Float(**{**row, "profiled_at": row["profiled_at"].astimezone(timezone.utc)})
        for row in rows[:MAX_FLOATS]
    ]
    return Floats(
        # The layer's age is the newest profile's, wherever the box is.
        state=state_for(conn, argo.JOB, newest.astimezone(timezone.utc).date(), today=_today()),
        floats=shown,
        truncated=len(rows) > MAX_FLOATS,
        evidence=[as_evidence(records[i]) for i in sorted({f.evidence_id for f in shown})],
    )


@router.get("/layers/floats", response_model=Floats)
def layer_floats(request: Request, bbox: str | None = Query(None)) -> Response:
    box = [] if bbox is None else _box(bbox)
    return answer(request, read(lambda conn: _floats(conn, box)))
