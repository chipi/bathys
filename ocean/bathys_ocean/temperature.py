"""The product ``ocean-temperature`` (RFC-023) and its command: from 2020, each day's mean
temperature of the band, the Mediterranean and the Coral Sea box, and the mean anomaly of the band
and of each named sea. The year chart, the Pulse page and the products ``el-nino`` and ``seas`` read
them.

The values are worked out from the raw daily files, as the figures and the comparison record work
theirs out. A run reads only the days whose files are not those of the bundle that stands.
"""

from __future__ import annotations

import argparse
import logging
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path
from typing import Callable

import numpy as np

from . import bundles, cells, interactive_build as built, named_areas, series, watch
from .bundles import CheckFailed

ID = "ocean-temperature"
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
            "Values outside the range NOAA's file declares valid are left out of every mean, as on "
            "9 February 2026, when 21 cells off eastern North America held an anomaly of -12 to "
            "-16 degrees."
        ),
    ),
)

Read = Callable[[Path, str], np.ndarray]


@dataclass(frozen=True)
class Known:
    """What a reader takes from the product: its revision and each series by day."""

    rev: str
    series: dict[str, dict[date, float]]
    product: str = ID


def method() -> dict:
    return {
        "page": 1,
        "version": series.METHOD_VERSION,
        "sums": built.METHOD_VERSION,
        "areas": named_areas.definitions(sorted({*AREAS, *ANOMALIES})),
    }


def _held_values(found: bundles.Published) -> dict[str, dict[date, float]]:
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


def build(held: list[built.Input], out: Path, *, read: Read | None = None) -> built.Bundle:
    """The bundle of the days of ``held`` from ``FIRST``; the one that stands where nothing it was
    built from has changed."""
    read = read or built.read_field
    span = [i for i in held if i.day >= FIRST]
    if not span or [i.day for i in span] != cells.day_list(FIRST, span[-1].day):
        raise CheckFailed(f"the days are not all held from {FIRST}")
    before = bundles.current(out, ID)
    known: dict[str, dict[date, float]] = {}
    of: dict[str, str] = {}
    if before:
        if before.data["last"] > span[-1].day.isoformat():
            raise CheckFailed(f"the newest day would go back from {before.data['last']}")
        if before.said()["method"] == bundles.method_of(method()):
            known = _held_values(before)
            of = {line["day"]: line["sha256"] for line in before.said()["inputs"]}
    changed = [i for i in span if of.get(i.day.isoformat()) != i.sha256]
    if before and not changed and len(of) == len(span):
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
    data["watch"] = watch.stored(_page(span, by_name))
    return bundles.write(out, ID, method(), span, data)


def _page(span: list[built.Input], held: dict[str, dict[date, float]]) -> watch.Stored:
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
        citation=watch.citation("Ocean temperature", "60° S to 60° N", version, day, fetched),
        method=watch.method(version, FIRST, CHANGES),
    )


def values(out: Path, held: list[built.Input]) -> Known:
    """The product's values for a reader of ``held``."""
    found = bundles.of_files(out, ID, method(), held)
    return Known(found.rev, _held_values(found))


parse = bundles.parser(ID)


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    def made(root: Path, day: date) -> built.Bundle:
        return build(built.inputs(root, day, 1), built.bundles_dir(root))

    return bundles.run(ID, log, made)
