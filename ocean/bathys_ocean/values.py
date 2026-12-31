"""The sources' numbers by period, in ``ocean_series_value`` (ADR-033)."""

from __future__ import annotations

from typing import Iterable, Mapping

from sqlalchemy import select
from sqlalchemy.engine import Connection

from .tables import ocean_series_value as table


def replace(conn: Connection, series_id: str, values: Mapping[str, float]) -> int:
    """The series as the provider now states it: a value it changed is changed, a period it no
    longer names is gone, and one that stands keeps the time it was first fetched. Returns how
    many rows changed."""
    if not values:
        raise ValueError(f"{series_id}: no values")
    before = held(conn, series_id)
    gone = [p for p in before if p not in values]
    if gone:
        conn.execute(table.delete().where(table.c.series_id == series_id, table.c.period.in_(gone)))
    for period, value in values.items():
        if period in before and before[period] != value:
            conn.execute(
                table.update()
                .where(table.c.series_id == series_id, table.c.period == period)
                .values(value=value)
            )
    new = [
        {"series_id": series_id, "period": p, "value": v}
        for p, v in values.items()
        if p not in before
    ]
    if new:
        conn.execute(table.insert(), new)
    return len(gone) + len(new) + sum(p in before and before[p] != v for p, v in values.items())


def kept(series: Mapping[str, Mapping[str, float]]) -> dict[str, dict[str, float]]:
    """Every series stored in one transaction, and read back: what a source's pages are made of."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as conn:
        for series_id, values in series.items():
            replace(conn, series_id, values)
        return {series_id: held(conn, series_id) for series_id in series}


def all_held(series_ids: Iterable[str]) -> bool:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        return all(held(conn, series_id) for series_id in series_ids)


def held(conn: Connection, series_id: str) -> dict[str, float]:
    query = select(table.c.period, table.c.value).where(table.c.series_id == series_id)
    return {row.period: row.value for row in conn.execute(query)}
