"""The data of the Pulse page (RFC-022): one bundle a day beside the figures' own, served by their
routes.

``data.json`` holds every number the page says; the frames file of the shown day's year holds the
day's heatwave categories as one grid, a byte a cell, which the page paints over a relief picture.
The heatwaves are found by the site's own method against 1982 to 2011 (``cells``); how much warmer
than usual is the daily files' own ``anom``, against 1971 to 2000.

The yearly and daily shares since 1982 take minutes to find, so they are kept in ``shares.json``,
and the daily temperatures in ``sst.json``, each year beside a digest of the files it was found
from. A year is found again when that digest is another one, and while it can still change.

The manifest names everything a bundle was read from: the daily files, the threshold set, the areas,
the kept years, the detection's evidence and the events listed. The revision is its digest.
"""

from __future__ import annotations

import gzip
import hashlib
import json
from dataclasses import dataclass
from datetime import date, timedelta
from functools import cache
from pathlib import Path
from typing import Callable, Sequence

import numpy as np
from scipy import ndimage

from . import cells, climatology, dayfile, interactive_build as built, named_areas
from .basins import region_name

ID = "pulse"
BASELINE = "1982-2011"
#: A heatwave is shown a week after its day, as the share's figure is (TA, route 1).
SHOWN_BACK = 7
#: The days before the shown one that are read, so that a spell's true start is held.
SPELL_BACK = 60
#: NOAA's threshold of an El Niño, asked of the mean of the last thirteen weeks in its own box.
NINO_FROM = 0.5
NINO_DAYS = 91
#: The days a year must hold before its stripe and its share so far are drawn.
ENOUGH_DAYS = 30
#: A day of the grid that the five seas and the Pacific take one day in four of: fixed, so that the
#: samples do not move as the twelve months do.
SAMPLED = date(2026, 1, 1)
#: The map's box, from this longitude round the globe.
MAP_WEST, MAP_NORTH, MAP_SOUTH = 75.0, 60.0, -60.0
#: The byte of a land cell in the map's grid.
LAND = 255
SEAS = ("peru", "nino34", "carib", "med", "ocean")
OCEANS = ("pacific", "atlantic", "indian", "mediterranean", "caribbean")
#: The named areas the page's numbers are taken over.
AREAS = ("ocean", "peru", "med", "nino34", "carib", "equator-pacific")

LAT, LON = built.LAT, built.LON
WEIGHT = np.cos(np.radians(LAT))[:, None]
BAND = named_areas.BAND.rows(LAT)[:, None]

Read = Callable[[built.Input, str], np.ndarray]


@dataclass(frozen=True)
class Published:
    """What the site says now, which the bundle has to agree with: the day its open heatwaves
    stand on, and the share of the ocean with the day of that share."""

    open_on: date | None
    share_on: date | None
    share: float | None
    #: The name and SHA-256 of each evidence record the share and the events were read from.
    evidence: tuple[tuple[str, str], ...] = ()


class Mismatch(LookupError):
    """The day files and the detected heatwaves do not speak of the same day."""


def check_published(data: dict, published: Published) -> None:
    """Refuses a bundle whose map would stand beside another day's heatwaves: the detection has
    not run, or failed, since the newest days were loaded."""
    shown = data["shown"]
    for what, day in (("open heatwaves", published.open_on), ("share", published.share_on)):
        if day is None or day.isoformat() != shown:
            raise Mismatch(
                f"the map is of {shown} and the published {what} of {day}; run heatwave-detect"
            )
    if published.share is None or abs(published.share - data["share"]["all"]) > 0.01:
        raise Mismatch(
            f"the share of {shown} is {data['share']['all']} here and {published.share} "
            "as published; run heatwave-detect"
        )


def read_day(item: built.Input, variable: str) -> np.ndarray:
    return built.read_field(item.path, variable)


def areas(sea: np.ndarray) -> dict[str, np.ndarray]:
    return built.areas(sea, ("peru", "med", "ocean", "nino34", "carib"))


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


def share_days(held: dict[date, built.Input], year: int) -> list[date]:
    """The days a year's shares are worked out from: the year's and a margin each side, as far as
    days are held."""
    first = max(date(year, 1, 1) - timedelta(days=SPELL_BACK), min(held))
    last = min(date(year + 1, 1, 30), max(held))
    return cells.day_list(first, last)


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
    values = flags @ weight / weight.sum() * 100
    return {d.isoformat(): round(float(v), 4) for d, v in zip(days, values) if d.year == year}


