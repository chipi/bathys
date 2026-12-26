"""Route 1 (today's figures) and route 2 (a series) of TA §contracts/route-table.

The series and the temperature figures are those of the global band (``series.py``). The share of
the ocean in a marine heatwave is read from the detected days.
"""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from typing import Any, Literal

from fastapi import APIRouter, HTTPException, Query, Request, Response
from pydantic import BaseModel, model_serializer
from sqlalchemy import and_, func, Select, select
from sqlalchemy.engine import Connection

from . import method_params, oisst, series
from .common import answer, as_evidence, Evidence, NO_STORE, read
from .events import cleared_evidence, JOB as DETECTION_JOB, newest_detected
from .state import state_for
from .tables import (
    ocean_dataset as dataset,
    ocean_detection_day as detection,
    ocean_evidence as evidence,
    ocean_region_value as value,
)

UNIT = "degC"
SHARE_KEY = "heatwave_area_share"
# RFC-002: the window without ``from``, and the longest one answered day by day.
DEFAULT_DAYS = 365
DAILY_DAYS = 366
# The figure's key, the series id, the variable and the period its values are measured against.
FIGURES = (
    ("sst", "sst_global", "sst", None),
    ("sst_anomaly", "sst_anomaly_global", "anom", series.CLIMATOLOGY),
)

router = APIRouter()


class Figure(BaseModel):
    key: Literal["sst", "sst_anomaly", "heatwave_area_share"]
    value: float | None
    unit: str
    baseline: str | None
    delta: float | None
    delta_basis: Literal["week"] | None
    err: float | None
    as_of: date | None
    state: Literal["current", "late", "unavailable"]
    dataset_id: str
    evidence_id: list[int]


class Today(BaseModel):
    baseline: str
    figures: list[Figure]
    events_open: int | None = None
    evidence: list[Evidence]

    @model_serializer(mode="wrap")
    def _without_empty_count(self, handler: Any) -> dict[str, Any]:
        values: dict[str, Any] = handler(self)
        if values.get("events_open") is None:
            values.pop("events_open", None)
        return values


class Point(BaseModel):
    day: date
    value: float
    err: float | None
    product_state: str | None
    evidence_id: int
    # How many days a month's value is the mean of; a day's point has no such field.
    days: int | None = None

    @model_serializer(mode="wrap")
    def _without_empty_days(self, handler: Any) -> dict[str, Any]:
        values: dict[str, Any] = handler(self)
        if values.get("days") is None:
            values.pop("days", None)
        return values


class Series(BaseModel):
    series_id: str
    variable: str
    unit: str
    climatology: str | None
    step: Literal["day", "month"]
    state: Literal["current", "late", "unavailable"]
    points: list[Point]
    evidence: list[Evidence]


def _today() -> date:
    return datetime.now(timezone.utc).date()


def _cleared(conn: Connection) -> bool:
    # A dataset with no row, or one not cleared, is never returned (rights-never-inferred).
    stmt = select(dataset.c.dataset_id).where(
        dataset.c.dataset_id == oisst.DATASET_ID, dataset.c.show == "yes"
    )
    return conn.execute(stmt).first() is not None


