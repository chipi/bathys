"""The product ``marine-heatwaves`` (RFC-023) and its command: from 2020 the share of the ocean
in a heatwave day by day against each baseline, and of the shown day, a week before the newest,
against 1982 to 2011, the map of the cells' categories with its shares by category and ocean. The
Pulse page and "What we watch" read them.

A year's shares are found again only when a file they are found from changes. The command refuses a
shown day or a share that the detection has not published.
"""

from __future__ import annotations

import argparse
import gzip
import logging
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path
from typing import Callable

import numpy as np

from . import cells, climatology, interactive_build as built, named_areas, products, series, watch
from .basins import region_name
from .products import CheckFailed

ID = "marine-heatwaves"
BASELINE = "1982-2011"
#: The second baseline, of whose heatwaves the share alone is held.
OTHER = "1991-2020"
#: The first day of the product's history.
FIRST = date(2020, 1, 1)
#: A heatwave is shown a week after its day, as the share's figure is (TA, route 1).
SHOWN_BACK = 7
#: The days before the shown one that are read, so that a spell's true start is held.
SPELL_BACK = 60
#: How far above its threshold's category a cell must be to have one (``cells.state_grid``).
MIN_GAP = 0.1
#: The map's box, from this longitude round the globe.
MAP_WEST, MAP_NORTH, MAP_SOUTH = 75.0, 60.0, -60.0
#: The byte of a land cell in the map's grid.
LAND = 255
OCEANS = ("pacific", "atlantic", "indian", "mediterranean", "caribbean")

LAT, LON = built.LAT, built.LON
WEIGHT = np.cos(np.radians(LAT))[:, None]
BAND = named_areas.BAND.rows(LAT)[:, None]

Read = Callable[[built.Input, str], np.ndarray]


@dataclass(frozen=True)
class Known:
    """What a reader takes from the product: its revision, the share by day from 2020 and the
    shown day as ``of_day`` gives it."""

    rev: str
    shares: dict[str, float]
    day: tuple[dict, np.ndarray]
    #: ``yearly``; ``None`` where the product was built without the comparison record.
    yearly: list | None = None
    product: str = ID


def ocean_of(sea: np.ndarray) -> np.ndarray:
    """Each cell's ocean as an index of ``OCEANS``, -1 for none, by blocks of one degree."""
    parts = (
        ("Mediterranean", 3),
        ("Caribbean", 4),
        ("Pacific", 0),
        ("Atlantic", 1),
        ("Indian", 2),
        ("Arabian", 2),
        ("Bay of Bengal", 2),
        ("Red Sea", 2),
        ("Persian", 2),
        ("Japan", 0),
        ("Okhotsk", 0),
        ("China", 0),
        ("North Sea", 1),
        ("Gulf of Mexico", 1),
    )
    out = np.full(sea.shape, -1, np.int8)
    signed = (LON + 180) % 360 - 180
    for r in range(0, len(LAT), 4):
        for c in range(0, len(LON), 4):
            name = region_name(float(signed[c + 1]), float(LAT[r + 1])) or ""
            out[r : r + 4, c : c + 4] = next((k for part, k in parts if part in name), -1)
    return out


def share_of(flagged: np.ndarray, sea: np.ndarray, within: np.ndarray) -> float:
    """The area of ``flagged`` cells in per cent of the sea of ``within``."""
    weight = np.broadcast_to(WEIGHT, sea.shape)
    whole = weight[sea & within].sum()
    return float(weight[flagged & sea & within].sum() / whole * 100) if whole else 0.0


def map_grid(state: np.ndarray, sea: np.ndarray) -> np.ndarray:
    """The day's categories in the map's box, rows from the north: 0 no heatwave, 1 to 4, and
    ``LAND``. The page smooths each class's share and cuts it at a half, so the cells stay true."""
    out = np.where((state >= 1) & (state <= 4), state, np.where(state > 0, 1, 0)).astype(np.uint8)
    out[~sea] = LAND
    rows = (LAT > MAP_SOUTH) & (LAT < MAP_NORTH)
    return np.roll(out[rows][::-1], -int(MAP_WEST * 4), axis=1)


def share_days(held: dict[date, built.Input], year: int) -> list[date]:
    """The days a year's shares are worked out from: the year's and a margin each side, as far as
    days are held."""
    first = max(date(year, 1, 1) - timedelta(days=SPELL_BACK), min(held))
    last = min(date(year + 1, 1, 30), max(held))
    return cells.day_list(first, last)


#: Days of flags multiplied at once in ``year_shares``.
ROWS = 32


