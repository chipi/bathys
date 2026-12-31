"""How a record's figure is found in the numbers held (ADR-033): one function for each ``form`` of
``records.yaml``. Each gives the periods it can tell, oldest first, and leaves to ``records`` which
of them are new. The figures are those the pages show, by the pages' own rules."""

from __future__ import annotations

from calendar import monthrange
from dataclasses import dataclass, field
from datetime import date, timedelta
from typing import Any, Callable, Collection, Mapping, Sequence

from sqlalchemy import func, select
from sqlalchemy.engine import Connection

from . import interactive_build as built, products, reef_heat_data, roots, sea_ice_data, values
from .series import CLIMATOLOGY
from .tables import ocean_detection_day, ocean_event, ocean_region_value

#: 10^22 joules, the unit of NCEI's series, in zettajoules.
ZETTAJOULES = 10.0
#: A heatwave is told of when it is severe and has covered this much sea; a day is settled a week
#: after it, as on the pages.
SEVERE, TOLD_KM2, SETTLED = 3, 1e6, timedelta(days=7)


@dataclass(frozen=True)
class Figure:
    """One period a record can tell: the sentence it takes, the words that go into it, and the
    numbers it rests on. Of ``since``, ``records`` tells what is newer than it has told."""

    period: str
    say: str
    words: Mapping[str, Any]
    figures: Mapping[str, Any]
    since: str = field(default="")


def _beside(period: str, value: float, before: str, earlier: float, digits: int) -> Figure:
    """A figure told beside the one before it; ``digits`` is what its sentence shows."""
    change = round(value - earlier, digits)
    return Figure(
        period,
        "up" if change > 0 else "down" if change < 0 else "same",
        {"year": period, "before": before, "value": value, "earlier": earlier, "by": abs(change)},
        {period: value, before: earlier},
        period,
    )


def _held(conn: Connection, series: str) -> dict[str, float]:
    """The numbers of a series. A feed that fetched none must not pass for one with nothing new."""
    held = values.held(conn, series)
    if not held:
        raise LookupError(f"no numbers of {series} are held")
    return held


def _years(means: Mapping[int, float], digits: int) -> list[Figure]:
    return [
        _beside(str(year), means[year], str(year - 1), means[year - 1], digits)
        for year in sorted(means)
        if year - 1 in means
    ]


def year_means(series: Mapping[str, float]) -> dict[int, float]:
    """The means of the finished calendar years of a series dated by year and fraction: a year is
    finished once the series goes on into the next, and whole when it starts in its first month."""
    by_year: dict[int, list[tuple[float, float]]] = {}
    for period, value in series.items():
        by_year.setdefault(int(float(period)), []).append((float(period), value))
    newest = max(by_year, default=0)
    return {
        year: sum(v for _, v in rows) / len(rows)
        for year, rows in by_year.items()
        if year < newest and min(rows)[0] < year + 1 / 12 and max(rows)[0] >= year + 11 / 12
    }