def _rows(step: str, variable: str) -> Select:
    return (
        select(
            value.c.day.label("value_day"),
            value.c.mean,
            value.c.err_mean,
            value.c.product_state.label("value_state"),
            value.c.days,
            evidence,
            dataset.c.credit_text,
            dataset.c.licence,
        )
        .select_from(value)
        .join(evidence, evidence.c.id == value.c.evidence_id)
        .join(dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes"))
        .where(
            value.c.region_id == series.REGION,
            value.c.step == step,
            value.c.variable == variable,
            value.c.baseline == "",
            value.c.mean.is_not(None),
        )
    )


def _newest(conn: Connection, variable: str) -> date | None:
    stmt = _rows("day", variable).subquery()
    return conn.execute(select(func.max(stmt.c.value_day))).scalar_one()


def _figure(
    conn: Connection, key: str, variable: str, climatology: str | None, used: dict[int, Evidence]
) -> Figure:
    newest = _newest(conn, variable)
    now = prior = None
    if newest is not None:
        held = _rows("day", variable).where(value.c.day.in_((newest, newest - timedelta(days=7))))
        found = {row["value_day"]: row for row in conn.execute(held).mappings()}
        now, prior = found[newest], found.get(newest - timedelta(days=7))
    for row in (now, prior):
        if row is not None:
            used[row["id"]] = as_evidence(row)
    return Figure(
        key=key,
        value=now["mean"] if now else None,
        unit=UNIT,
        baseline=climatology,
        delta=now["mean"] - prior["mean"] if prior else None,
        delta_basis="week" if prior else None,
        err=now["err_mean"] if now else None,
        as_of=newest,
        state=state_for(conn, series.JOB, newest, today=_today()),
        dataset_id=oisst.DATASET_ID,
        evidence_id=[row["id"] for row in (now, prior) if row is not None],
    )


def _share(
    conn: Connection, baseline: str, used: dict[int, Evidence]
) -> tuple[Figure, int | None] | None:
    """The share of the newest day that further days can no longer change, and the events open on
    it; ``None`` when the baseline has no detected day."""
    newest = newest_detected(conn, baseline)[1]
    if newest is None:
        return None
    rows = (
        cleared_evidence()
        .add_columns(
            detection.c.day.label("value_day"), detection.c.share_percent, detection.c.events_open
        )
        .join(detection, detection.c.evidence_id == evidence.c.id)
        .where(
            detection.c.method_version == method_params.CURRENT.method_version,
            detection.c.baseline == baseline,
            detection.c.day >= method_params.CURRENT.show_from,
        )
    )
    final = newest - timedelta(days=method_params.CURRENT.final_lag_days)
    latest = rows.where(detection.c.day <= final).order_by(detection.c.day.desc()).limit(1)
    now = conn.execute(latest).mappings().first()
    prior = None
    if now is not None:
        week = rows.where(detection.c.day == now["value_day"] - timedelta(days=7))
        prior = conn.execute(week).mappings().first()
    for row in (now, prior):
        if row is not None:
            used[row["id"]] = as_evidence(row)
    figure = Figure(
        key=SHARE_KEY,
        value=now["share_percent"] if now else None,
        unit="%",
        baseline=baseline,
        delta=now["share_percent"] - prior["share_percent"] if prior else None,
        delta_basis="week" if prior else None,
        err=None,
        as_of=now["value_day"] if now else None,
        # The day shown is days old by design, so lateness is that of the newest detected day.
        state=(state_for(conn, DETECTION_JOB, newest, today=_today()) if now else "unavailable"),
        dataset_id=oisst.DATASET_ID,
        evidence_id=[row["id"] for row in (now, prior) if row is not None],
    )
    return figure, now["events_open"] if now else None


@router.get("/today", response_model=Today)
def today(request: Request, baseline: Literal["1982-2011", "1991-2020"] = "1982-2011") -> Response:
    def query(conn: Connection) -> Today:
        used: dict[int, Evidence] = {}
        figures = (
            [_figure(conn, key, variable, clim, used) for key, _, variable, clim in FIGURES]
            if _cleared(conn)
            else []
        )
        share = _share(conn, baseline, used)
        events_open = None
        if share:
            figures.append(share[0])
            events_open = share[1]
        return Today(
            baseline=baseline,
            figures=figures,
            events_open=events_open,
            evidence=list(used.values()),
        )

    return answer(request, read(query))


def _back(day: date, days: int) -> date:
    return day - timedelta(days=days) if (day - date.min).days >= days else date.min


@router.get("/series/{series_id}", response_model=Series)
def one_series(
    request: Request,
    series_id: str,
    first: date | None = Query(None, alias="from"),
    last: date | None = Query(None, alias="to"),
) -> Response:
    known = {sid: (variable, clim) for _, sid, variable, clim in FIGURES}
    unknown = HTTPException(404, f"no series {series_id}", NO_STORE)
    if series_id not in known:
        raise unknown
    if first and last and last < first:
        raise HTTPException(422, "to is before from", NO_STORE)
    variable, climatology = known[series_id]

    def query(conn: Connection) -> Series | None:
        if not _cleared(conn):
            return None
        newest = _newest(conn, variable)
        end = last or newest or _today()
        start = first or _back(end, DEFAULT_DAYS - 1)
        step = "day" if (end - start).days < DAILY_DAYS else "month"
        # A month is in the window if any day of it is; its value is the whole month's.
        low = start if step == "day" else start.replace(day=1)
        stmt = _rows(step, variable).where(value.c.day.between(low, end)).order_by(value.c.day)
        points, used = [], {}
        for row in conn.execute(stmt).mappings():
            used[row["id"]] = as_evidence(row)
            points.append(
                Point(
                    day=row["value_day"],
                    value=row["mean"],
                    err=row["err_mean"],
                    product_state=row["value_state"],
                    evidence_id=row["id"],
                    days=row["days"] if step == "month" else None,
                )
            )
        if not points:
            state = "unavailable"
        elif low <= (newest if step == "day" else newest.replace(day=1)) <= end:
            state = state_for(conn, series.JOB, newest, today=_today())
        else:
            # Lateness belongs to the newest value (RFC-001 section 6).
            state = "current"
        return Series(
            series_id=series_id,
            variable=variable,
            unit=UNIT,
            climatology=climatology,
            step=step,
            state=state,
            points=points,
            evidence=list(used.values()),
        )

    body = read(query)
    if body is None:
        raise unknown
    return answer(request, body)
