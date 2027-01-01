"""The command ``sources-report``: a line for each feed, so that one that stops is seen, and so is
a source whose feed runs well while its provider publishes nothing. The job ``ocean.report`` reads
the same lines each day."""

from __future__ import annotations

import argparse
import logging
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from typing import Callable, Sequence

import yaml
from sqlalchemy import func, select, text
from sqlalchemy.engine import Connection

from . import feeds, interactive_build as built, products, record_forms, records, values
from .tables import ocean_float_count, ocean_record, ocean_region_value

#: A daily feed that has not succeeded for two days is late; a weekly one, for eight; one of four
#: times a year, for 95.
LATE = {"day": timedelta(days=2), "week": timedelta(days=8), "quarter": timedelta(days=95)}
#: The platform's row of an attempt: ``job:{entry}:{slot}:{attempt}``.
RUNS = text("SELECT natural_id, status FROM corpus.ingestion_runs WHERE job_kind = :kind")


def _of_fraction(period: str) -> date:
    year, part = divmod(float(period), 1)
    return date(int(year), 1, 1) + timedelta(days=int(part * 365.25))


def _newest(series: str, day_of: Callable[[str], date] = date.fromisoformat):
    def read(conn: Connection) -> date | None:
        return max(map(day_of, values.held(conn, series)), default=None)

    return read


def _column(column):
    return lambda conn: conn.execute(select(func.max(column))).scalar()


def _reef_day(conn: Connection) -> date | None:
    stands = products.current(built.bundles_dir(), "reef-heat")
    return date.fromisoformat(stands.data["shown"]) if stands else None


#: How the newest day a feed holds is read, and how many days old it may be before its source is
#: quiet: what the provider's own pace gives, and some more. The atlas has none: its numbers are
#: averages of decades, and a new edition takes years.
SOURCES: dict[str, tuple[Callable[[Connection], date | None], int]] = {
    "feed.sea-level": (_newest("sea-level", _of_fraction), 200),
    "feed.ocean-heat": (_newest("heat-700-quarter", _of_fraction), 300),
    "feed.acidity": (_newest("aloha-ph"), 1000),
    "feed.deep-sea": (_newest("equator-warmest", lambda p: record_forms._month(p)[2]), 80),
    "feed.floats": (_column(ocean_float_count.c.window_last), 9),
    "feed.temperature": (_column(ocean_region_value.c.day), 21),
    "feed.sea-ice": (_newest("sea-ice-extent-N"), 14),
    "feed.reef-heat": (_reef_day, 14),
}


@dataclass(frozen=True)
class Line:
    feed: str
    last_run: str
    succeeded: datetime | None
    late: bool
    newest: date | None
    quiet: bool
    #: Each source's newest record, and how many were told with figures since corrected.
    records: str

    def __str__(self) -> str:
        good = f"{self.succeeded:%Y-%m-%d %H:%M} UTC" if self.succeeded else "never"
        mark = "LATE " if self.late else "QUIET" if self.quiet else "ok   "
        return (
            f"{mark} {self.feed:<12} last good run {good}; last run {self.last_run}; "
            f"newest number {self.newest or 'none'}; {self.records}"
        )


def _slot(natural_id: str) -> datetime:
    return datetime.fromisoformat(natural_id.split(":", 2)[2].rsplit(":", 1)[0])


def _corrected(conn: Connection, rule: records.Rule, told: dict[str, dict]) -> int:
    """How many of a measurement's records were told with other figures than now stand, as far as
    their sentence shows them."""
    if rule.type != "ocean_measurement" or not told:
        return 0
    wrong = 0
    for now in record_forms.FORMS[rule.form](conn, rule.series, ()):
        then = told.get(now.period)
        if then is None or now.digits is None:
            continue
        wrong += any(
            round(float(then.get(name, 0)), now.digits) != round(float(value), now.digits)
            for name, value in now.figures.items()
        )
    return wrong


def _told(conn: Connection, kind: str) -> str:
    feed = feeds.FEEDS.get(kind)
    steps = feed.steps + feed.apart if feed else ()
    out = []
    for source in (step[-1] for step in steps if step[0] == "records-write"):
        of = select(ocean_record.c.period, ocean_record.c.figures)
        held = dict(conn.execute(of.where(ocean_record.c.source == source)).all())
        wrong = _corrected(conn, records.rules()[source], held)
        out.append(
            f"{source} {max(held, default='no record')}"
            + (f" ({wrong} since corrected)" if wrong else "")
        )
    return ", ".join(out) or "makes no records"


def _pace(cron: str) -> str:
    _, _, _, month, weekday = cron.split()
    return "quarter" if month != "*" else "day" if weekday == "*" else "week"


def crons() -> dict[str, str]:
    """When each job of the schedule runs, by its kind."""
    schedule = yaml.safe_load(feeds.SCHEDULE.read_text(encoding="utf-8"))["data_jobs"]
    return {entry["kind"]: entry["cron"] for entry in schedule}


def late_after(cron: str) -> timedelta:
    """How long a job that runs by ``cron`` may go without succeeding."""
    return LATE[_pace(cron)]


def lines(conn: Connection, runs: Connection, now: datetime) -> list[Line]:
    """``conn`` reads our tables, ``runs`` the platform's. The report has no line of its own."""
    schedule = yaml.safe_load(feeds.SCHEDULE.read_text(encoding="utf-8"))["data_jobs"]
    out = []
    for entry in schedule:
        if entry["kind"] == feeds.REPORT:
            continue
        found = sorted(
            runs.execute(RUNS, {"kind": entry["kind"]}).all(),
            key=lambda row: (_slot(row.natural_id), row.natural_id),
        )
        good = [_slot(row.natural_id) for row in found if row.status == "succeeded"]
        late = late_after(entry["cron"])
        read, pace = SOURCES.get(entry["kind"], (None, 0))
        newest = read(conn) if read else None
        out.append(
            Line(
                feed=entry["name"],
                last_run=found[-1].status if found else "none",
                succeeded=good[-1] if good else None,
                late=not good or now - good[-1] > late,
                newest=newest,
                quiet=read is not None and (newest is None or (now.date() - newest).days > pace),
                records=_told(conn, entry["kind"]),
            )
        )
    return out


def read() -> list[Line]:
    from podcast_scraper.db.engines import init_pipeline_engine, pipeline_rw_engine, rw_engine

    init_pipeline_engine()
    with rw_engine().connect() as conn, pipeline_rw_engine().connect() as runs:
        return lines(conn, runs, datetime.now(timezone.utc))


def parse(argv: Sequence[str]) -> argparse.Namespace:
    ns = argparse.ArgumentParser(prog="podcast_scraper sources-report").parse_args(list(argv))
    ns.command = "sources-report"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    found = read()
    for line in found:
        print(line)
    return int(any(line.late or line.quiet for line in found))