def shares(
    held: dict[date, built.Input],
    cache: Path,
    stamp: str,
    of_year: Callable[[int], dict[str, float]],
    reads: Callable[[int], list[date]] | None = None,
) -> dict[str, float]:
    """The value of every held day, the earlier years from ``cache``: a year is found again while
    a day of it is missing there, when the files it is read from, ``reads`` of the year or else its
    own days', are not those it was found from, and while it is within a year and more of the newest
    one."""
    try:
        kept = json.loads(cache.read_bytes())
    except (OSError, ValueError):
        kept = {}
    same = kept.get("stamp") == stamp
    have = kept.get("days", {}) if same else {}
    found_from = kept.get("inputs", {}) if same else {}
    newest = max(held)
    for year in range(min(held).year, newest.year + 1):
        days = sorted(d for d in held if d.year == year)
        key = _files_key(held, reads(year) if reads else days)
        settled = (newest - max(days)).days > 400
        unchanged = found_from.get(str(year)) == key
        if settled and unchanged and all(d.isoformat() in have for d in days):
            continue
        have = {d: v for d, v in have.items() if not d.startswith(f"{year}-")} | of_year(year)
        found_from[str(year)] = key
        cache.parent.mkdir(parents=True, exist_ok=True)
        body = {"stamp": stamp, "inputs": found_from, "days": have}
        dayfile._publish(cache.parent, cache.name, json.dumps(body).encode("utf-8"))
    return have


def _files_key(held: dict[date, built.Input], days: Sequence[date]) -> str:
    """The digest of the daily files of ``days``."""
    lines = "".join(f"{day.isoformat()} {held[day].sha256}\n" for day in days)
    return hashlib.sha256(lines.encode("utf-8")).hexdigest()


def _digest(value: object) -> str:
    return hashlib.sha256(json.dumps(value, sort_keys=True).encode("utf-8")).hexdigest()


def year_sst(held: dict[date, built.Input], year: int, read: Read = read_day) -> dict[str, float]:
    """The ocean's mean temperature, 60 N to 60 S, on each held day of a year."""
    days = sorted(d for d in held if d.year == year)
    first = read(held[days[0]], "sst")
    area = built.areas(np.isfinite(first), ("ocean",))["ocean"]
    return {d.isoformat(): round(_mean(read(held[d], "sst"), area), 4) for d in days}


def pacific(
    by_day: dict[date, built.Input], days: Sequence[date], thr: cells.Thresholds, read: Read
) -> dict:
    """The Pacific along the Equator, from 120 E to the American coast, a column a degree and a row
    for each of ``days``: tenths of a degree from the 1982 to 2011 mean of the day, lightly
    smoothed, null over land."""
    box = named_areas.EQUATOR_PACIFIC
    rows, cols = box.rows(LAT), box.cols(LON)
    taken = []
    for day in days:
        part = (read(by_day[day], "sst") - thr.day(day)[0])[np.ix_(rows, cols)]
        held = np.isfinite(part)
        count = held.sum(axis=0)
        total = np.where(held, part, 0).sum(axis=0)
        taken.append(np.where(count > 0, total / np.maximum(count, 1), np.nan))
    field = np.array(taken)
    sea = np.isfinite(field)

    def smoothed(a: np.ndarray) -> np.ndarray:
        return ndimage.gaussian_filter(a.astype("f4"), (1.1, 5))

    wet = smoothed(sea)
    even = smoothed(np.where(sea, field, 0)) / np.maximum(wet, 0.05)
    # Four cells of a quarter degree to a column.
    wide = field.shape[1] // 4
    values = []
    for row, land in zip(even, ~sea):
        for c in range(wide):
            cut = slice(c * 4, c * 4 + 4)
            values.append(None if land[cut].sum() > 2 else int(round(float(row[cut].mean()) * 10)))
    return {
        "west": box.west,
        "east": box.east,
        "columns": wide,
        "days": [d.isoformat() for d in days],
        "values": values,
    }


def map_grid(state: np.ndarray, sea: np.ndarray) -> np.ndarray:
    """The day's categories in the map's box, rows from the north: 0 no heatwave, 1 to 4, and
    ``LAND``. The page smooths each class's share and cuts it at a half, so the cells stay true."""
    out = np.where((state >= 1) & (state <= 4), state, np.where(state > 0, 1, 0)).astype(np.uint8)
    out[~sea] = LAND
    rows = (LAT > MAP_SOUTH) & (LAT < MAP_NORTH)
    return np.roll(out[rows][::-1], -int(MAP_WEST * 4), axis=1)


