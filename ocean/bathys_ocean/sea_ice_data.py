"""The sums of the sea ice product (RFC-023): the provider's tables and daily maps of the NSIDC
Sea Ice Index, version 4, read into the numbers and grids the Pulse page's Ice view shows. Pure:
nothing here fetches or writes."""

from __future__ import annotations

import csv
import io
import re
import struct
import zipfile
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Sequence
from xml.etree import ElementTree

import numpy as np
from scipy import ndimage

BASE_FIRST, BASE_LAST = 1981, 2010
#: The first year drawn; 1978 holds its last weeks only.
FIRST_YEAR = 1979
#: Concentration in the maps is tenths of a per cent; a cell counts as ice from 15 per cent.
ICE_FROM, CONCENTRATION_TOP = 150, 1000
POLE_HOLE, COAST, LAND, MISSING = 2510, 2530, 2540, 2550


@dataclass(frozen=True)
class Grid:
    """A hemisphere's polar stereographic grid: Hughes ellipsoid, true at 70 degrees."""

    name: str
    folder: str
    columns: int
    rows: int
    #: The outer corner of the first cell, in km.
    x0: float
    y0: float
    cell: float = 25.0


GRIDS = {
    "N": Grid("N", "north", 304, 448, -3850.0, 5850.0),
    "S": Grid("S", "south", 316, 332, -3950.0, 4350.0),
}
_A, _E2 = 6378.273, 0.006693883
_E = float(np.sqrt(_E2))


def _t(phi: np.ndarray) -> np.ndarray:
    s = _E * np.sin(phi)
    return np.tan(np.pi / 4 - phi / 2) / ((1 - s) / (1 + s)) ** (_E / 2)


def _m(phi: np.ndarray) -> np.ndarray:
    return np.cos(phi) / np.sqrt(1 - _E2 * np.sin(phi) ** 2)


_TRUE = np.radians(70.0)
_SCALE = float(_A * _m(_TRUE) / _t(_TRUE))


def cell_areas(grid: Grid) -> np.ndarray:
    """The true area of each cell in millions of km2: the nominal square over the square of the
    map's scale at its centre."""
    x = grid.x0 + (np.arange(grid.columns) + 0.5) * grid.cell
    y = grid.y0 - (np.arange(grid.rows) + 0.5) * grid.cell
    rho = np.hypot(*np.meshgrid(x, y))
    t = rho / _SCALE
    phi = np.pi / 2 - 2 * np.arctan(t)
    for _ in range(6):
        s = _E * np.sin(phi)
        phi = np.pi / 2 - 2 * np.arctan(t * ((1 - s) / (1 + s)) ** (_E / 2))
    scale = rho / (_A * _m(phi))
    return grid.cell**2 / scale**2 / 1e6


def read_map(body: bytes, grid: Grid) -> np.ndarray:
    """The cells of a daily concentration GeoTIFF: one uncompressed 16 bit band."""
    if body[:4] != b"II*\0":
        raise ValueError("not a little-endian TIFF")
    (at,) = struct.unpack_from("<I", body, 4)
    (count,) = struct.unpack_from("<H", body, at)
    tags: dict[int, np.ndarray] = {}
    for i in range(count):
        entry = at + 2 + 12 * i
        tag, kind, n, value = struct.unpack_from("<HHII", body, entry)
        size = {3: 2, 4: 4}.get(kind)
        if size:
            start = entry + 8 if n * size <= 4 else value
            tags[tag] = np.frombuffer(body, f"<u{size}", n, start)
    width, height = int(tags[256][0]), int(tags[257][0])
    if (width, height) != (grid.columns, grid.rows):
        raise ValueError(f"a map of {width} by {height}, not the {grid.name} grid")
    if int(tags[259][0]) != 1 or int(tags[258][0]) != 16:
        raise ValueError("a compressed or unexpected TIFF")
    strips = b"".join(body[a : a + c] for a, c in zip(tags[273], tags[279]))
    if len(strips) < width * height * 2:
        raise ValueError("a cut off TIFF")
    return np.frombuffer(strips, "<u2", width * height).reshape(height, width)


def icy(cells: np.ndarray) -> np.ndarray:
    """Cells that count into the extent; the hole the satellite does not see at the pole is ice."""
    return ((cells >= ICE_FROM) & (cells <= CONCENTRATION_TOP)) | (cells == POLE_HOLE)


def sea(cells: np.ndarray) -> np.ndarray:
    return (cells <= CONCENTRATION_TOP) | (cells == POLE_HOLE)


def extent_of(cells: np.ndarray, areas: np.ndarray) -> float:
    return float(areas[icy(cells)].sum())


