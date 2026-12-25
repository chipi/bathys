"""Route 5 (one event) of TA §contracts/route-table."""

from __future__ import annotations

from datetime import date
from typing import Literal

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel
from sqlalchemy import and_, select
from sqlalchemy.engine import Connection

from .tables import (
    ocean_curated_relation as relation,
    ocean_dataset as dataset,
    ocean_event as event,
    ocean_evidence as evidence,
)
from .timeline import answer, as_evidence, Evidence, NO_STORE, read

router = APIRouter()


# TA also lists region_name, as_of, climatology_evidence_id, days, verification and corrections:
# they
# come from tables that do not exist yet.
class Event(BaseModel):
    id: str
    baseline: str | None
    kind: str
    region_id: str | None
    place_id: str | None
    lon: float | None
    lat: float | None
    since: date
    until: date | None
    day_count: int | None
    severity_level: int | None
    status: str
    evidence_id: int
    state: Literal["current", "late", "unavailable"]
    counterpart_id: str | None
    peak_anomaly: float | None
    peak_day: date | None
    area_km2: float | None
    method_version: str
    merged_into: str | None
    split_from: str | None
    evidence: list[Evidence]


def _find(conn: Connection, event_id: str) -> Event | None:
    row = conn.execute(select(event).where(event.c.event_id == event_id)).mappings().first()
    if row is None:
        return None
    # Read apart from the event: both tables have a "kind".
    stmt = (
        select(evidence, dataset.c.credit_text, dataset.c.licence)
        .join(dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes"))
        .where(evidence.c.id == row["evidence_id"])
    )
    cleared = conn.execute(stmt).mappings().first()
    if cleared is None:
        return None
    place = (
        select(relation.c.from_id)
        .where(
            relation.c.from_kind == "place",
            relation.c.to_kind == "region",
            relation.c.to_id == row["region_id"],
        )
        .order_by(relation.c.from_id)
        .limit(1)
    )
    since, until = row["started_on"], row["ended_on"]
    return Event(
        id=row["event_id"],
        baseline=row["baseline"] or None,
        kind=row["kind"],
        region_id=row["region_id"],
        place_id=conn.execute(place).scalar(),
        lon=row["lon"],
        lat=row["lat"],
        since=since,
        until=until,
        day_count=None if until is None else (until - since).days + 1,
        severity_level=row["severity_level"],
        status=row["status"],
        evidence_id=row["evidence_id"],
        # "late" needs the run record of RFC-001, which does not exist yet.
        state="current",
        counterpart_id=row["counterpart_id"],
        peak_anomaly=row["peak_anomaly"],
        peak_day=row["peak_on"],
        area_km2=row["area_km2"],
        method_version=row["method_version"],
        merged_into=row["merged_into"],
        split_from=row["split_from"],
        evidence=[as_evidence(cleared)],
    )


@router.get("/events/{event_id}", response_model=Event)
def one_event(
    request: Request,
    event_id: str,
    # An event's id carries its baseline, so the parameter is checked and chooses nothing.
    baseline: Literal["1982-2011", "1991-2020"] = "1982-2011",
) -> Response:
    body = read(lambda conn: _find(conn, event_id))
    if body is None:
        raise HTTPException(404, f"no event {event_id}", NO_STORE)
    return answer(request, body)