def _mean(field: np.ndarray, area: np.ndarray) -> float:
    value = built.mean_over(field, area)
    if value is None:
        raise ValueError("an area of the page holds no value")
    return value


def _thinned(days: Sequence[date], step: int) -> list[date]:
    """Every ``step``-th day from the first, and the last."""
    return sorted(set(days[::step]) | {days[-1]}) if days else []


def months_back(last: date) -> date:
    """The first day of the twelve months that end on ``last``."""
    after = last + timedelta(days=1)
    try:
        return after.replace(year=after.year - 1)
    except ValueError:
        return date(after.year - 1, 3, 1)


def nino_began(held: Sequence[date], last: date, mean_of: Callable[[date], float]) -> date | None:
    """The first day of the El Niño under way on ``last``, ``None`` where none is: the earliest
    end, going back week by week, of an unbroken run of thirteen-week means at the threshold."""

    def under_way(end: date) -> bool:
        weeks = [d for d in held if 0 <= (end - d).days < NINO_DAYS][::4]
        return bool(weeks) and float(np.mean([mean_of(d) for d in weeks])) >= NINO_FROM

    if not under_way(last):
        return None
    first = last
    while under_way(first - timedelta(days=7)):
        first -= timedelta(days=7)
    return first


def _event(event: dict, first: date) -> dict:
    series = [
        (d["day"], round(d["area_km2"]))
        for d in event["days"]
        if d["day"] >= first.isoformat() and d["area_km2"]
    ]
    return {
        "id": event["id"],
        "name": event["region_name"],
        "lon": event["lon"],
        "lat": event["lat"],
        "severity": event["severity_level"],
        "days": event["day_count"],
        "since": event["since"],
        "area": event["area_km2"],
        "series": _thinned(series, 3),
    }


def open_events(conn) -> tuple[list[dict], Published]:
    """The strong heatwave areas that are open, each with the size of its area day by day, as the
    pages' own route lists them; with the day they stand on and the share the site publishes."""
    from sqlalchemy import select

    from .event_list import _list
    from .series_routes import _share
    from .tables import ocean_event_day as of_day

    answer = _list(conn, BASELINE, "open", None, None)
    listed = answer.model_dump(mode="json")["events"]
    used: dict = {}
    share = _share(conn, BASELINE, used)
    published = Published(
        open_on=answer.open_on,
        share_on=share[0].as_of if share else None,
        share=share[0].value if share else None,
        evidence=tuple(
            sorted({(e.file_name, e.sha256) for e in [*used.values(), *answer.evidence]})
        ),
    )
    days: dict[str, list] = {}
    rows = conn.execute(
        select(of_day.c.event_id, of_day.c.day, of_day.c.area_km2)
        .where(of_day.c.event_id.in_([e["id"] for e in listed]))
        .order_by(of_day.c.day)
    )
    for event_id, day, area in rows:
        days.setdefault(event_id, []).append({"day": day.isoformat(), "area_km2": area})
    return [{**e, "days": days.get(e["id"], [])} for e in listed], published


