"""The product ``ocean-temperature`` (RFC-023) and its command: from 2020, each day's mean
temperature of the band, the Mediterranean and the Coral Sea box, and the mean anomaly of the band
and of each named sea. The year chart, the Pulse page and the products ``el-nino`` and ``seas`` read
them.

The values are worked out from the raw daily files, as the figures and the comparison record work
theirs out. A run reads only the days whose files are not those of the bundle that stands.
"""

from __future__ import annotations

import argparse
import json
import logging
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path
from typing import Callable, Sequence

import numpy as np

from . import cells, comparison, interactive_build as built, named_areas, products, series, watch
from .products import CheckFailed

ID = "ocean-temperature"
#: The file of a bundle that holds the newest day by latitude.
ZONAL_FILE = "zonal.json"
#: The first day of the product's history.
FIRST = date(2020, 1, 1)
AREAS = ("ocean", "med", "coral")
#: The areas whose anomaly is held, as ``{area}-anomaly``.
ANOMALIES = ("ocean", "peru", "med", "nino34", "carib")
#: Each series and the range it must lie in, in degrees.
RANGES = {
    "ocean": (10, 30),
    "ocean-error": (0, 5),
    "med": (10, 32),
    "coral": (15, 35),
    "ocean-anomaly": (-5, 5),
    "peru-anomaly": (-10, 10),
    "med-anomaly": (-8, 8),
    "nino34-anomaly": (-8, 8),
    "carib-anomaly": (-8, 8),
}

#: Each change of the method, as the page lists them.
CHANGES = (
    watch.Change(
        date=date(2026, 12, 30),
        from_version="region-mean-v1",
        to_version="region-mean-v2",
        what=(
            "Values outside the range NOAA's file declares valid are left out of every mean. On "
            "9 February 2026, 21 squares off eastern North America read 12 to 16 °C below usual, "
            "which NOAA's own file marks as impossible."
        ),
    ),
)

#: A day of the grid that the named seas and the Pacific take one day in four of: fixed, so that
#: the samples do not move as the twelve months do.
SAMPLED = date(2026, 1, 1)

#: The fact of the day's rank among the years of the record and of the product.
SINCE_1982 = "rank-since-1982"

Read = Callable[[Path, str], np.ndarray]


@dataclass(frozen=True)
class Known:
    """What a reader takes from the product: its revision and each series by day."""

    rev: str
    series: dict[str, dict[date, float]]
    #: The newest day's mean anomaly by two degrees of latitude, from the south: ``[[lat, mean]]``.
    zonal: list
    #: ``of_years``; ``None`` where the product was built without the comparison record.
    years: dict | None = None
    product: str = ID


def months_back(last: date) -> date:
    """The first day of the twelve months that end on ``last``."""
    after = last + timedelta(days=1)
    try:
        return after.replace(year=after.year - 1)
    except ValueError:
        return date(after.year - 1, 3, 1)


def sampled_days(held: Sequence[date], first: date) -> list[date]:
    """The days from ``first`` that are drawn: one in four of a fixed grid, the first and the
    last."""
    window = [d for d in sorted(held) if d >= first]
    taken = {d for d in window if (d - SAMPLED).days % 4 == 0}
    return sorted(taken | {window[0], window[-1]})


def method() -> dict:
    return {
        "page": 3,
        "zonal": 1,
        "years": 1,
        "version": series.METHOD_VERSION,
        "sums": built.METHOD_VERSION,
        "areas": named_areas.definitions(sorted({*AREAS, *ANOMALIES})),
    }


def _held_values(found: products.Published) -> dict[str, dict[date, float]]:
    days = [date.fromisoformat(d) for d in found.data["dates"]]
    return {name: dict(zip(days, values)) for name, values in found.data["series"].items()}


def _values(todo: list[built.Input], read: Read) -> dict[str, dict[date, float]]:
    sst, _, _ = built.series_of(todo, "sst", AREAS, read)
    anom, _, _ = built.series_of(todo, "anom", ANOMALIES, read)
    err, _, _ = built.series_of(todo, "err", ("ocean",), read)
    days = [i.day for i in todo]
    named = {**sst, **{f"{name}-anomaly": values for name, values in anom.items()}}
    named["ocean-error"] = err["ocean"]
    return {name: dict(zip(days, values)) for name, values in named.items()}


