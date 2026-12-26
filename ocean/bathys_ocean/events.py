"""Route 5 (one event) of TA §contracts/route-table, and what routes 4 and 8 share with it."""

from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Literal

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel
from sqlalchemy import and_, Select, select
from sqlalchemy.engine import Connection

from . import method_params
from .common import answer, as_evidence, Evidence, NO_STORE, read
from .state import state_for
from .tables import (
    ocean_climatology as climatology,
    ocean_curated_relation as relation,
    ocean_dataset as dataset,
    ocean_detection_day as detection,
    ocean_event as event,
    ocean_event_day as event_day,
    ocean_event_place as event_place,
    ocean_evidence as evidence,
)

JOB = "heatwave.detect"
State = Literal["current", "late", "unavailable"]

router = APIRouter()


class Day(BaseModel):
    day: date
    anomaly: float
    threshold: float
    err: float | None
    in_event: bool
    evidence_id: int


class Verification(BaseModel):
    at: date
    status: str
    source: str | None


class Correction(BaseModel):
    at: date
    field: str
    old: str
    new: str
    reason: str


class Event(BaseModel):
    id: str
    baseline: str | None
    kind: str
    region_id: str | None
    region_name: str | None
    place_id: str | None
    lon: float | None
    lat: float | None
    since: date
    until: date | None
    as_of: date | None
    day_count: int | None
    severity_level: int | None
    status: str
    evidence_id: int
    climatology_evidence_id: int | None
    state: State
    counterpart_id: str | None
    peak_anomaly: float | None
    peak_day: date | None
    area_km2: float | None
    method_version: str
    merged_into: str | None
    split_from: str | None
    days: list[Day]
    verification: list[Verification]
    corrections: list[Correction]
    evidence: list[Evidence]


def _today() -> date:
    return datetime.now(timezone.utc).date()


def cleared_evidence() -> Select:
    """Evidence with its credit. A dataset with no row, or one not cleared, is never returned
    (rights-never-inferred)."""
    return select(evidence, dataset.c.short_name, dataset.c.credit_text, dataset.c.licence).join(
        dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes")
    )


def newest_detected(conn: Connection, baseline: str) -> tuple[bool, date | None]:
    """Whether the baseline has a detected day at all, and the newest one that may be shown."""
    held = and_(
        detection.c.method_version == method_params.CURRENT.method_version,
        detection.c.baseline == baseline,
    )
    if conn.execute(select(detection.c.day).where(held).limit(1)).first() is None:
        return False, None
    newest = (
        select(detection.c.day)
        .join(evidence, evidence.c.id == detection.c.evidence_id)
        .join(dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes"))
        .where(held)
        .order_by(detection.c.day.desc())
        .limit(1)
    )
    return True, conn.execute(newest).scalar()


def detected_state(conn: Connection, baseline: str) -> State:
    detected, newest = newest_detected(conn, baseline)
    if not detected:
        return "current"
    return state_for(conn, JOB, newest, today=_today())


def place_of(conn: Connection, event_id: str, region_id: str | None) -> str | None:
    """A place the detection found the event at, else one related to the event's region."""
    found = conn.execute(
        select(event_place.c.place_id)
        .where(event_place.c.event_id == event_id)
        .order_by(event_place.c.place_id)
        .limit(1)
    ).scalar()
    if found is not None:
        return found
    return conn.execute(
        select(relation.c.from_id)
        .where(
            relation.c.from_kind == "place",
            relation.c.to_kind == "region",
            relation.c.to_id == region_id,
        )
        .order_by(relation.c.from_id)
        .limit(1)
    ).scalar()


def _days(conn: Connection, event_id: str, used: dict[int, Evidence]) -> list[Day]:
    stmt = (
        cleared_evidence()
        .add_columns(
            event_day.c.day,
            event_day.c.anomaly,
            event_day.c.threshold,
            event_day.c.err_mean,
            event_day.c.in_event,
        )
        .join(event_day, event_day.c.evidence_id == evidence.c.id)
        .where(
            event_day.c.event_id == event_id,
            event_day.c.day >= method_params.CURRENT.show_from,
        )
        .order_by(event_day.c.day)
    )
    days = []
    for row in conn.execute(stmt).mappings():
        used.setdefault(row["id"], as_evidence(row))
        days.append(
            Day(
                day=row["day"],
                anomaly=row["anomaly"],
                threshold=row["threshold"],
                err=row["err_mean"],
                in_event=row["in_event"],
                evidence_id=row["id"],
            )
        )
    return days


def _day_count(since: date, until: date | None, days: list[Day]) -> int | None:
    """The true days of a closed event; of an open one, those to its last day in the event."""
    last = until or max((day.day for day in days if day.in_event), default=None)
    return None if last is None else (last - since).days + 1


def _thresholds(
    conn: Connection, baseline: str, method_version: str, used: dict[int, Evidence]
) -> int | None:
    current = (
        select(climatology.c.evidence_id)
        .where(climatology.c.baseline == baseline, climatology.c.method_version == method_version)
        .limit(1)
    )
    row = (
        conn.execute(cleared_evidence().where(evidence.c.id == current.scalar_subquery()))
        .mappings()
        .first()
    )
    if row is None:
        return None
    used.setdefault(row["id"], as_evidence(row))
    return row["id"]


def _find(conn: Connection, event_id: str) -> Event | None:
    row = conn.execute(select(event).where(event.c.event_id == event_id)).mappings().first()
    if row is None:
        return None
    # Read apart from the event: both tables have a "kind".
    own = (
        conn.execute(cleared_evidence().where(evidence.c.id == row["evidence_id"]))
        .mappings()
        .first()
    )
    if own is None:
        return None
    used = {own["id"]: as_evidence(own)}
    days = _days(conn, event_id, used)
    thresholds = _thresholds(conn, row["baseline"], row["method_version"], used)
    since, until = row["started_on"], row["ended_on"]
    return Event(
        id=row["event_id"],
        baseline=row["baseline"] or None,
        kind=row["kind"],
        region_id=row["region_id"],
        # No region is loaded that has a name.
        region_name=None,
        place_id=place_of(conn, event_id, row["region_id"]),
        lon=row["lon"],
        lat=row["lat"],
        since=since,
        until=until,
        as_of=days[-1].day if days else None,
        day_count=_day_count(since, until, days),
        severity_level=row["severity_level"],
        status=row["status"],
        evidence_id=row["evidence_id"],
        climatology_evidence_id=thresholds,
        state=detected_state(conn, row["baseline"]),
        counterpart_id=row["counterpart_id"],
        peak_anomaly=row["peak_anomaly"],
        peak_day=row["peak_on"],
        area_km2=row["area_km2"],
        method_version=row["method_version"],
        merged_into=row["merged_into"],
        split_from=row["split_from"],
        days=days,
        # Nothing records a verification or a correction, and no table holds one.
        verification=[],
        corrections=[],
        evidence=list(used.values()),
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
