"""Route 1 (today's figures) and route 2 (a series) of TA §contracts/route-table.

The temperature series and the global figures are those of the global band (``series.py``). Route 1
also gives a figure for each coastal region of ``regions.py``, worked out here from the newest day
file and the one seven days before, as route 7 reads a place; none is stored. It gives the count of
Argo floats that sent a profile in the last 30 days, stored when the index is read. The share of the
ocean in a marine heatwave, a figure and a series, is read from the detected days: it ends on the
shown day, a week before the newest one. A mean of it, of a month or a year, carries the evidence
of the last day it is the mean of.
"""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

from fastapi import APIRouter, HTTPException, Query, Request, Response
from pydantic import BaseModel, model_serializer
from sqlalchemy import and_, func, Select, select
from sqlalchemy.engine import Connection

from . import argo, dayfile, days, method_params, oisst, regions, series
from .common import answer, as_evidence, Evidence, NO_STORE, read
from .events import cleared_evidence, JOB as DETECTION_JOB, newest_detected
from .state import state_for
from .tables import (
    ocean_dataset as dataset,
    ocean_detection_day as detection,
    ocean_evidence as evidence,
    ocean_float_count as counts,
    ocean_region_value as value,
)

UNIT = "degC"
SHARE_KEY = "heatwave_area_share"
FLOATS_FIGURE = "argo_floats_30_days"
# RFC-002: the window without ``from``, and the longest one answered day by day.
DEFAULT_DAYS = 365
DAILY_DAYS = 366
# The figure's key, the series id, the variable and the period its values are measured against.
FIGURES = (
    ("sst", "sst_global", "sst", None),
    ("sst_anomaly", "sst_anomaly_global", "anom", series.CLIMATOLOGY),
)
# The figure's key, the day file's plane, the region and the period it is measured against.
COASTS = (
    ("sst_california_coast", "sst", regions.NORTHERN_CALIFORNIA, None),
    ("sst_anomaly_peru_coast", "anom", regions.CENTRAL_PERU, series.CLIMATOLOGY),
)

router = APIRouter()


class Window(BaseModel):
    """The first and last day a count is over."""

    first: date
    last: date


class Figure(BaseModel):
    key: Literal[
        "sst",
        "sst_anomaly",
        "heatwave_area_share",
        "sst_california_coast",
        "sst_anomaly_peru_coast",
        "argo_floats_30_days",
    ]
    value: int | float | None
    unit: str
    baseline: str | None
    delta: float | None
    delta_basis: Literal["week"] | None
    err: float | None
    as_of: date | None
    # A count's alone.
    window: Window | None = None
    state: Literal["current", "late", "unavailable"]
    dataset_id: str
    evidence_id: list[int]

    @model_serializer(mode="wrap")
    def _without_empty_window(self, handler: Any) -> dict[str, Any]:
        values: dict[str, Any] = handler(self)
        if values.get("window") is None:
            values.pop("window", None)
        return values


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


class Year(BaseModel):
    """A calendar year's mean daily share, to the newest detected day."""

    year: int
    value: float
    days: int
    last_day: date
    product_state: str | None
    evidence_id: int


class Series(BaseModel):
    series_id: str
    variable: str
    unit: str
    climatology: str | None
    step: Literal["day", "month"]
    state: Literal["current", "late", "unavailable"]
    points: list[Point]
    # The share's alone.
    years: list[Year] | None = None
    evidence: list[Evidence]

    @model_serializer(mode="wrap")
    def _without_empty_years(self, handler: Any) -> dict[str, Any]:
        values: dict[str, Any] = handler(self)
        if values.get("years") is None:
            values.pop("years", None)
        return values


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
            dataset.c.short_name,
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


