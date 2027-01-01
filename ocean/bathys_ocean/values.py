"""The sources' numbers by period, in ``ocean_series_value`` (ADR-033)."""

from __future__ import annotations

from typing import Iterable, Mapping

from sqlalchemy import select
from sqlalchemy.engine import Connection

from .tables import ocean_series_value as table

#: How many periods fewer than before a provider's answer may hold: a few it withdrew, never a
#: history cut short.
FEWER = 3


class Shrunk(ValueError):
    """An answer that holds much less than the one before it: it replaces nothing."""


def replace(conn: Connection, series_id: str, values: Mapping[str, float]) -> None:
    """The series as its provider now states it, a changed value and a changed label included."""
    before = len(held(conn, series_id))
    if not values or len(values) < before - FEWER:
        raise Shrunk(f"{series_id}: {len(values)} periods where {before} are held")
    conn.execute(table.delete().where(table.c.series_id == series_id))
    conn.execute(
        table.insert(),
        [{"series_id": series_id, "period": p, "value": v} for p, v in values.items()],
    )


def kept(series: Mapping[str, Mapping[str, float]]) -> dict[str, dict[str, float]]:
    """Every series stored in one transaction, and read back: what a source's pages are made of."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as conn:
        for series_id, values in series.items():
            replace(conn, series_id, values)
        return {series_id: held(conn, series_id) for series_id in series}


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
