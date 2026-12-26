"""Whether a served value is current, late or unavailable (D35; RFC-001 §6).

Routes 1 and 2 (``series_routes.py``), 10 (``floats_routes.py``), 21 (``datasets_routes.py``), 26
and 27 (``days.py``) read this rule. ``events.py`` and ``timeline.py`` still answer ``current``: the
rule replaces those two constants when their tests move to it. ``areas.py`` serves monthly data,
which this rule does not cover.
"""

from __future__ import annotations

from datetime import date, timezone
from typing import Literal

from sqlalchemy import func, select
from sqlalchemy.engine import Connection

from .tables import ocean_run

# RFC-001 §6, the daily sources. Both mean "longer than": a value or a run exactly this old is on
# time. Weekly, monthly and irregular sources have other rules and no job here yet.
VALUE_DAYS = 3
RUN_DAYS = 2


def state_for(
    conn: Connection, job: str | tuple[str, ...], newest: date | None, *, today: date
) -> Literal["current", "late", "unavailable"]:
    """The state of the newest value held of the data ``job`` writes.

    ``job`` is the job that writes the data served, or each of the jobs that can, and never one
    that only feeds it. ``newest`` is the day of that value, ``None`` when no value may be shown:
    ``unavailable``. It is ``late`` when ``newest`` is more than 3 days before ``today``, or when
    no run of any of those jobs has succeeded in the last 2 days; a run that stored nothing still
    counts as succeeded. Days are UTC days. A value asked for by its own past day is never
    ``late``: do not ask here.
    """
    if newest is None:
        return "unavailable"
    if (today - newest).days > VALUE_DAYS:
        return "late"
    jobs = (job,) if isinstance(job, str) else job
    ran = conn.execute(
        select(func.max(ocean_run.c.finished_at)).where(
            ocean_run.c.job.in_(jobs), ocean_run.c.status == "succeeded"
        )
    ).scalar_one()
    if ran is None or (today - ran.astimezone(timezone.utc).date()).days > RUN_DAYS:
        return "late"
    return "current"