def facts(
    held: list[built.Input],
    events: Sequence[dict],
    daily_share: dict[str, float],
    daily_sst: dict[str, float],
    thr: cells.Thresholds,
    root: Path,
    read: Read = read_day,
    given: dict | None = None,
) -> tuple[dict, np.ndarray]:
    """``(data, map)``: what the page says and the grid it paints. ``given`` is what products hold,
    taken in place of working it out here."""
    given = given or {}
    by_day = {item.day: item for item in held}
    last = max(by_day)
    shown = last - timedelta(days=SHOWN_BACK)
    year = last.year

    newest = by_day[last]
    anom = read(newest, "anom")
    # The mask of the temperature, which the thresholds share; the anomaly's differs under ice.
    sea = np.isfinite(read(newest, "sst"))
    taken = areas(sea)

    # The heatwaves of the shown day.
    days = cells.day_list(shown - timedelta(days=SPELL_BACK), last)
    lines = {d: {"file": by_day[d].path.name, "sha256": by_day[d].sha256} for d in days}
    inp = cells.Inputs(root=root, days=days, sea=sea, lines=lines)
    flags = cells.flags(inp, thr)
    mean, p90 = thr.day(shown)
    at = days.index(shown)
    state = cells.state_grid(flags[at], read(by_day[shown], "sst"), mean, p90, sea, 0.1)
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

    # Two degrees of latitude to a point, from the south.
    zonal = []
    for r in range(120, 600, 8):
        band = np.zeros(sea.shape, bool)
        band[r : r + 8] = True
        zonal.append([float(LAT[r] + 0.875), _mean(anom, band)])

    # The five seas through the twelve months to the newest day, one day in four and the last.
    first_day = months_back(last)
    window = [d for d in sorted(by_day) if d >= first_day]
    sea_days = sorted({d for d in window if (d - SAMPLED).days % 4 == 0} | {window[0], window[-1]})
    seas: dict[str, list[float]] = {name: [] for name in SEAS}
    for day in sea_days:
        field = read(by_day[day], "anom")
        for name in SEAS:
            seas[name].append(_mean(field, taken[name]))

    # Whether an El Niño is under way, in its own box, and since when.
    @cache
    def nino_mean(day: date) -> float:
        return _mean(read(by_day[day], "anom"), taken["nino34"])

    recent = [d for d in sorted(by_day) if (last - d).days < NINO_DAYS][::4]
    mean_now = float(np.mean([nino_mean(d) for d in recent]))
    began = nino_began(sorted(by_day), last, nino_mean)
    # An El Niño keeps the year in which it began; without one, last year stands beside this one.
    since = began.year if began else last.year - 1

    # The first day, from that year on, that each of two seas passed two degrees above usual.
    first_warm: dict[str, str | None] = {"peru": None, "nino34": None}
    for day in (d for d in sorted(by_day) if d.year >= since):
        if all(first_warm.values()):
            break
        field = read(by_day[day], "anom")
        for name, found in first_warm.items():
            if found is None and _mean(field, taken[name]) >= 2:
                first_warm[name] = day.isoformat()

    # Off Peru, week by week: the El Niño of 1997 beside this one.
    pairs = []
    for first in (1997, since):
        chosen = [d for d in sorted(by_day) if first <= d.year <= first + 1]
        if not chosen:
            continue
        pairs.append(
            {
                "first": first,
                "points": [
                    [d.isoformat(), _mean(read(by_day[d], "anom"), taken["peru"])]
                    for d in _thinned(chosen, 7)
                ],
            }
        )

    # Every year's temperature, one day in four; the newest day of the year in each; and each
    # year's mean of the days up to it.
    lines_of_years: dict[str, list] = {}
    on_day: list[list] = []
    stripes: list[list] = []
    years = sorted({d.year for d in by_day})
    # A new year has no stripe until it holds enough days; until then each is its whole year's.
    young = len(years) > 1 and sum(d.year == year for d in by_day) < ENOUGH_DAYS
    upto = 366 if young else last.timetuple().tm_yday
    for y in years:
        of_year = [d for d in sorted(by_day) if d.year == y]
        lines_of_years[str(y)] = [
            [d.timetuple().tm_yday, round(daily_sst[d.isoformat()], 3)]
            for d in _thinned(of_year, 4)
        ]
        early = [daily_sst[d.isoformat()] for d in of_year if d.timetuple().tm_yday <= upto]
        if not (young and y == year):
            stripes.append([y, round(float(np.mean(early)), 3)])
        same = date(y, last.month, min(last.day, 28) if last.month == 2 else last.day)
        if same in by_day:
            on_day.append([y, round(daily_sst[same.isoformat()], 3)])

    per_year: dict[int, list[float]] = {}
    for day, value in daily_share.items():
        if day <= shown.isoformat():
            per_year.setdefault(int(day[:4]), []).append(value)
    if len(per_year) > 1 and len(per_year[max(per_year)]) < ENOUGH_DAYS:
        del per_year[max(per_year)]
    seasons = {}
    for y in range(max(2020, min(per_year, default=2020)), year + 1):
        of_year = sorted(d for d in daily_share if d[:4] == str(y) and d <= shown.isoformat())
        if of_year:
            seasons[str(y)] = [
                [date.fromisoformat(d).timetuple().tm_yday, round(daily_share[d], 2)]
                for d in sorted(set(of_year[::5]) | {of_year[-1]})
            ]

    data = {
        "id": ID,
        "last": last.isoformat(),
        "shown": shown.isoformat(),
        "preliminary": [
            i.day.isoformat() for i in held if i.state != "final" and i.day >= first_day
        ],
        "el-nino": {"under-way": began is not None, "mean": round(mean_now, 2)},
        "first-warm": first_warm,
        "share": {"all": round(total, 4), **{k: round(v, 2) for k, v in cats.items()}},
        "yearly": [[y, round(float(np.mean(v)), 2), len(v)] for y, v in sorted(per_year.items())],
        "seasons": seasons,
        "zonal": [[lat, value] for lat, value in zonal],
        "oceans": oceans,
        "seas": {"days": [d.isoformat() for d in sea_days], **seas},
        "peru": pairs,
        "years": lines_of_years,
        "stripes": stripes,
        "pacific": pacific(by_day, sea_days, thr, read),
        "today": {
            "sst": round(daily_sst[last.isoformat()], 3),
            "anom": given.get("today-anom", _mean(anom, taken["ocean"])),
            "same-day": sorted(on_day, key=lambda p: -p[1])[:4],
        },
        "events": [_event(e, first_day) for e in events],
    }
    grid = map_grid(state, sea)
    data["map"] = {
        "west": MAP_WEST,
        "north": MAP_NORTH,
        "south": MAP_SOUTH,
        "columns": grid.shape[1],
        "rows": grid.shape[0],
    }
    return data, grid