def stripes(daily: dict[date, float]) -> list:
    """Each year's mean of the days up to the newest one's day of the year, ``[[year, mean]]``. A
    new year has none until it holds enough days; until then each is its whole year's."""
    last = max(daily)
    years = sorted({d.year for d in daily})
    young = len(years) > 1 and sum(d.year == last.year for d in daily) < products.ENOUGH_DAYS
    upto = 366 if young else last.timetuple().tm_yday
    out = []
    for year in years:
        if young and year == last.year:
            continue
        early = [
            daily[d] for d in sorted(daily) if d.year == year and d.timetuple().tm_yday <= upto
        ]
        out.append([year, round(float(np.mean(early)), 3)])
    return out


def same_day(daily: dict[date, float]) -> list:
    """The newest day of the year in each year, the warmest first, ``[[year, value]]``."""
    last = max(daily)
    day = (last.month, min(last.day, 28) if last.month == 2 else last.day)
    found = [[d.year, round(daily[d], 3)] for d in sorted(daily) if (d.month, d.day) == day]
    return sorted(found, key=lambda pair: -pair[1])


def year_means(daily: dict[date, float]) -> list:
    """The mean of each year's days, ``[[year, mean]]``."""
    held: dict[int, list[float]] = {}
    for day in sorted(daily):
        held.setdefault(day.year, []).append(daily[day])
    return [[year, round(float(np.mean(values)), 4)] for year, values in sorted(held.items())]


def of_years(record: comparison.Record, own: dict[str, dict[date, float]]) -> dict:
    """What the years say, from the record before ``FIRST`` and the product's days from then."""
    whole = {
        name: record.series(name) | {d: round(v, 4) for d, v in own[name].items()}
        for name in comparison.TEMPERATURES
    }
    return {
        # A year with no day up to the newest one's has no mean; only a gap in the days makes one.
        "stripes": [[y, v] for y, v in stripes(whole["ocean"]) if np.isfinite(v)],
        "same-day": same_day(whole["ocean"]),
        "means": {name: year_means(values) for name, values in whole.items()},
    }


def zonal_of(anomaly: np.ndarray) -> list:
    """The mean anomaly of each two degrees of latitude from 60 S to 90 N less, from the south,
    each with the latitude of its middle."""
    out = []
    for row in range(120, 600, 8):
        band = np.zeros(anomaly.shape, bool)
        band[row : row + 8] = True
        out.append([float(built.LAT[row] + 0.875), built.mean_over(anomaly, band)])
    return out


def build(
    held: list[built.Input],
    out: Path,
    *,
    record: comparison.Record | None = None,
    read: Read | None = None,
) -> built.Bundle:
    """The bundle of the days of ``held`` from ``FIRST``; the one that stands where nothing it was
    built from has changed."""
    read = read or built.read_field
    span = [i for i in held if i.day >= FIRST]
    if not span or [i.day for i in span] != cells.day_list(FIRST, span[-1].day):
        raise CheckFailed(f"the days are not all held from {FIRST}")
    before = products.current(out, ID)
    known: dict[str, dict[date, float]] = {}
    of: dict[str, str] = {}
    if before:
        if before.data["last"] > span[-1].day.isoformat():
            raise CheckFailed(f"the newest day would go back from {before.data['last']}")
        if before.said()["method"] == products.method_of(method()):
            known = _held_values(before)
            of = {line["day"]: line["sha256"] for line in before.said()["inputs"]}
    changed = [i for i in span if of.get(i.day.isoformat()) != i.sha256]
    extra = {} if record is None else {"comparison": record.rev}
    if before and not changed and len(of) == len(span):
        if before.said().get("comparison") == extra.get("comparison"):
            return built.Bundle(ID, before.rev, before.folder, before.manifest, span)

    newest = span[-1]
    todo = changed if changed and changed[-1] is newest else [*changed, newest]
    sea = np.isfinite(read(newest.path, "sst"))
    band = int((sea & named_areas.BAND.rows(built.LAT)[:, None]).sum())
    if band != series.SEA_CELLS:
        raise CheckFailed(f"the band holds {band} sea cells, not {series.SEA_CELLS}")
    found = _values(todo, read)
    days = [i.day for i in span]
    values = {
        name: [found[name].get(day, known.get(name, {}).get(day)) for day in days]
        for name in RANGES
    }
    for name, (low, high) in RANGES.items():
        outside = [v for v in values[name] if v is None or not low <= v <= high]
        if outside:
            raise CheckFailed(f"{name} holds {outside[0]}, outside {low} to {high}")
    data = {
        "first": days[0].isoformat(),
        "last": days[-1].isoformat(),
        "dates": [day.isoformat() for day in days],
        "series": values,
        "preliminary": [i.day.isoformat() for i in span if i.state != "final"],
    }
    by_name = {name: dict(zip(days, values[name])) for name in RANGES}
    data["watch"] = watch.stored(_page(span, by_name, record))
    if record is not None:
        data["years"] = of_years(record, by_name)
    zonal = json.dumps(zonal_of(read(newest.path, "anom"))).encode("utf-8")
    return products.write_days(out, ID, method(), span, data, {ZONAL_FILE: zonal}, extra)


