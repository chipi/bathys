"""The product ``seas`` (RFC-023) and its command: from 2020, how far each named sea stands from its
usual, day by day, with what each sea is. The Pulse page and "What we watch" read it.

The daily anomalies are those of ``ocean-temperature``, which the manifest names. A range of usual
is not decided, so none is stated.
"""

from __future__ import annotations

import argparse
import logging
from dataclasses import dataclass
from datetime import date
from pathlib import Path

from . import interactive_build as built, named_areas, products, temperature, watch
from .products import CheckFailed

ID = "seas"
METHOD_VERSION = "seas-v1"
#: The first day of the product's history.
FIRST = date(2020, 1, 1)
#: Each sea as a reader names it, in the order the page lists them.
SEAS = {
    "carib": "The Caribbean",
    "med": "The Mediterranean",
    "peru": "The sea off Peru",
    "nino34": "The Niño 3.4 box",
    "ocean": "The ocean from 60° S to 60° N",
}
#: The seas one of which the product's number is of: the one furthest from its usual.
HEADLINE = ("carib", "med")


@dataclass(frozen=True)
class Known:
    """What a reader takes from the product: its revision and each sea's anomaly by day."""

    rev: str
    series: dict[str, dict[date, float]]
    product: str = ID


def method() -> dict:
    return {
        "version": METHOD_VERSION,
        "page": 3,
        "areas": named_areas.definitions(tuple(SEAS)),
    }


def build(held: list[built.Input], out: Path, temperatures: temperature.Known) -> built.Bundle:
    """The bundle through the newest day of ``held``, from the daily anomalies of
    ``temperatures``; the one that stands where nothing it was built from has changed."""
    span = [i for i in held if i.day >= FIRST]
    days = [i.day for i in span]
    series = {name: temperatures.series[f"{name}-anomaly"] for name in SEAS}
    if not days or any(d not in of for of in series.values() for d in days):
        raise CheckFailed(f"{temperatures.product} does not hold every day")
    extra = {"products": {temperatures.product: temperatures.rev}}
    before = products.current(out, ID)
    if before:
        if before.data["last"] > days[-1].isoformat():
            raise CheckFailed(f"the newest day would go back from {before.data['last']}")
        said = before.said()
        same = (
            said["method"] == products.method_of(method()) and said["products"] == extra["products"]
        )
        if same and [i["sha256"] for i in said["inputs"]] == [i.sha256 for i in span]:
            return built.Bundle(ID, before.rev, before.folder, before.manifest, span)
    data = {
        "first": days[0].isoformat(),
        "last": days[-1].isoformat(),
        "dates": [d.isoformat() for d in days],
        "series": {name: [of[d] for d in days] for name, of in series.items()},
        "preliminary": [i.day.isoformat() for i in span if i.state != "final"],
    }
    data["watch"] = watch.stored(_page(span, series))
    return products.write_days(out, ID, method(), span, data, None, extra)


def _page(span: list[built.Input], series: dict[str, dict[date, float]]) -> watch.Stored:
    """What "What we watch" says of the product (``watch``)."""
    days = [i.day for i in span]
    day = days[-1]
    furthest = max(HEADLINE, key=lambda name: abs(series[name][day]))
    fetched = watch.loaded(span)
    return watch.Stored(
        today=watch.Said(
            id=ID,
            question="How warm is each sea?",
            value=series[furthest][day],
            unit="degC",
            subject=SEAS[furthest],
            day=day,
            newest_input_day=day,
            last_loaded=fetched.date(),
            lag_days=0,
            preliminary=span[-1].state != "final",
            facts=[
                watch.Fact(key=name, value=series[name][day], unit="degC", day=day, subject=said)
                for name, said in SEAS.items()
            ],
            method_version=METHOD_VERSION,
            published_at=watch.now(),
        ),
        history=watch.History(
            series=[
                watch.Series(
                    key=name,
                    name=said,
                    choice="anomaly",
                    unit="degC",
                    first=days[0],
                    values=[series[name][d] for d in days],
                )
                for name, said in SEAS.items()
            ],
            preliminary=[i.day for i in span if i.state != "final"],
            marks=[watch.extreme("highest", name, series[name]) for name in SEAS],
        ),
        map=None,
        citation=watch.citation(
            "The seas",
            SEAS[furthest],
            METHOD_VERSION,
            day,
            fetched,
            watch.beside_usual(series[furthest][day]),
        ),
        method=watch.method(METHOD_VERSION, FIRST, (watch.NCEI, watch.ATBD)),
        drawing=watch.LineDrawing(
            lines=[
                watch.monthly(
                    name, said, {d: v for d, v in series[name].items() if d.year == day.year}
                )
                for name, said in SEAS.items()
            ]
        ),
    )


def values(out: Path, held: list[built.Input]) -> Known:
    """The product's values for a reader of ``held``, which ends where the product does."""
    found = products.of_files(out, ID, method(), held)
    if found.data["last"] != max(i.day for i in held).isoformat():
        raise LookupError(f"the {ID} bundle ends on {found.data['last']}; run {ID}")
    days = [date.fromisoformat(d) for d in found.data["dates"]]
    return Known(
        found.rev, {name: dict(zip(days, held_)) for name, held_ in found.data["series"].items()}
    )


parse = products.parser(ID)


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    def made(root: Path, day: date) -> built.Bundle:
        out = built.bundles_dir(root)
        held = built.inputs(root, day, 1)
        return build(held, out, temperature.values(out, held))

    return products.run_held(ID, log, made)
