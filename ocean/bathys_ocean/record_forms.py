"""How a record's figure is found in the numbers held (ADR-033): one function for each ``form`` of
``records.yaml``. Each gives the periods it can tell, oldest first, and leaves to ``records`` which
of them are new. The figures are those the pages show, by the pages' own rules."""

from __future__ import annotations

from calendar import monthrange
from dataclasses import dataclass, replace
from datetime import date, timedelta
from typing import Any, Callable, Collection, Mapping, Sequence

from sqlalchemy import and_, func, or_, select
from sqlalchemy.engine import Connection

from . import (
    el_nino as el_nino_product,
    interactive_build as built,
    products,
    reef_heat_data,
    roots,
    sea_ice_data,
    values,
)
from .series import CLIMATOLOGY
from .tables import ocean_detection_day, ocean_event, ocean_record, ocean_region_value

#: 10^22 joules, the unit of NCEI's series, in zettajoules.
ZETTAJOULES = 10.0
#: A change of a year's pH that its few voyages cannot tell from none.
PH_ALIKE = 0.005
#: A heatwave is told of when it is severe and has covered this much sea; a day is settled a week
#: after it, as on the pages.
SEVERE, TOLD_KM2, SETTLED = 3, 1e6, timedelta(days=7)
#: For how many weeks the mean of thirteen stays past the mark, or under it, before it is told.
NINO_WEEKS = 5


@dataclass(frozen=True)
class Figure:
    """One period a record can tell: the sentence it takes, the words that go into it, the numbers
    it rests on and its days. Of ``since``, ``records`` tells what is newer than it has told."""

    period: str
    say: str
    words: Mapping[str, Any]
    figures: Mapping[str, Any]
    since: str = ""
    first: date | None = None
    last: date | None = None
    #: The decimals its numbers are told with; ``None`` where the sentence states none of them.
    digits: int | None = None


def _years(means: Mapping[int, float], digits: int, alike: float = 0.0) -> list[Figure]:
    """Each year beside the one before it. The values are rounded as the sentence shows them
    before they are compared, so that it never says more of two figures that read the same; a
    change under ``alike`` is none."""
    out = []
    for year in sorted(y for y in means if y - 1 in means):
        value, earlier = round(means[year], digits), round(means[year - 1], digits)
        change = round(value - earlier, digits)
        say = "same" if change == 0 or abs(change) < alike else "up" if change > 0 else "down"
        words = {"year": year, "before": year - 1, "value": value, "earlier": earlier}
        out.append(
            Figure(
                str(year),
                say,
                words | {"by": abs(change)},
                {str(year): means[year], str(year - 1): means[year - 1]},
                str(year),
                date(year, 1, 1),
                date(year, 12, 31),
                digits,
            )
        )
    return out


def _held(conn: Connection, series: str) -> dict[str, float]:
    """The numbers of a series. A feed that fetched none must not pass for one with nothing new."""
    held = values.held(conn, series)
    if not held:
        raise LookupError(f"no numbers of {series} are held")
    return held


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
    means = {y: sum(v) / len(v) for y, v in by_year.items() if f"{y}-12" <= last}
    return [
        replace(f, words={**f.words, "voyages": len(by_year[int(f.period)])})
        for f in _years(means, 3, PH_ALIKE)
    ]


