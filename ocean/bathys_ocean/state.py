"""Whether a served value is current, late or unavailable (D35; RFC-001 §6).

Routes 1 and 2 (``series_routes.py``), 10 (``floats_routes.py``), 21 (``datasets_routes.py``), 26
and 27 (``days.py``) read this rule. Routes 4, 5 and 8 (``event_list.py``, ``events.py``,
``timeline.py``) read it once a detected day is held. ``areas.py`` serves monthly data,
which this rule does not cover.
"""

from __future__ import annotations

from datetime import date, timezone
from typing import Literal

from sqlalchemy import func, select
from sqlalchemy.engine import Connection

from .tables import ocean_run

# RFC-001 §6. A source is asked once a week and its newest file is up to four days old by then. Both
# mean "longer than": a value or a run exactly this old is on time.
VALUE_DAYS = 11
RUN_DAYS = 8


def state_for(
    conn: Connection, job: str | tuple[str, ...], newest: date | None, *, today: date
) -> Literal["current", "late", "unavailable"]:
    """The state of the newest value held of the data ``job`` writes.

    ``job`` is the job that writes the data served, or each of the jobs that can, and never one
    that only feeds it. ``newest`` is the day of that value, ``None`` when no value may be shown:
    ``unavailable``. It is ``late`` when ``newest`` is more than 11 days before ``today``, or when
    no run of any of those jobs has succeeded in the last 8 days; a run that stored nothing still
    counts as succeeded. Days are UTC days. A value asked for by its own past day is never
    ``late``: do not ask here.
    """
    if newest is None:
        return "unavailable"
    if (today - newest).days > VALUE_DAYS or not _ran_within(conn, job, today, RUN_DAYS):
        return "late"
    return "current"


def status_for(
    conn: Connection,
    job: str | tuple[str, ...],
    newest: date | None,
    *,
    today: date,
    value_days: int = VALUE_DAYS,
    run_days: int = RUN_DAYS,
) -> Literal["current", "waiting", "delayed", "unavailable"]:
    """As :func:`state_for`, and whose the lateness is: ``delayed`` is ours, no run of those jobs
    having succeeded in the last ``run_days``; ``waiting`` is the provider's, a run having done so
    and ``newest`` still being more than ``value_days`` before ``today``."""
    if newest is None:
        return "unavailable"
    if not _ran_within(conn, job, today, run_days):
        return "delayed"
    return "waiting" if (today - newest).days > value_days else "current"


def _ran_within(conn: Connection, job: str | tuple[str, ...], today: date, days: int) -> bool:
    jobs = (job,) if isinstance(job, str) else job
    ran = conn.execute(
        select(func.max(ocean_run.c.finished_at)).where(
            ocean_run.c.job.in_(jobs), ocean_run.c.status == "succeeded"
        )
    ).scalar_one()
    return ran is not None and (today - ran.astimezone(timezone.utc).date()).days <= days