def _page(
    span: list[built.Input],
    held: dict[str, dict[date, float]],
    record: comparison.Record | None,
) -> watch.Stored:
    """What "What we watch" says of the product (``watch``)."""
    sst, anomaly, error = held["ocean"], held["ocean-anomaly"], held["ocean-error"]
    days = sorted(sst)
    day = days[-1]
    version = series.METHOD_VERSION
    usual = {d: round(sst[d] - anomaly[d], 3) for d in days}
    same = {d: sst[d] for d in days if (d.month, d.day) == (day.month, day.day)}
    facts = [
        watch.Fact(key="anomaly", value=anomaly[day], unit="degC", day=day),
        watch.Fact(key="usual", value=usual[day], unit="degC", day=day),
        watch.Fact(key="error", value=error[day], unit="degC", day=day),
    ]
    if day - timedelta(days=7) in sst:
        change = round(sst[day] - sst[day - timedelta(days=7)], 3)
        facts.append(watch.Fact(key="change-week", value=change, unit="degC", day=day))
    warmer = sum(value > sst[day] for value in same.values())
    facts.append(watch.Fact(key="rank-since-2020", value=1 + warmer, day=day))
    facts.append(watch.Fact(key="rank-of", value=len(same), unit="count", day=day))
    if record is not None:
        # The same day of each earlier year, from the record.
        earlier = [
            value
            for d, value in record.series("ocean").items()
            if (d.month, d.day) == (day.month, day.day) and d < FIRST
        ]
        if earlier:
            higher = warmer + sum(value > sst[day] for value in earlier)
            facts.append(
                watch.Fact(key=SINCE_1982, value=1 + higher, day=day, source=comparison.SOURCE)
            )
    marks = [
        watch.extreme("highest", "sst", sst),
        watch.extreme("furthest-above-usual", "anomaly", anomaly),
    ]
    before = watch.a_year_before(day)
    if before in sst:
        marks.append(watch.Mark(key="year-before", series="sst", value=sst[before], day=before))
    others = {d: v for d, v in same.items() if d != day}
    if others:
        marks.append(watch.extreme("next-warmest-same-day", "sst", others))
    fetched = watch.loaded(span)
    return watch.Stored(
        today=watch.Said(
            id=ID,
            question="How warm is the sea today?",
            value=sst[day],
            unit="degC",
            subject="the ocean from 60° S to 60° N",
            day=day,
            newest_input_day=day,
            last_loaded=fetched.date(),
            lag_days=0,
            preliminary=span[-1].state != "final",
            facts=facts,
            method_version=version,
            published_at=watch.now(),
        ),
        history=watch.History(
            series=[
                watch.Series(
                    key="sst",
                    name="Sea surface temperature",
                    choice="temperature",
                    unit="degC",
                    first=days[0],
                    values=[sst[d] for d in days],
                    usual=[usual[d] for d in days],
                    error=[error[d] for d in days],
                ),
                watch.Series(
                    key="anomaly",
                    name="Above or below usual",
                    choice="anomaly",
                    unit="degC",
                    first=days[0],
                    values=[anomaly[d] for d in days],
                ),
            ],
            preliminary=[i.day for i in span if i.state != "final"],
            marks=marks,
        ),
        map=None,
        citation=watch.citation(
            "Ocean temperature", "60° S to 60° N", version, day, fetched, f"{sst[day]:.2f} °C"
        ),
        method=watch.method(version, FIRST, (watch.NCEI, watch.ATBD), CHANGES),
        drawing=watch.LineDrawing(
            lines=[
                watch.monthly("sst", "Sea surface temperature", sst),
                watch.monthly("usual", "Usual for the day, 1971 to 2000", usual),
            ]
        ),
    )


def values(out: Path, held: list[built.Input]) -> Known:
    """The product's values for a reader of ``held``."""
    found = products.of_files(out, ID, method(), held)
    zonal = json.loads((found.folder / ZONAL_FILE).read_bytes())
    return Known(found.rev, _held_values(found), zonal, found.data.get("years"))


parse = products.parser(ID)


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    def made(root: Path, day: date) -> built.Bundle:
        held = built.inputs(root, day, 1)
        return build(held, built.bundles_dir(root), record=comparison.reading(root))

    return products.run_held(ID, log, made)
