"""The sums of the reef heat product (RFC-023): degree heating weeks of NOAA Coral Reef Watch,
5 km, version 3.1, read at our reefs and into the numbers and the map of Pulse's Reefs view.
Nothing here fetches; only the NetCDF readers open a file."""

from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path
from typing import Sequence

import numpy as np
from scipy import ndimage

#: The first year the provider's yearly maxima are read from.
FIRST_YEAR = 1986
DHW, ALERT = "degree_heating_week", "bleaching_alert_area"
#: The water of a reef: this many cells each side of its published point, about 25 km.
HALF = 5
#: The share of that water the reef's value stands above, as the provider's regional stations take
#: a high percentile and not the warmest cell (RFC-023 says where the two differ).
PERCENTILE = 90
#: The map: the latitudes it holds, the size of its cells in degrees, and the byte of no sea.
MAP_EDGE, MAP_CELL, LAND = 36.0, 0.25, 255
#: Degree heating weeks are written to the map in tenths.
MAP_SCALE = 10
TROPICS = 30.0
#: From this many degree heating weeks the share of the tropical sea is counted.
SHARE_FROM = 4.0
#: The provider's marks in heat weeks: coral bleaching, sensitive corals dying, and the next.
BLEACHING, DYING, WORSE = 4.0, 8.0, 12.0

#: The global bleaching events, first and last year, as the provider's page lists them (read
#: 30 December 2026). A new event is added here with its source; nothing works one out.
EVENTS = [[1998, 1998], [2010, 2010], [2014, 2017], [2023, 2025]]
EVENTS_URL = "https://coralreefwatch.noaa.gov/satellite/research/coral_bleaching_report.php"

#: The seas the reefs are listed under, in the page's order: a box of the chart each, west, east,
#: south, north. A reef takes the first box it lies in.
SEAS: list[tuple[str, str, list[tuple[float, float, float, float]]]] = [
    ("red-sea", "indian", [(32, 60, 12, 40)]),
    ("indian", "indian", [(30, 80, -40, 12), (80, 117, -40, -10)]),
    ("coral-triangle", "pacific", [(95, 140, -10, 40)]),
    ("western-pacific", "pacific", [(117, 180.01, -40, 40)]),
    ("eastern-pacific", "pacific", [(-180, -100, -40, 40)]),
    ("atlantic", "atlantic", [(-100, 30, -40, 45)]),
]


@dataclass(frozen=True)
class Reef:
    id: str
    name: str
    short: str
    lon: float
    lat: float

    @property
    def key(self) -> str:
        return f"{self.lon:.5f},{self.lat:.5f}"


def sea_of(lon: float, lat: float) -> tuple[str, str]:
    """``(sea, ocean)`` of a point."""
    for sea, ocean, boxes in SEAS:
        for west, east, south, north in boxes:
            if west <= lon < east and south <= lat < north:
                return sea, ocean
    raise ValueError(f"no sea of the page holds {lon}, {lat}")


def reefs_of(content: Path) -> list[Reef]:
    """The reefs the product reads: the places of kind reef that carry a position, but for those
    whose record says they hold no warm-water corals. A place whose position is withheld carries
    none, so it is never among them."""
    out = []
    for path in sorted((content / "place").glob("*.json")):
        record = json.loads(path.read_text(encoding="utf-8"))
        position = record.get("position")
        if record.get("kind") != "reef" or not position or "no_position" in record:
            continue
        if record.get("warm_water_corals") is False:
            continue
        name = record["name"]
        out.append(
            Reef(
                record["id"],
                name,
                record.get("short_name", name),
                float(position["lon"]),
                float(position["lat"]),
            )
        )
    return out


def _variable(ds, name: str):
    found = [v for v in ds.variables if v.startswith(name)]
    if not found:
        raise ValueError(f"a file holds no {name}")
    return ds[found[0]]


def day_of(path: Path) -> date:
    """The day a daily file says it is of."""
    import netCDF4

    with netCDF4.Dataset(path) as ds:
        seconds = int(ds["time"][0])
    return date(1981, 1, 1) + timedelta(seconds=seconds)


def _water(variable, lats: np.ndarray, lons: np.ndarray, reef: Reef) -> np.ndarray:
    """The sea's values within ``HALF`` cells of the reef's point, round the date line."""
    row = int(np.abs(lats - reef.lat).argmin())
    column = int(np.abs((lons - reef.lon + 180) % 360 - 180).argmin())
    rows = slice(max(0, row - HALF), row + HALF + 1)
    columns = [(column + d) % lons.size for d in range(-HALF, HALF + 1)]
    if columns[0] < columns[-1]:
        block = variable[0, rows, columns[0] : columns[-1] + 1]
    else:
        block = np.ma.concatenate(
            [variable[0, rows, columns[0] :], variable[0, rows, : columns[-1] + 1]], axis=1
        )
    values = np.ma.masked_invalid(np.ma.asarray(block, dtype="f8")).compressed()
    return values[(values >= 0) & (values <= 100)]


def at_reefs(path: Path, name: str, reefs: Sequence[Reef]) -> dict[str, float | None]:
    """Each reef's value in one file, by the reef's position; None where its water holds none."""
    import netCDF4

    with netCDF4.Dataset(path) as ds:
        variable = _variable(ds, name)
        lats, lons = np.asarray(ds["lat"][:]), np.asarray(ds["lon"][:])
        out = {}
        for reef in reefs:
            water = _water(variable, lats, lons, reef)
            # An alert is a class: a value between two classes would be neither.
            method = "lower" if name == ALERT else "linear"
            out[reef.key] = (
                round(float(np.percentile(water, PERCENTILE, method=method)), 2)
                if water.size
                else None
            )
    return out


