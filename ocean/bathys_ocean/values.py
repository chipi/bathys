"""The sources' numbers by period, in ``ocean_series_value`` (ADR-033)."""

from __future__ import annotations

import logging
from datetime import date, datetime, timezone
from typing import Iterable, Mapping

from sqlalchemy import select
from sqlalchemy.engine import Connection

from .tables import ocean_series_value as table

logger = logging.getLogger(__name__)

#: How many periods fewer than before a provider's answer may hold: a few it withdrew, never a
#: history cut short.
FEWER = 3
#: On how many days the same shorter answer has to come before it is taken for the provider's own.
#: Only the number of periods is looked at: as many others in place of the old are taken at once.
DAYS = 7


class Shrunk(ValueError):
    """An answer that holds much less than the one before it: it replaces nothing yet."""


def replace(conn: Connection, series_id: str, values: Mapping[str, float]) -> None:
    """The series as its provider now states it, a changed value and a changed label included."""
    before, waiting = held(conn, series_id), f"{series_id}:shorter"
    if not values or len(values) < len(before) - FEWER:
        if not values or len(held(conn, waiting)) < DAYS:
            raise Shrunk(f"{series_id}: {len(values)} periods where {len(before)} are held")
    gone = sorted(set(before) - set(values))
    if len(gone) > FEWER:
        logger.warning("%s: %d periods go, %s to %s", series_id, len(gone), gone[0], gone[-1])
    conn.execute(table.delete().where(table.c.series_id.in_((series_id, waiting))))
    conn.execute(
        table.insert(),
        [{"series_id": series_id, "period": p, "value": v} for p, v in values.items()],
    )


def note_shorter(conn: Connection, series_id: str, periods: int, today: date) -> None:
    """Counts the days on which one shorter answer came; one of another length starts anew."""
    waiting = f"{series_id}:shorter"
    days = {day: n for day, n in held(conn, waiting).items() if n == periods}
    conn.execute(table.delete().where(table.c.series_id == waiting))
    for day in days | {today.isoformat(): periods}:
        conn.execute(table.insert().values(series_id=waiting, period=day, value=periods))


def kept(series: Mapping[str, Mapping[str, float]]) -> dict[str, dict[str, float]]:
    """Every series stored in one transaction, and read back: what a source's pages are made of."""
    from podcast_scraper.db.engines import rw_engine

    try:
        with rw_engine().begin() as conn:
            for series_id, values in series.items():
                replace(conn, series_id, values)
            return {series_id: held(conn, series_id) for series_id in series}
    except Shrunk:
        today = datetime.now(timezone.utc).date()
        with rw_engine().begin() as conn:
            for series_id, values in series.items():
                if values and len(values) < len(held(conn, series_id)) - FEWER:
                    note_shorter(conn, series_id, len(values), today)
        raise


def add(numbers: Mapping[str, float], period: str) -> None:
    """One period's numbers, by series, beside those of the periods before it."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as conn:
        for series_id, value in numbers.items():
            replace(conn, series_id, held(conn, series_id) | {period: value})


def all_held(series_ids: Iterable[str]) -> bool:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        return all(held(conn, series_id) for series_id in series_ids)


def held(conn: Connection, series_id: str) -> dict[str, float]:
    query = select(table.c.period, table.c.value).where(table.c.series_id == series_id)
    return {row.period: row.value for row in conn.execute(query)}