def build(
    held: list[built.Input],
    out: Path,
    root: Path,
    events: Sequence[dict],
    published: Published,
    read: Read = read_day,
    temperature=None,
) -> built.Bundle:
    """The bundle, written under its revision; nothing of it where it would not agree with what is
    published. ``temperature`` is what the product ``ocean-temperature`` holds
    (``temperature.Known``): the page takes the days it has from it."""
    if not held:
        raise LookupError("no day file is held")
    thr = cells.thresholds(root, BASELINE)
    by_day = {item.day: item for item in held}
    daily = shares(
        by_day,
        out / ID / "shares.json",
        f"{built.METHOD_VERSION} {thr.evidence_name}",
        lambda year: year_shares(root, by_day, year, thr),
        lambda year: share_days(by_day, year),
    )
    taken = {} if temperature is None else temperature.series["ocean"]
    of_product = {d.isoformat(): round(v, 4) for d, v in taken.items() if d in by_day}

    def sst_of(year: int) -> dict[str, float]:
        found = {d: v for d, v in of_product.items() if d.startswith(f"{year}-")}
        return found or year_sst(by_day, year, read)

    sst = shares(by_day, out / ID / "sst.json", built.METHOD_VERSION, sst_of) | of_product
    given = {}
    if temperature is not None:
        given["today-anom"] = temperature.series["ocean-anomaly"][max(by_day)]
    data, grid = facts(held, events, daily, sst, thr, root, read, given)
    check_published(data, published)
    record_of = {
        "figure": ID,
        "method": {
            "version": built.METHOD_VERSION,
            "thresholds": thr.evidence_name,
            "map": "categories of the cells",
            "areas": named_areas.definitions(AREAS)
            | {"naming-seas": [list(box) for box in named_areas.NAMING_SEAS]},
        },
        "inputs": [
            {"day": i.day.isoformat(), "file": i.path.name, "sha256": i.sha256, "state": i.state}
            for i in held
        ],
        "caches": {"shares.json": _digest(daily), "sst.json": _digest(sst)},
        "detection": {
            "open-on": published.open_on.isoformat(),
            "share-on": published.share_on.isoformat(),
            "evidence": [{"file": name, "sha256": sha} for name, sha in published.evidence],
        },
        "events": _digest(data["events"]),
    }
    if temperature is not None:
        record_of["products"] = {temperature.product: temperature.rev}
    manifest = (json.dumps(record_of, indent=1) + "\n").encode("utf-8")
    rev = hashlib.sha256(manifest).hexdigest()[:16]
    folder = out / ID / rev
    folder.mkdir(parents=True, exist_ok=True)
    body = gzip.compress(grid.tobytes(), compresslevel=9, mtime=0)
    dayfile._publish(folder, f"frames-{data['shown'][:4]}.bin.gz", body)
    dayfile._publish(folder, "data.json", json.dumps(data, separators=(",", ":")).encode("utf-8"))
    dayfile._publish(folder, "manifest.json", manifest)
    return built.Bundle(ID, rev, folder, manifest, held)