def usual_share(maps: Sequence[np.ndarray]) -> np.ndarray:
    """In how many of the baseline's maps of one day each cell held ice, 0 to 1."""
    return np.mean([icy(m) for m in maps], axis=0).astype("f4")


def usual_extent(share: np.ndarray, today: np.ndarray, areas: np.ndarray) -> float:
    """The area that is usually ice: ice in at least half of the baseline's years."""
    return float(areas[(share >= 0.5) & sea(today)].sum())


def map_fields(today: np.ndarray, share: np.ndarray, shelves: bool) -> list[np.ndarray]:
    """The four fields the page paints from, a byte a cell, the sea carried under the land so
    that the page can cut them at its own finer coast: the concentration, in how many years the
    cell held ice, whether it holds ice today, and the grid's land where ``shelves`` asks for it:
    the Antarctic ice shelves, which lie on water the relief would show as sea."""
    wet = sea(today)
    concentration = np.where(today <= CONCENTRATION_TOP, today / CONCENTRATION_TOP, 0.0)
    concentration[today == POLE_HOLE] = 0.97
    near = ndimage.distance_transform_edt(~wet, return_distances=False, return_indices=True)

    def smoothed(field: np.ndarray, smoothing: float) -> np.ndarray:
        return np.round(ndimage.gaussian_filter(field.astype("f4"), smoothing) * 255).astype(
            np.uint8
        )

    def under_land(field: np.ndarray, smoothing: float) -> np.ndarray:
        return smoothed(np.where(wet, field, field[near[0], near[1]]), smoothing)

    land = smoothed(today == LAND, 0.55) if shelves else np.zeros(today.shape, np.uint8)
    return [
        under_land(concentration, 0.55),
        under_land(share, 0.7),
        under_land(icy(today), 0.7),
        land,
    ]


def beyond_usual(share: np.ndarray, today: np.ndarray, areas: np.ndarray) -> float:
    """The area of today's ice where there is usually none, which the page's orange does not
    take from what is missing."""
    return float(areas[icy(today) & ~(share >= 0.5)].sum())


def read_daily(text: str) -> dict[date, float]:
    """The provider's daily extent table, millions of km2."""
    out = {}
    for row in csv.reader(io.StringIO(text)):
        try:
            day = date(int(row[0]), int(row[1]), int(row[2]))
            value = float(row[3])
        except (ValueError, IndexError):
            continue
        if value > 0:
            out[day] = value
    return out


def read_climatology(text: str) -> dict[int, dict[str, float]]:
    """The provider's usual for each day of a year, 1981 to 2010: mean, spread and percentiles."""
    out = {}
    for row in csv.reader(io.StringIO(text)):
        try:
            doy = int(row[0])
            values = [float(v) for v in row[1:8]]
        except (ValueError, IndexError):
            continue
        keys = ("mean", "std", "p10", "p25", "p50", "p75", "p90")
        out[doy] = dict(zip(keys, values))
    return out


_NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def _column(reference: str) -> int:
    n = 0
    for letter in re.match("[A-Z]+", reference)[0]:
        n = n * 26 + ord(letter) - 64
    return n - 1


def read_regions(body: bytes, sheets: Sequence[str]) -> dict[str, dict[int, list[float | None]]]:
    """The regional daily extent workbook: for each named sea, each year's values by the row's day
    of the year, millions of km2."""
    book = zipfile.ZipFile(io.BytesIO(body))
    shared: list[str] = []
    if "xl/sharedStrings.xml" in book.namelist():
        root = ElementTree.fromstring(book.read("xl/sharedStrings.xml"))
        shared = ["".join(t.text or "" for t in item.iter(f"{_NS}t")) for item in root]
    listed = ElementTree.fromstring(book.read("xl/workbook.xml")).find(f"{_NS}sheets")
    names = [s.get("name") for s in listed]

    def rows(number: int) -> list[dict[int, str]]:
        out = []
        root = ElementTree.fromstring(book.read(f"xl/worksheets/sheet{number}.xml"))
        for row in root.iter(f"{_NS}row"):
            cells = {}
            for cell in row:
                value = cell.find(f"{_NS}v")
                if value is None:
                    inline = cell.find(f"{_NS}is")
                    if inline is not None:
                        cells[_column(cell.get("r"))] = "".join(
                            t.text or "" for t in inline.iter(f"{_NS}t")
                        )
                    continue
                text = shared[int(value.text)] if cell.get("t") == "s" else value.text
                cells[_column(cell.get("r"))] = text
            out.append(cells)
        return out

    out = {}
    for sheet in sheets:
        wanted = f"{sheet}-Extent-km^2"
        if wanted not in names:
            raise ValueError(f"the workbook holds no sheet {wanted}")
        table = rows(names.index(wanted) + 1)
        years = {
            column: int(float(v))
            for column, v in table[0].items()
            if re.fullmatch(r"(19|20)\d\d(\.0)?", str(v))
        }
        found: dict[int, list[float | None]] = {y: [] for y in years.values()}
        for row in table[1:]:
            for column, year in years.items():
                value = row.get(column)
                found[year].append(float(value) / 1e6 if value not in (None, "") else None)
        out[sheet] = found
    return out