def summer_ice(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    held = {date.fromisoformat(day): v for day, v in _held(conn, series).items()}
    return _years(dict(sea_ice_data.minima(held, series[-1], max(held))), 2)


def reefs_at_eight(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    """Each reef's years with eight heat weeks or more. A warm season that runs over the new year
    is of both its years, and the sentence holds for each."""
    out = []
    for reef in reef_heat_data.reefs_of(roots.content_dir()):
        for year, weeks in _held(conn, f"{series}:{reef.id}").items():
            if weeks >= reef_heat_data.DYING:
                words = {"reef": reef.short, "year": year}
                first, last = date(int(year), 1, 1), date(int(year), 12, 31)
                found = Figure(f"{year}-{reef.id}", "reached", words, {year: weeks}, year)
                out.append(replace(found, first=first, last=last, digits=None))
    return sorted(out, key=lambda f: f.period)


def _month(period: str) -> tuple[str, date, date]:
    first = date.fromisoformat(f"{period}-01")
    last = first.replace(day=monthrange(first.year, first.month)[1])
    return f"{first:%B %Y}", first, last


def under_equator(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    """Where each month's water differed most from usual, to either side."""
    warm, cool = (_held(conn, f"{series}-{name}") for name in ("warmest", "coolest"))
    out = []
    for period in sorted(warm):
        say, value = max(
            (("warm", warm[period]), ("cool", cool[period])), key=lambda spot: abs(spot[1])
        )
        depth = _held(conn, f"{series}-{'warmest' if say == 'warm' else 'coolest'}-depth")[period]
        month, first, last = _month(period)
        words = {"month": month, "value": abs(value), "depth": depth}
        numbers = {"difference": value, "depth": depth}
        out.append(Figure(period, say, words, numbers, period, first, last, 1))
    return out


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
        month, first, last = _month(period)
        words = {"month": month, "by": abs(by)}
        out.append(Figure(period, say, words, {CLIMATOLOGY: mean}, period, first, last, 2))
    return out


def _long(day: date) -> str:
    return f"{day.day} {day:%B %Y}"


def _where(lat: float, lon: float) -> str:
    return f"{abs(lat):.0f}° {'N' if lat >= 0 else 'S'}, {abs(lon):.0f}° {'E' if lon >= 0 else 'W'}"


def _open(known: Collection[str]) -> list[str]:
    """The events told of and not yet followed by how they ended."""
    began = {p.removesuffix("-began") for p in known if p.endswith("-began")}
    return sorted(began - {p.removesuffix("-ended") for p in known if p.endswith("-ended")})


def heatwaves(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    """The severe heatwaves over a million km²: one record once it is that, and one at its end,
    which may be that it joined another or that the final measurements no longer hold it. One that
    ended untold stays so."""
    newest = conn.execute(
        select(func.max(ocean_detection_day.c.day)).where(ocean_detection_day.c.baseline == series)
    ).scalar()
    if newest is None:
        raise LookupError(f"no heatwaves against {series} are held")
    of, told = ocean_event.c, _open(known)
    tellable = and_(
        of.kind == "marine_heatwave",
        of.status == "detected",
        of.severity_level >= SEVERE,
        of.area_km2 >= TOLD_KM2,
        of.started_on <= newest - SETTLED,
    )
    query = select(ocean_event).where(of.baseline == series, or_(tellable, of.event_id.in_(told)))
    out = []
    for event in conn.execute(query.order_by(of.started_on, of.event_id)).mappings():
        name, began, ended = event["event_id"], event["started_on"], event["ended_on"]
        over = ended is not None and ended <= newest - SETTLED
        less = event["severity_level"] < SEVERE or event["area_km2"] < TOLD_KM2
        gone = event["status"] != "detected" or (over and less)
        where = _where(event["lat"], event["lon"])
        words = {
            "began": _long(began),
            "ended": _long(ended) if over else "",
            "where": where,
            "area": event["area_km2"] / 1e6,
        }
        numbers = {"area_km2": event["area_km2"], "severity": event["severity_level"]}
        if name in told and (gone or over):
            say = "gone" if gone else "joined" if event["merged_into"] else "ended"
            title = {
                "gone": f"No severe marine heatwave near {where} after all",
                "joined": f"The marine heatwave near {where} has joined another",
                "ended": f"The marine heatwave near {where} has ended",
            }[say]
            words["title"] = title
            out.append(Figure(f"{name}-ended", say, words, numbers, "", began, ended))
        elif name not in told and not gone and not over:
            words["title"] = f"A severe marine heatwave near {where}"
            out.append(Figure(f"{name}-began", "began", words, numbers, "", began))
    return out


def _began(conn: Connection, source: str, period: str) -> date:
    """The first day the record of a beginning gave."""
    of = ocean_record.c
    query = select(of.period_start).where(of.source == source, of.period == period)
    return conn.execute(query).scalar_one()


def el_nino(conn: Connection, series: str, known: Collection[str]) -> list[Figure]:
    """One record when the central Pacific has been past the mark of an El Niño for some weeks,
    and one when it has been under it for as long. The first day is worked out anew each day and
    may move: while one is told of, no second is."""
    stands = products.current(built.bundles_dir(), series)
    if stands is None:
        raise LookupError(f"no {series} bundle is held")
    daily = dict(
        zip(map(date.fromisoformat, stands.data["dates"]), stands.data["series"]["nino34"])
    )
    days = sorted(daily)
    newest = days[-1]

    def mean(end: date) -> float:
        of = el_nino_product.recent_days([d for d in days if d <= end], end)
        return sum(daily[d] for d in of) / len(of)

    weeks = [mean(newest - timedelta(days=7 * k)) for k in range(NINO_WEEKS + 1)]
    told, mark = _open(known), el_nino_product.NINO_FROM
    words = {"mean": weeks[0], "mark": mark}
    numbers = {"mean": weeks[0], "day": newest.isoformat()}
    if told and max(weeks) < mark:
        began = _began(conn, series, f"{told[-1]}-began")
        words |= {"began": _long(began)}
        return [Figure(f"{told[-1]}-ended", "ended", words, numbers, "", began, newest)]
    if not told and min(weeks) >= mark:
        began = date.fromisoformat(stands.data["began"])
        # A second one may be given the first day of the one told of before it.
        key = newest if f"{began}-began" in known else began
        return [
            Figure(f"{key}-began", "began", words | {"began": _long(began)}, numbers, "", began)
        ]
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
