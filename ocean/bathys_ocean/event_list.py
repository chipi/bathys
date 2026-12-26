"""Route 4 (the event list) of TA §contracts/route-table."""

from __future__ import annotations

from datetime import date, timedelta
from typing import Any, Literal

from fastapi import APIRouter, Query, Request, Response
from pydantic import BaseModel, model_serializer
from sqlalchemy import and_, func, or_, select
from sqlalchemy.engine import Connection

from . import method_params
from .common import answer, as_evidence, Evidence, read
from .events import detected_state, newest_detected, place_of, State
from .tables import (
    ocean_dataset as dataset,
    ocean_event as event,
    ocean_event_day as event_day,
    ocean_evidence as evidence,
)

# No route returns everything (D13): the largest areas are kept.
MAX_EVENTS = 200

router = APIRouter()


class Listed(BaseModel):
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
    day_count: int | None
    severity_level: int | None
    # The largest the area has been.
    area_km2: float | None
    status: str
    evidence_id: int


class Events(BaseModel):
    baseline: str
    state: State
    count: int
    truncated: bool
    # The day the open events were alive on; not sent where the list is not of open events.
    open_on: date | None = None
    events: list[Listed]
    evidence: list[Evidence]

    @model_serializer(mode="wrap")
    def _without_empty_day(self, handler: Any) -> dict[str, Any]:
        values: dict[str, Any] = handler(self)
        if values.get("open_on") is None:
            values.pop("open_on", None)
        return values


def _last_days(conn: Connection, event_ids: list[str]) -> dict[str, date]:
    """Each event's last day row on which it was in the event."""
    stmt = (
        select(event_day.c.event_id, func.max(event_day.c.day))
        .where(event_day.c.event_id.in_(event_ids), event_day.c.in_event)
        .group_by(event_day.c.event_id)
    )
    return dict(conn.execute(stmt).all())


def _list(
    conn: Connection, baseline: str, status: str, kind: str | None, day: date | None
) -> Events:
    cleared = and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes")
    of_baseline = event.c.baseline.in_((baseline, ""))
    wanted = [of_baseline, event.c.status != "retracted"]
    newest = newest_detected(conn, baseline)[1]
    open_on = None
    if status == "open":
        # A heatwave is open when it is alive on the shown day, a week before the newest one
        # detected: the day of route 1's share and count. Nothing else is detected, so any other
        # kind, and a list with no detected day, is open while it has no end.
        no_end = event.c.ended_on.is_(None)
        if newest is None:
            wanted.append(no_end)
        else:
            open_on = day or newest - timedelta(days=method_params.CURRENT.final_lag_days)
            alive = and_(
                event.c.started_on <= open_on,
                or_(no_end, event.c.ended_on >= open_on),
            )
            heatwave = event.c.kind == "marine_heatwave"
            wanted.append(or_(and_(heatwave, alive), and_(~heatwave, no_end)))
    if kind is not None:
        wanted.append(event.c.kind == kind)
    if day is not None:
        wanted.append(event.c.started_on <= day)
        wanted.append(or_(event.c.ended_on.is_(None), event.c.ended_on >= day))
    stmt = (
        select(
            event.c.event_id,
            event.c.baseline.label("event_baseline"),
            event.c.kind.label("event_kind"),
            event.c.region_id,
            event.c.lon,
            event.c.lat,
            event.c.started_on,
            event.c.ended_on,
            event.c.severity_level,
            event.c.area_km2,
            event.c.status,
            evidence,
            dataset.c.short_name,
            dataset.c.credit_text,
            dataset.c.licence,
            func.count().over().label("matching"),
        )
        .join(evidence, evidence.c.id == event.c.evidence_id)
        .join(dataset, cleared)
        .where(*wanted)
        .order_by(event.c.area_km2.desc().nulls_last(), event.c.event_id)
        .limit(MAX_EVENTS)
    )
    rows = conn.execute(stmt).mappings().all()
    last_days = _last_days(conn, [row["event_id"] for row in rows]) if newest else {}
    listed, used = [], {}
    for row in rows:
        since, until = row["started_on"], row["ended_on"]
        # An open event is counted to its own last day row: it may not reach the newest day.
        heatwave = row["event_kind"] == "marine_heatwave"
        last = until or (last_days.get(row["event_id"]) if heatwave else None)
        used[row["id"]] = as_evidence(row)
        listed.append(
            Listed(
                id=row["event_id"],
                baseline=row["event_baseline"] or None,
                kind=row["event_kind"],
                region_id=row["region_id"],
                # No region is loaded that has a name.
                region_name=None,
                place_id=place_of(conn, row["event_id"], row["region_id"]),
                lon=row["lon"],
                lat=row["lat"],
                since=since,
                until=until,
                day_count=None if last is None else (last - since).days + 1,
                severity_level=row["severity_level"],
                area_km2=row["area_km2"],
                status=row["status"],
                evidence_id=row["id"],
            )
        )
    count = rows[0]["matching"] if rows else 0
    # An empty list means no event only where there is something that may be shown.
    held = select(event.c.event_id).where(of_baseline)
    shown = held.join(evidence, evidence.c.id == event.c.evidence_id).join(dataset, cleared)
    hidden = conn.execute(held.limit(1)).first() and not conn.execute(shown.limit(1)).first()
    return Events(
        baseline=baseline,
        state="unavailable" if hidden else detected_state(conn, baseline),
        count=count,
        truncated=count > len(listed),
        open_on=open_on,
        events=listed,
        evidence=list(used.values()),
    )


@router.get(
    "/events",
    response_model=Events,
    description=(
        "Events under a baseline, the largest peak area first. With status=open (the default) a "
        "marine heatwave is listed when it is alive on the shown day, a week before the newest "
        "detected day, or on the day asked for; open_on names that day."
    ),
)
def event_list(
    request: Request,
    status: Literal["open", "all"] = "open",
    kind: Literal["marine_heatwave", "bleaching_alert", "tropical_cyclone"] | None = None,
    day: date | None = Query(None),
    baseline: Literal["1982-2011", "1991-2020"] = "1982-2011",
) -> Response:
    return answer(request, read(lambda conn: _list(conn, baseline, status, kind, day)))