#: The six seas of the page, by the workbook's own sheet names.
SEAS = {
    "barents": ("N", "Barents"),
    "kara": ("N", "Kara"),
    "hudson": ("N", "Hudson"),
    "baffin": ("N", "Baffin"),
    "bellingshausen": ("S", "Bell-Amundsen"),
    "weddell": ("S", "Weddell"),
}
#: The days of the year, on a leap year's count, the smallest ice of a summer falls within.
SUMMER = {"N": (200, 300), "S": (20, 90)}


def leap_doy(day: date) -> int:
    """The day's place on a leap year's count, so that months stand in line across years."""
    return date(2024, day.month, day.day).timetuple().tm_yday


def same_day(daily: dict[date, float], year: int, month: int, day: int) -> float | None:
    """A year's value on a calendar day; before mid 1987, when the satellite gave one day in two,
    the mean of the days on each side. A year without a 29 February gives its 28th."""
    try:
        at = date(year, month, day)
    except ValueError:
        at = date(year, month, day - 1)
    if at in daily:
        return daily[at]
    sides = [daily.get(at - timedelta(days=1)), daily.get(at + timedelta(days=1))]
    return None if None in sides else (sides[0] + sides[1]) / 2


def usual_values(daily: dict[date, float], month: int, day: int) -> list[float]:
    """A calendar day's value in each year of 1981 to 2010, single days, a gap filled as the
    provider fills it. By the date and not by the day's number in its year, which the provider's
    own climatology file counts: that is a day behind in leap years, and the rank, the map and
    the seas all go by the date."""
    held = [same_day(daily, year, month, day) for year in range(BASE_FIRST, BASE_LAST + 1)]
    return [value for value in held if value is not None]


def usual_on(daily: dict[date, float], day: date) -> float:
    return float(np.mean(usual_values(daily, day.month, day.day)))


def rank_of(daily: dict[date, float], day: date) -> dict:
    """Where the day stands among the same day of every year, by the values as printed."""
    held = {}
    for year in range(FIRST_YEAR, day.year + 1):
        value = daily[day] if year == day.year else same_day(daily, year, day.month, day.day)
        if value is not None:
            held[year] = round(value, 3)
    now = held[day.year]
    others = [v for y, v in held.items() if y != day.year]
    order = sorted(held.items(), key=lambda item: (item[1], item[0] != day.year))
    return {
        "of": len(held),
        "from-least": 1 + sum(round(v, 2) < round(now, 2) for v in others),
        "from-most": 1 + sum(round(v, 2) > round(now, 2) for v in others),
        "tied": any(round(v, 2) == round(now, 2) for v in others),
        "least": [[year, round(value, 3)] for year, value in order[:4]],
    }


def annual_means(daily: dict[date, float], before: int) -> dict[int, float]:
    """The mean of each whole year before ``before``."""
    found: dict[int, list[float]] = {}
    for day, value in daily.items():
        if FIRST_YEAR <= day.year < before:
            found.setdefault(day.year, []).append(value)
    return {year: float(np.mean(v)) for year, v in sorted(found.items()) if len(v) >= 150}


def history(daily: dict[date, float], last: date) -> dict:
    """What the heading over the years may say: whether each decade's mean is under the one before
    it, and since which year every whole year has been under the usual."""
    means = annual_means(daily, last.year)
    usual = np.mean([v for y, v in means.items() if BASE_FIRST <= y <= BASE_LAST])
    decades = []
    for first in range(1980, last.year, 10):
        held = [v for y, v in means.items() if first <= y < first + 10]
        # A decade just begun is not yet one to compare.
        if len(held) >= 5:
            decades.append(float(np.mean(held)))
    falling = len(decades) >= 3 and all(b < a for a, b in zip(decades, decades[1:]))
    since = None
    for year in sorted(means, reverse=True):
        if means[year] >= usual:
            break
        since = year
    return {
        "falling": falling,
        "under-since": since,
        "under-years": 0 if since is None else max(means) - since + 1,
    }