# A revision's name is the hash of its content, so a path never changes what it holds.
@lru_cache(maxsize=8)
def _coast_means(path: Path) -> dict[str, tuple[float, float | None]]:
    """Each coastal figure's mean and mean error estimate in one day file; a region with no value
    there is left out."""
    held = dayfile.read_valid(path.read_bytes())
    land = held.mask == dayfile.LAND
    means = {}
    for key, variable, region, _ in COASTS:
        found = regions.cells(region, land)
        mean = regions.area_mean(getattr(held, variable), found)
        if mean is not None:
            means[key] = (mean, regions.area_mean(held.err, found))
    return means


def _coasts(conn: Connection, used: dict[int, Evidence]) -> list[Figure]:
    """The coastal figures of the newest day file held; one with no value there is absent."""
    root = dayfile.maps_dir()
    newest = days._newest(conn, root, days._folders(root))
    if newest is None:
        return []
    held = {}
    for day in (newest, newest - timedelta(days=7)):
        # One read of ``current.json``, so that the file and its evidence cannot disagree.
        pointer = days._pointer(root, day)
        row = None if pointer is None else days._records(conn, {day: pointer}).get(day)
        if row is None:
            continue
        try:
            means = _coast_means(dayfile.day_dir(root, day) / f"{pointer.rev}.bin.gz")
        except (OSError, ValueError) as exc:
            raise HTTPException(503, "the day files cannot be read", NO_STORE) from exc
        held[day] = row, means
    if newest not in held:
        return []
    row, means = held[newest]
    prior_row, prior_means = held.get(newest - timedelta(days=7), (None, {}))
    state = state_for(conn, days._WRITERS, newest, today=_today())
    figures = []
    for key, _, _, climatology in COASTS:
        if key not in means:
            continue
        mean, err = means[key]
        rows = [row]
        if key in prior_means:
            rows.append(prior_row)
        used.update((one["id"], as_evidence(one)) for one in rows)
        figures.append(
            Figure(
                key=key,
                value=mean,
                unit=UNIT,
                baseline=climatology,
                delta=mean - prior_means[key][0] if key in prior_means else None,
                delta_basis="week" if key in prior_means else None,
                err=err,
                as_of=newest,
                state=state,
                dataset_id=oisst.DATASET_ID,
                evidence_id=[one["id"] for one in rows],
            )
        )
    return figures