def year_mean(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    return _years(year_means(_held(conn, series)), 1)


def ocean_heat(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    held = _held(conn, series)
    return _years({int(float(p)): v * ZETTAJOULES for p, v in held.items()}, 0)


def voyages_mean(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    """The mean of a year's voyages, once one of December or of the next year is held."""
    by_year: dict[int, list[float]] = {}
    held = _held(conn, series)
    for day, value in held.items():
        by_year.setdefault(int(day[:4]), []).append(value)
    last = max(held)
    over = {y: v for y, v in by_year.items() if f"{y}-12" <= last}
    return _years({year: sum(v) / len(v) for year, v in over.items()}, 3)


def summer_ice(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    held = {date.fromisoformat(day): v for day, v in _held(conn, series).items()}
    return _years(dict(sea_ice_data.minima(held, series[-1], max(held))), 2)


def reefs_at_eight(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    out = []
    for reef in reef_heat_data.reefs_of(roots.content_dir()):
        for year, weeks in _held(conn, f"{series}:{reef.id}").items():
            if weeks >= reef_heat_data.DYING:
                words = {"reef": reef.short, "year": year}
                out.append(Figure(f"{year}-{reef.id}", "reached", words, {year: weeks}, year))
    return sorted(out, key=lambda f: f.period)


def _month(period: str) -> str:
    return f"{date.fromisoformat(f'{period}-01'):%B %Y}"


def under_equator(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    depths = _held(conn, f"{series}-depth")
    return [
        Figure(
            period,
            "warm",
            {"month": _month(period), "value": value, "depth": depths[period]},
            {"warmer": value, "depth": depths[period]},
            period,
        )
        for period, value in sorted(_held(conn, series).items())
        if value > 0
    ]


def surface_month(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    """Each month all of whose days are final."""
    of = ocean_region_value.c
    query = select(of.day, of.mean, of.days).where(
        of.step == "month",
        of.variable == series,
        of.region_id == "global-60",
        of.baseline == "",
        of.product_state == "final",
    )
    out = []
    for day, mean, days in conn.execute(query.order_by(of.day)):
        if days != monthrange(day.year, day.month)[1]:
            continue
        period = f"{day:%Y-%m}"
        by = round(mean, 2)
        say = "up" if by > 0 else "down" if by < 0 else "same"
        words = {"month": _month(period), "by": abs(by)}
        out.append(Figure(period, say, words, {CLIMATOLOGY: mean}, period))
    return out


def _long(day: date) -> str:
    return f"{day.day} {day:%B %Y}"


def _where(lat: float, lon: float) -> str:
    return f"{abs(lat):.0f}° {'N' if lat >= 0 else 'S'}, {abs(lon):.0f}° {'E' if lon >= 0 else 'W'}"


def heatwaves(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    """The severe heatwaves over a million km², one record once it is that and one at its end. The
    first run tells those that go on; one that ended untold stays so."""
    newest = conn.execute(
        select(func.max(ocean_detection_day.c.day)).where(ocean_detection_day.c.baseline == series)
    ).scalar()
    if newest is None:
        raise LookupError(f"no heatwaves against {series} are held")
    of = ocean_event.c
    query = select(ocean_event).where(
        of.baseline == series,
        of.kind == "marine_heatwave",
        of.status == "detected",
        of.severity_level >= SEVERE,
        of.area_km2 >= TOLD_KM2,
        of.started_on <= newest - SETTLED,
    )
    out = []
    for event in conn.execute(query.order_by(of.started_on, of.event_id)).mappings():
        began, ended = f"{event['event_id']}-began", f"{event['event_id']}-ended"
        over = event["ended_on"] is not None and event["ended_on"] <= newest - SETTLED
        where = _where(event["lat"], event["lon"])
        words = {
            "began": _long(event["started_on"]),
            "ended": _long(event["ended_on"]) if over else "",
            "where": where,
            "area": event["area_km2"] / 1e6,
        }
        numbers = {"area_km2": event["area_km2"], "severity": event["severity_level"]}
        if not over:
            title = {"title": f"A severe marine heatwave near {where}"}
            out.append(Figure(began, "began", words | title, numbers))
        elif began in known:
            title = {"title": f"The marine heatwave near {where} has ended"}
            out.append(Figure(ended, "ended", words | title, numbers))
    return out


def el_nino(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    """One record when an El Niño is under way and one when it is over. The first day of one is
    worked out anew each day and may move by some days: while one is told of, no second is."""
    stands = products.current(built.bundles_dir(), series)
    if stands is None:
        raise LookupError(f"no {series} bundle is held")
    began = stands.data["began"]
    told = sorted(p.removesuffix("-began") for p in known if p.endswith("-began"))
    goes_on = [day for day in told if f"{day}-ended" not in known]
    if began and not goes_on:
        words = {"title": "An El Niño is under way", "began": _long(date.fromisoformat(began))}
        return [Figure(f"{began}-began", "began", words, stands.data["el-nino"])]
    if goes_on and not began:
        words = {
            "title": "The El Niño is over",
            "began": _long(date.fromisoformat(goes_on[-1])),
        }
        return [Figure(f"{goes_on[-1]}-ended", "ended", words, stands.data["el-nino"])]
    return []


Form = Callable[[Connection, str, Collection[str]], Sequence[Figure]]
FORMS: dict[str, Form] = {
    form.__name__: form
    for form in (
        year_mean,
        ocean_heat,
        voyages_mean,
        summer_ice,
        reefs_at_eight,
        under_equator,
        surface_month,
        heatwaves,
        el_nino,
    )
}
