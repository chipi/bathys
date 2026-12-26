"""Route 21 of TA §contracts/route-table: per dataset that may be shown, how fresh it is."""

from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Literal

from fastapi import APIRouter, Request, Response
from pydantic import BaseModel
from sqlalchemy import and_, func, select
from sqlalchemy.engine import Connection

from . import argo, jobs, oisst
from .common import answer, read
from .state import state_for
from .tables import ocean_dataset as dataset, ocean_evidence as evidence

router = APIRouter()

#: The job that asks a daily source for new values. ``state_for`` holds the rule of daily sources
#: only, so a dataset not listed is ``current`` for as long as it is held.
DAILY_JOBS = {oisst.DATASET_ID: jobs.JOB_KIND, argo.DATASET_ID: argo.JOB}


class Held(BaseModel):
    provider: str
    dataset_id: str
    short_name: str
    retrieved_at: datetime
    period_end: date | None
    state: Literal["current", "late", "unavailable"]


class Datasets(BaseModel):
    datasets: list[Held]


def _today() -> date:
    return datetime.now(timezone.utc).date()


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
        held.append(Held(**row, state=state))
    return Datasets(datasets=sorted(held, key=lambda d: (d.provider, d.dataset_id)))


@router.get("/datasets", response_model=Datasets)
def list_datasets(request: Request) -> Response:
    return answer(request, read(_datasets))
