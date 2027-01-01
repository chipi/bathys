"""Route 21 of TA §contracts/route-table: per dataset that may be shown, how fresh it is and how
often its provider is asked."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, timezone
from typing import Literal

from fastapi import APIRouter, Request, Response
from pydantic import BaseModel
from sqlalchemy import and_, func, select
from sqlalchemy.engine import Connection

from . import (
    argo,
    jobs,
    oisst,
    reef_heat,
    sea_ice,
    sea_slices,
    sea_this_month,
    slow_records,
    sources_report,
)
from .common import answer, read
from .state import state_for, status_for
from .tables import ocean_dataset as dataset, ocean_evidence as evidence

router = APIRouter()

#: The job that asks a daily source for new values. ``state_for`` holds the rule of daily sources
#: only, so a dataset not listed is ``current`` for as long as it is held.
DAILY_JOBS = {oisst.DATASET_ID: jobs.JOB_KIND, argo.DATASET_ID: argo.JOB}

Asks = Literal["weekly", "twice-weekly", "quarterly", "edition"]


@dataclass(frozen=True)
class Fed:
    """A dataset that a feed asks for: the feed, and the jobs of ``ocean_run`` that ask. A daily
    one is judged by the rule of daily sources; another by what ``sources_report`` gives its feed.
    """

    feed: str
    jobs: tuple[str, ...]
    daily: bool = False
    #: Nothing is fetched until the provider has a new edition, and it is never late.
    edition: bool = False


#: Every dataset a feed asks for. Any other was loaded once: it has no status and no pace.
FED = {
    oisst.DATASET_ID: Fed("feed.temperature", (jobs.JOB_KIND,), daily=True),
    argo.DATASET_ID: Fed("feed.floats", (argo.JOB,), daily=True),
    sea_ice.DATASET_ID: Fed("feed.sea-ice", (sea_ice.ID,), daily=True),
    reef_heat.DATASET_ID: Fed("feed.reef-heat", (reef_heat.ID,), daily=True),
    sea_this_month.DATASET.dataset_id: Fed("feed.deep-sea", ("sea-this-month",)),
    slow_records.SEA.dataset_id: Fed("feed.sea-level", ("sea-level", "slow-records")),
    slow_records.HEAT.dataset_id: Fed("feed.ocean-heat", ("sea-heat", "slow-records")),
    slow_records.ACIDITY.dataset_id: Fed("feed.acidity", ("sea-acidity", "slow-records")),
    sea_slices.DATASET.dataset_id: Fed("feed.atlas", ("sea-slices",), edition=True),
}


def asks(fed: Fed) -> Asks:
    """How often we ask, in the words of a closed set, from the schedule the feeds run by."""
    if fed.edition:
        return "edition"
    _, _, _, month, weekday = sources_report.crons()[fed.feed].split()
    if month != "*":
        return {4: "quarterly"}[len(month.split(","))]
    return {1: "weekly", 2: "twice-weekly"}[len(weekday.split(","))]


class Held(BaseModel):
    provider: str
    dataset_id: str
    short_name: str
    retrieved_at: datetime
    period_end: date | None
    state: Literal["current", "late", "unavailable"]
    #: The newest day held; ``period_end`` can be the end of the year that day is in.
    newest_day: date | None
    #: Null for a dataset that cannot be late.
    status: Literal["current", "waiting", "delayed", "unavailable"] | None
    asks: Asks | None
    #: Its values are allowed to be so old that an old newest day is no fault.
    slow: bool


class Datasets(BaseModel):
    datasets: list[Held]


#: A dataset whose value is allowed more days than this is slow.
SLOW_DAYS = 60


def slow(fed: Fed) -> bool:
    return not (fed.daily or fed.edition) and sources_report.SOURCES[fed.feed][1] > SLOW_DAYS


def _today() -> date:
    return datetime.now(timezone.utc).date()


def _freshness(conn: Connection, fed: Fed, period_end: date | None, today: date) -> dict:
    """``newest_day`` and ``status`` of a dataset a feed asks for."""
    if fed.edition:
        return {"newest_day": period_end, "status": None}
    if fed.daily:
        return {
            "newest_day": period_end,
            "status": status_for(conn, fed.jobs, period_end, today=today),
        }
    read_newest, value_days = sources_report.SOURCES[fed.feed]
    newest = read_newest(conn)
    status = status_for(
        conn,
        fed.jobs,
        newest,
        today=today,
        value_days=value_days,
        run_days=sources_report.late_after(sources_report.crons()[fed.feed]).days,
    )
    return {"newest_day": newest, "status": status}


def _datasets(conn: Connection) -> Datasets:
    stmt = (
        select(
            dataset.c.provider,
            dataset.c.dataset_id,
            dataset.c.short_name,
            func.max(evidence.c.retrieved_at).label("retrieved_at"),
            func.max(func.coalesce(evidence.c.period_end, evidence.c.obs_date)).label("period_end"),
        )
        .join(
            evidence,
            and_(evidence.c.dataset_id == dataset.c.dataset_id, dataset.c.show == "yes"),
        )
        .group_by(dataset.c.provider, dataset.c.dataset_id, dataset.c.short_name)
    )
    today = _today()
    held = []
    for row in conn.execute(stmt).mappings():
        job = DAILY_JOBS.get(row["dataset_id"])
        state = state_for(conn, job, row["period_end"], today=today) if job else "current"
        fed = FED.get(row["dataset_id"])
        if fed:
            more = _freshness(conn, fed, row["period_end"], today) | {
                "asks": asks(fed),
                "slow": slow(fed),
            }
        else:
            more = {"newest_day": row["period_end"], "status": None, "asks": None, "slow": False}
        held.append(Held(**row, state=state, **more))
    return Datasets(datasets=sorted(held, key=lambda d: (d.provider, d.dataset_id)))


@router.get("/datasets", response_model=Datasets)
def list_datasets(request: Request) -> Response:
    return answer(request, read(_datasets))