def year_shares(
    root: Path, held: dict[date, built.Input], year: int, thr: cells.Thresholds
) -> dict[str, float]:
    """The share of each held day of a year, from the days of ``share_days``."""
    days = share_days(held, year)
    lines = {
        day: {"file": held[day].path.name, "sha256": held[day].sha256, "state": held[day].state}
        for day in days
    }
    packed = climatology.read_sst(held[days[0]].path, days[0])
    inp = cells.Inputs(root=root, days=days, sea=packed != -999, lines=lines)
    flags = cells.flags(inp, thr)
    weight = np.broadcast_to(WEIGHT, inp.sea.shape)[inp.sea]
    within = np.broadcast_to(BAND, inp.sea.shape)[inp.sea]
    weight = np.where(within, weight, 0)
    # A row block at a time: ``flags @ weight`` casts the whole bool matrix to float64 first, a copy
    # eight times its size (about 2.4 GB for a year of the sea).
    values = np.concatenate(
        [part @ weight for part in np.array_split(flags, -(-len(flags) // ROWS))]
    )
    values = values / weight.sum() * 100
    return {d.isoformat(): round(float(v), 4) for d, v in zip(days, values) if d.year == year}


def of_day(
    by_day: dict[date, built.Input],
    shown: date,
    last: date,
    thr: cells.Thresholds,
    root: Path,
    sea: np.ndarray,
    read: Read,
) -> tuple[dict, np.ndarray, np.ndarray]:
    """``(said, grid, state)`` of the shown day: its share of the ocean in all and by category and
    by ocean, the Pulse map's grid and the cells' states (``cells.state_grid``)."""
    days = cells.day_list(shown - timedelta(days=SPELL_BACK), last)
    lines = {d: {"file": by_day[d].path.name, "sha256": by_day[d].sha256} for d in days}
    inp = cells.Inputs(root=root, days=days, sea=sea, lines=lines)
    flags = cells.flags(inp, thr)
    mean, p90 = thr.day(shown)
    at = days.index(shown)
    state = cells.state_grid(flags[at], read(by_day[shown], "sst"), mean, p90, sea, MIN_GAP)
    total = share_of(state > 0, sea, BAND)
    cats = {
        "1": share_of((state == 1) | (state > 4), sea, BAND),
        "2": share_of(state == 2, sea, BAND),
        "3": share_of(state == 3, sea, BAND),
        "4": share_of(state == 4, sea, BAND),
    }
    oceans = []
    which = ocean_of(sea)
    for k, key in enumerate(OCEANS):
        within = BAND & (which == k)
        oceans.append(
            {
                "key": key,
                "all": round(share_of(state > 0, sea, within), 2),
                "strong": round(share_of((state >= 2) & (state <= 4), sea, within), 2),
            }
        )
    said = {
        "share": {"all": round(total, 4), **{k: round(v, 2) for k, v in cats.items()}},
        "oceans": oceans,
    }
    return said, map_grid(state, sea), state


#: The small map's edges: from 20 E round the globe, 78 N to 78 S.
SMALL_WEST, SMALL_NORTH = 20.0, 78.0
#: The categories of ``state_grid`` by their words.
CATEGORIES = ("moderate", "strong", "severe", "extreme")


def yearly(daily: dict[str, float], shown: date) -> list:
    """Each year's mean share through ``shown``, ``[[year, mean, days]]``; a new year has none until
    it holds enough days."""
    held: dict[int, list[float]] = {}
    for day, value in daily.items():
        if day <= shown.isoformat():
            held.setdefault(int(day[:4]), []).append(value)
    if len(held) > 1 and len(held[max(held)]) < products.ENOUGH_DAYS:
        del held[max(held)]
    return [[y, round(float(np.mean(v)), 2), len(v)] for y, v in sorted(held.items())]


def small_grid(state: np.ndarray, sea: np.ndarray) -> np.ndarray:
    """The shown day's categories for the small map, rows from the north, classed as
    ``map_grid`` classes them."""
    out = np.where((state >= 1) & (state <= 4), state, np.where(state > 0, 1, 0)).astype(np.uint8)
    out[~sea] = LAND
    rows = np.abs(LAT) < SMALL_NORTH
    return np.roll(out[rows][::-1], -int(SMALL_WEST * 4), axis=1)


def method(thr: cells.Thresholds, other: cells.Thresholds) -> dict:
    return {
        "page": 3,
        "years": 1,
        "thresholds-1991-2020": other.evidence_name,
        "version": climatology.METHOD_VERSION,
        "sums": built.METHOD_VERSION,
        "baseline": BASELINE,
        "thresholds": thr.evidence_name,
        "min-gap": MIN_GAP,
        "areas": named_areas.definitions(("ocean",))
        | {"naming-seas": [list(box) for box in named_areas.NAMING_SEAS]},
    }


def build(
    held: list[built.Input],
    out: Path,
    root: Path,
    *,
    detection=None,
    strong_areas: int | None = None,
    read: Read | None = None,
    record=None,
) -> built.Bundle:
    """The bundle through the newest day of ``held``; the one that stands where nothing it was
    built from has changed. ``detection`` is what the detection publishes
    (``pulse_build.Published``) and ``strong_areas`` how many strong areas it has open."""
    read = read or (lambda item, variable: built.read_field(item.path, variable))
    first = FIRST - timedelta(days=SPELL_BACK)
    span = [i for i in held if i.day >= first]
    whole = span and span[-1].day >= FIRST
    if not whole or [i.day for i in span] != cells.day_list(first, span[-1].day):
        raise CheckFailed(f"the days are not all held from {first}")
    thr, other = cells.thresholds(root, BASELINE), cells.thresholds(root, OTHER)
    by_day = {i.day: i for i in span}
    last = span[-1].day
    shown = last - timedelta(days=SHOWN_BACK)
    extra = {}
    if detection is not None:
        extra["detection"] = {
            "strong-areas": strong_areas,
            "evidence": [{"file": name, "sha256": sha} for name, sha in detection.evidence],
        }
    if record is not None:
        extra["comparison"] = record.rev
    before = products.current(out, ID)
    kept: dict = {}
    if before:
        if before.data["last"] > last.isoformat():
            raise CheckFailed(f"the newest day would go back from {before.data['last']}")
        said = before.said()
        if said["method"] == products.method_of(method(thr, other)):
            kept = before.data
            of = {line["day"]: line["sha256"] for line in said["inputs"]}
            same = of == {i.day.isoformat(): i.sha256 for i in span}
            if same and all(said.get(k) == extra.get(k) for k in ("detection", "comparison")):
                return built.Bundle(ID, before.rev, before.folder, before.manifest, span)

    years: dict[str, str] = {}
    of_baseline: dict[str, dict[str, float]] = {BASELINE: {}, OTHER: {}}
    for year in range(FIRST.year, last.year + 1):
        key = products.files_key(by_day, share_days(by_day, year))
        years[str(year)] = key
        for baseline, thresholds in ((BASELINE, thr), (OTHER, other)):
            if kept.get("years", {}).get(str(year)) == key:
                held_before = zip(kept["dates"], kept[f"shares-{baseline}"])
                found = {d: v for d, v in held_before if d.startswith(f"{year}-")}
            else:
                found = year_shares(root, by_day, year, thresholds)
            of_baseline[baseline] |= found

    sea = np.isfinite(read(by_day[last], "sst"))
    band = int((sea & named_areas.BAND.rows(LAT)[:, None]).sum())
    if band != series.SEA_CELLS:
        raise CheckFailed(f"the band holds {band} sea cells, not {series.SEA_CELLS}")
    said_of_day, grid, state = of_day(by_day, shown, last, thr, root, sea, read)
    dates = [d.isoformat() for d in cells.day_list(FIRST, last)]
    values = {name: [found.get(d) for d in dates] for name, found in of_baseline.items()}
    for of_name in values.values():
        outside = [v for v in of_name if v is None or not 0 <= v <= 100]
        if outside:
            raise CheckFailed(f"the share holds {outside[0]}")
    of_map = said_of_day["share"]["all"]
    of_series = of_baseline[BASELINE].get(shown.isoformat())
    if of_series is None or abs(of_map - of_series) > 0.01:
        raise CheckFailed(
            f"the share of the shown day is {of_map} by its map and {of_series} by its year"
        )
    if detection is not None:
        if detection.share_on != shown or abs(detection.share - of_map) > 0.01:
            raise CheckFailed(
                f"the detection publishes {detection.share} of {detection.share_on}, not "
                f"{of_map} of {shown}; run heatwave-detect"
            )
    small = small_grid(state, sea)
    data = {
        "first": dates[0],
        "last": dates[-1],
        "shown": shown.isoformat(),
        "dates": dates,
        **{f"shares-{name}": of_name for name, of_name in values.items()},
        "years": years,
        **said_of_day,
        "map": {"columns": grid.shape[1], "rows": grid.shape[0]},
        "preliminary": [i.day.isoformat() for i in span if i.day >= FIRST and i.state != "final"],
    }
    if record is not None:
        then = {d.isoformat(): v for d, v in record.series("share").items()}
        data["yearly"] = yearly(then | of_baseline[BASELINE], shown)
    data["watch"] = watch.stored(_page(span, shown, of_baseline, said_of_day, small, strong_areas))
    packed = {
        f"frames-{shown.year}.bin.gz": grid,
        watch.MAP_FILE: small,
    }
    files = {
        name: gzip.compress(array.tobytes(), compresslevel=9, mtime=0)
        for name, array in packed.items()
    }
    return products.write_days(out, ID, method(thr, other), span, data, files, extra)


def _page(
    span: list[built.Input],
    shown: date,
    of_baseline: dict[str, dict[str, float]],
    of_shown: dict,
    small: np.ndarray,
    strong_areas: int | None,
) -> watch.Stored:
    """What "What we watch" says of the product (``watch``): the shares through the shown day."""
    last = span[-1]
    version = climatology.METHOD_VERSION
    shares = {
        name: {date.fromisoformat(d): v for d, v in found.items() if FIRST.isoformat() <= d}
        for name, found in of_baseline.items()
    }
    shares = {name: {d: v for d, v in held.items() if d <= shown} for name, held in shares.items()}
    facts = [
        watch.Fact(key=word, value=of_shown["share"][str(code)], unit="%", day=shown)
        for code, word in enumerate(CATEGORIES, 1)
    ]
    facts.append(watch.Fact(key="share-1991-2020", value=shares[OTHER][shown], unit="%", day=shown))
    if strong_areas is not None:
        facts.append(watch.Fact(key="strong-areas", value=strong_areas, unit="count", day=shown))
    history, marks = [], []
    for name, held in shares.items():
        key = f"share-{name}"
        history.append(
            watch.Series(
                key=key,
                name=f"Share of the ocean in a heatwave, against {name.replace('-', ' to ')}",
                choice=name,
                unit="%",
                first=FIRST,
                values=[held[d] for d in sorted(held)],
            )
        )
        marks.append(watch.extreme("highest", key, held))
        marks.append(watch.extreme("lowest", key, held, min))
        before = watch.a_year_before(shown)
        if before in held:
            marks.append(watch.Mark(key="year-before", series=key, value=held[before], day=before))
    fetched = watch.loaded(span)
    of_map = watch.SmallMap(
        columns=small.shape[1],
        rows=small.shape[0],
        west=SMALL_WEST,
        north=SMALL_NORTH,
        south=-SMALL_NORTH,
        day=shown,
        classes=[watch.MapClass(code=c, word=w) for c, w in enumerate(CATEGORIES, 1)],
        sentence=f"The sea in a marine heatwave on {watch.long_day(shown)}, by strength.",
    )
    return watch.Stored(
        today=watch.Said(
            id=ID,
            question="Where is the sea unusually hot?",
            value=of_shown["share"]["all"],
            unit="%",
            subject="the ocean from 60° S to 60° N",
            day=shown,
            newest_input_day=last.day,
            last_loaded=fetched.date(),
            lag_days=SHOWN_BACK,
            preliminary=any(i.state != "final" for i in span if i.day >= shown),
            facts=facts,
            method_version=version,
            published_at=watch.now(),
        ),
        history=watch.History(
            series=history,
            preliminary=[i.day for i in span if FIRST <= i.day <= shown and i.state != "final"],
            marks=marks,
        ),
        map=of_map,
        citation=watch.citation(
            "Marine heatwaves",
            "share of the ocean 60° S to 60° N against 1982 to 2011",
            version,
            shown,
            fetched,
            f"{of_shown['share']['all']:.1f}% of the ocean",
            source=watch.HEATWAVE_SOURCE,
        ),
        method=watch.method(version, FIRST, (watch.HOBDAY_2016, watch.HOBDAY_2018, watch.NCEI)),
        drawing=watch.MapDrawing(info=of_map),
    )


def values(out: Path, root: Path, held: list[built.Input]) -> Known:
    """The product's values for a reader of ``held``, whose newest day is the product's."""
    method_now = method(cells.thresholds(root, BASELINE), cells.thresholds(root, OTHER))
    found = products.of_files(out, ID, method_now, held)
    data = found.data
    if data["last"] != max(i.day for i in held).isoformat():
        raise LookupError(f"the {ID} bundle ends on {data['last']}; run {ID}")
    shown = date.fromisoformat(data["shown"])
    body = gzip.decompress((found.folder / f"frames-{shown.year}.bin.gz").read_bytes())
    grid = np.frombuffer(body, np.uint8).reshape(data["map"]["rows"], data["map"]["columns"])
    return Known(
        found.rev,
        dict(zip(data["dates"], data[f"shares-{BASELINE}"])),
        ({"share": data["share"], "oceans": data["oceans"]}, grid),
        data.get("yearly"),
    )


parse = products.parser(ID)


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    from podcast_scraper.db.engines import rw_engine

    from . import comparison, pulse_build

    def made(root: Path, day: date) -> built.Bundle:
        with rw_engine().connect() as conn:
            events, published = pulse_build.open_events(conn)
        return build(
            built.inputs(root, day, 1),
            built.bundles_dir(root),
            root,
            detection=published,
            strong_areas=len(events),
            record=comparison.reading(root),
        )

    return products.run_held(ID, log, made, baseline=BASELINE)