def _floats(conn: Connection, used: dict[int, Evidence]) -> Figure | None:
    """The count of the newest index read; ``None``, and no figure, when none may be shown."""
    stmt = (
        select(
            counts.c.window_first,
            counts.c.window_last,
            counts.c.floats,
            evidence,
            dataset.c.short_name,
            dataset.c.credit_text,
            dataset.c.licence,
        )
        .select_from(counts)
        .join(evidence, evidence.c.id == counts.c.evidence_id)
        .join(dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes"))
        # Of two files that end on the same day, the later one holds the profiles that came late.
        .order_by(counts.c.window_last.desc(), evidence.c.retrieved_at.desc(), evidence.c.id.desc())
        .limit(1)
    )
    row = conn.execute(stmt).mappings().first()
    if row is None:
        return None
    used[row["id"]] = as_evidence(row)
    last = row["window_last"]
    return Figure(
        key=FLOATS_FIGURE,
        value=row["floats"],
        unit="floats",
        baseline=None,
        delta=None,
        delta_basis=None,
        err=None,
        as_of=last,
        window=Window(first=row["window_first"], last=last),
        state=state_for(conn, argo.JOB, last, today=_today()),
        dataset_id=argo.DATASET_ID,
        evidence_id=[row["id"]],
    )


def _detected(baseline: str) -> Select:
    return (
        cleared_evidence()
        .add_columns(
            detection.c.day.label("value_day"),
            detection.c.share_percent,
            detection.c.events_open,
            detection.c.product_state.label("value_state"),
        )
        .join(detection, detection.c.evidence_id == evidence.c.id)
        .where(
            detection.c.method_version == method_params.CURRENT.method_version,
            detection.c.baseline == baseline,
            detection.c.day >= method_params.CURRENT.show_from,
        )
    )


def _mean(rows: list) -> dict[str, Any]:
    """The mean share of detected days, sorted, with the evidence of the last."""
    return {
        "value": sum(row["share_percent"] for row in rows) / len(rows),
        "days": len(rows),
        "product_state": (
            "final" if all(row["value_state"] == "final" for row in rows) else "preliminary"
        ),
        "evidence_id": rows[-1]["id"],
    }


def _share_series(conn: Connection, baseline: str, first: date | None, last: date | None) -> Series:
    newest = newest_detected(conn, baseline)[1]
    held = []
    if newest is not None:
        stmt = _detected(baseline).where(detection.c.day <= newest).order_by(detection.c.day)
        held = conn.execute(stmt).mappings().all()
    shown = None
    if newest is not None:
        shown = newest - timedelta(days=method_params.CURRENT.final_lag_days)
    end = min(last or shown or _today(), shown or _today())
    start = first or _back(end, DEFAULT_DAYS - 1)
    step = "day" if (end - start).days < DAILY_DAYS else "month"
    low = start if step == "day" else start.replace(day=1)
    buckets: dict[date, list] = {}
    for row in held:
        day = row["value_day"] if step == "day" else row["value_day"].replace(day=1)
        if low <= day <= end and row["value_day"] <= shown:
            buckets.setdefault(day, []).append(row)
    points = []
    for day, rows in buckets.items():
        mean = _mean(rows)
        if step == "day":
            mean.update(days=None, product_state=rows[0]["value_state"])
        points.append(Point(day=day, err=None, **mean))
    by_year: dict[int, list] = {}
    for row in held:
        by_year.setdefault(row["value_day"].year, []).append(row)
    years = [
        Year(year=year, last_day=rows[-1]["value_day"], **_mean(rows))
        for year, rows in by_year.items()
    ]
    wanted = {item.evidence_id for item in [*points, *years]}
    if not points:
        state = "unavailable"
    elif end >= shown:
        state = state_for(conn, DETECTION_JOB, newest, today=_today())
    else:
        state = "current"
    return Series(
        series_id=SHARE_KEY,
        variable=SHARE_KEY,
        unit="%",
        climatology=baseline,
        step=step,
        state=state,
        points=points,
        years=years,
        evidence=[as_evidence(row) for row in held if row["id"] in wanted],
    )


def _share(
    conn: Connection, baseline: str, used: dict[int, Evidence]
) -> tuple[Figure, int | None] | None:
    """The share of the newest day that further days can no longer change, and the events open on
    it; ``None`` when the baseline has no detected day."""
    newest = newest_detected(conn, baseline)[1]
    if newest is None:
        return None
    rows = _detected(baseline)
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
        if _cleared(conn):
            figures.extend(_coasts(conn, used))
        floats = _floats(conn, used)
        if floats:
            figures.append(floats)
        return Today(
            baseline=baseline,
            figures=figures,
            events_open=events_open,
            evidence=list(used.values()),
        )

    return answer(request, read(query))


def _back(day: date, days: int) -> date:
    return day - timedelta(days=days) if (day - date.min).days >= days else date.min


@router.get(
    "/series/{series_id}",
    response_model=Series,
    description=(
        "sst_global, sst_anomaly_global or heatwave_area_share. The share is against the baseline "
        "asked for (1982-2011 without one), ends a week before the newest detected day, and "
        "carries years: each calendar year's mean daily share to the newest detected day."
    ),
)
def one_series(
    request: Request,
    series_id: str,
    first: date | None = Query(None, alias="from"),
    last: date | None = Query(None, alias="to"),
    baseline: Literal["1982-2011", "1991-2020"] = "1982-2011",
) -> Response:
    known = {sid: (variable, clim) for _, sid, variable, clim in FIGURES}
    unknown = HTTPException(404, f"no series {series_id}", NO_STORE)
    if series_id not in known and series_id != SHARE_KEY:
        raise unknown
    if first and last and last < first:
        raise HTTPException(422, "to is before from", NO_STORE)
    if series_id == SHARE_KEY:
        return answer(request, read(lambda conn: _share_series(conn, baseline, first, last)))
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