def minima(daily: dict[date, float], hemisphere: str, last: date) -> list[list]:
    """The smallest ice of each summer that is over."""
    first, end = SUMMER[hemisphere]
    out = []
    for year in range(FIRST_YEAR, last.year + 1):
        if year == last.year and leap_doy(last) <= end:
            continue
        held = [v for d, v in daily.items() if d.year == year and first <= leap_doy(d) <= end]
        if held:
            out.append([year, round(min(held), 3)])
    return out


def year_lines(daily: dict[date, float], last: date, step: int = 4) -> dict[str, list]:
    """Each year's extent at the same days of a leap year's count, null where a day is not held;
    the newest year also to its last day."""
    at = list(range(1, 367, step))
    by_year: dict[int, dict[int, float]] = {}
    for day, value in daily.items():
        if FIRST_YEAR <= day.year <= last.year:
            by_year.setdefault(day.year, {})[leap_doy(day)] = value

    def near(held: dict[int, float], doy: int) -> float | None:
        for other in (doy, doy + 1, doy - 1):
            if other in held:
                return round(held[other], 2)
        return None

    lines = {
        str(year): [near(held, doy) for doy in at if year < last.year or doy <= leap_doy(last)]
        for year, held in sorted(by_year.items())
    }
    return {"days": at, "lines": lines, "end": [leap_doy(last), round(daily[last], 2)]}


def usual_line(daily: dict[date, float], step: int = 3) -> list[list]:
    """``[day, mean, 10th, 90th]`` through a leap year's days, each of its calendar date."""
    out = []
    for doy in sorted(set(range(1, 367, step)) | {366}):
        at = date(2024, 1, 1) + timedelta(days=doy - 1)
        values = usual_values(daily, at.month, at.day)
        if values:
            low, high = np.percentile(values, (10, 90))
            out.append([doy, *(round(float(v), 2) for v in (np.mean(values), low, high))])
    return out


def sea_year(table: dict[int, list], last: date) -> dict:
    """One sea over the twelve months to ``last`` beside its usual, every second day and the
    last, each counted from the first. The workbook's rows are the calendar days of a leap year,
    its values 5-day trailing means."""
    base = [y for y in table if BASE_FIRST <= y <= BASE_LAST]
    usual = []
    for row in range(len(table[last.year])):
        held = [table[y][row] for y in base if table[y][row] is not None]
        usual.append(float(np.mean(held)) if held else None)
    first = last - timedelta(days=364)

    def held_on(offset: int) -> tuple[float | None, float | None]:
        day = first + timedelta(days=offset)
        row = leap_doy(day) - 1
        values = table.get(day.year, [])
        return (values[row] if row < len(values) else None), usual[row]

    if None in held_on(364):
        raise ValueError(f"a sea holds no value for {last}")
    drawn = [(offset, *held_on(offset)) for offset in sorted(set(range(0, 365, 2)) | {364})]
    drawn = [row for row in drawn if None not in row]
    return {
        "first": first.isoformat(),
        "days": [offset for offset, _, _ in drawn],
        "now": [round(now, 3) for _, now, _ in drawn],
        "usual": [round(of_day, 3) for _, _, of_day in drawn],
        "largest-usual": round(max(v for v in usual if v is not None), 3),
    }


def newest_in(table: dict[int, list]) -> date:
    """The last day a sea's sheet holds."""
    for year in sorted(table, reverse=True):
        held = [row for row, value in enumerate(table[year]) if value is not None]
        if held:
            at = date(2024, 1, 1) + timedelta(days=held[-1])
            return date(year, at.month, at.day)
    raise ValueError("a sea holds no value at all")


def pole(
    hemisphere: str,
    daily: dict[date, float],
    regions: dict[str, dict[int, list]],
    day: date,
) -> dict:
    """One hemisphere's numbers for ``day``."""
    held = {d: v for d, v in daily.items() if d <= day}
    lows = minima(held, hemisphere, day)
    least = min(
        (row for row in lows if row[0] != day.year), key=lambda row: row[1], default=[None]
    )[0]
    lines = year_lines(held, day)
    return {
        "extent": round(held[day], 3),
        "usual": round(usual_on(held, day), 3),
        "rank": rank_of(held, day),
        "history": history(held, day),
        "minima": lows,
        "lowest-summer": least,
        "years": lines,
        "usual-line": usual_line(held),
        "seas": {
            key: sea_year(regions[sheet], day)
            for key, (side, sheet) in SEAS.items()
            if side == hemisphere
        },
    }