def _sea_field(path: Path):
    import netCDF4

    with netCDF4.Dataset(path) as ds:
        values = np.ma.masked_invalid(np.ma.asarray(_variable(ds, DHW)[0], dtype="f4"))
        lats, lons = np.asarray(ds["lat"][:]), np.asarray(ds["lon"][:])
    ok = ~np.ma.getmaskarray(values)
    field = np.ma.filled(values, 0)
    ok &= (field >= 0) & (field <= 100)
    if lats[0] < lats[-1]:
        field, ok, lats = field[::-1], ok[::-1], lats[::-1]
    return field, ok, lats, lons


def share_of(field: np.ndarray, ok: np.ndarray, lats: np.ndarray) -> float:
    """The share of the sea between 30° south and 30° north, by area, in per cent, with at least
    ``SHARE_FROM`` degree heating weeks."""
    weight = np.cos(np.radians(lats))[:, None] * (np.abs(lats) <= TROPICS)[:, None] * ok
    total = weight.sum()
    if not total:
        raise ValueError("the day's file holds no tropical sea")
    return round(float(weight[field >= SHARE_FROM].sum() / total * 100), 1)


def map_of(field: np.ndarray, ok: np.ndarray, lats: np.ndarray, lons: np.ndarray):
    """``(grid, described)``: the day's heat a byte a cell, north to south from 180° west, in
    tenths of a degree heating week. The sea is carried under the land, so that the page cuts it
    at its own finer coast."""
    order = np.argsort((lons + 180) % 360)
    field, ok = field[:, order], ok[:, order]
    step = max(1, round(MAP_CELL / abs(float(lats[0] - lats[1]))))
    held = np.abs(lats) < MAP_EDGE
    field, ok, lats = field[held], ok[held], lats[held]
    rows, columns = field.shape[0] // step, field.shape[1] // step

    def blocks(a: np.ndarray) -> np.ndarray:
        return a[: rows * step, : columns * step].reshape(rows, step, columns, step).sum((1, 3))

    count = blocks(ok.astype("f8"))
    coarse = blocks(np.where(ok, field, 0).astype("f8")) / np.maximum(count, 1)
    wet = count > 0
    if not wet.any():
        raise ValueError("the day's file holds no sea on the map")
    near = ndimage.distance_transform_edt(~wet, return_distances=False, return_indices=True)
    under = ndimage.gaussian_filter(coarse[near[0], near[1]], 0.7)
    grid = np.minimum(np.round(under * MAP_SCALE), LAND - 1).astype(np.uint8)
    cell = abs(float(lats[0] - lats[1])) * step
    north = float(lats[0]) + abs(float(lats[0] - lats[1])) / 2
    return grid, {
        "columns": columns,
        "rows": rows,
        "north": round(north, 4),
        "cell": round(cell, 4),
        "scale": MAP_SCALE,
    }


def class_of(weeks: float) -> int:
    """0 under 4 heat weeks, then 1 from 4, 2 from 8 and 3 from 12."""
    return sum(weeks >= mark for mark in (BLEACHING, DYING, WORSE))


def classes_of(path: Path) -> np.ndarray:
    """The day's heat for the small map of "What we watch": a class a cell of a quarter degree,
    rows from the north, columns from 20 E, 78 N to 78 S, 255 where the file holds no sea."""
    field, ok, lats, lons = _sea_field(path)
    cell = abs(float(lats[0] - lats[1]))
    step = max(1, round(MAP_CELL / cell))
    north = float(lats[0]) + cell / 2
    west = float(lons.min()) - cell / 2
    out = np.full((round(2 * 78 / MAP_CELL), round(360 / MAP_CELL)), LAND, np.uint8)
    order = np.argsort(lons)
    rows, columns = field.shape[0] // step, field.shape[1] // step

    def blocks(a: np.ndarray) -> np.ndarray:
        return a[: rows * step, : columns * step].reshape(rows, step, columns, step).sum((1, 3))

    count = blocks(ok[:, order].astype("f8"))
    mean = blocks(np.where(ok, field, 0)[:, order].astype("f8")) / np.maximum(count, 1)
    size = cell * step
    # Each cell of the small map takes the block its centre lies in.
    lat = 78 - (np.arange(out.shape[0]) + 0.5) * MAP_CELL
    lon = (20 + (np.arange(out.shape[1]) + 0.5) * MAP_CELL - west) % 360
    at_row = np.floor((north - lat) / size).astype(int)
    at_column = np.floor(lon / size).astype(int)
    held = (at_row >= 0) & (at_row < rows)
    wanted = np.ix_(at_row[held], np.minimum(at_column, columns - 1))
    classes = sum((mean >= mark).astype(np.uint8) for mark in (BLEACHING, DYING, WORSE))
    out[held] = np.where(count[wanted] > 0, classes[wanted], LAND)
    return out


def field_of(path: Path) -> tuple[float, np.ndarray, dict]:
    """``(share, grid, described)`` of the day's file."""
    field, ok, lats, lons = _sea_field(path)
    grid, described = map_of(field, ok, lats, lons)
    return share_of(field, ok, lats), grid, described
