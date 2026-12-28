"""The coastal regions of the "See it now" figures that are not the global band's, and their means.

A region is a box of latitude, the longitudes that hold the Pacific side of its coast, and a
distance from that coast. Its cells are the sea cells of the box whose centre lies within that
distance of the centre of a land cell. The coast is the day file's own land mask, so it is drawn in
quarter degrees and no further data is needed. The longitudes keep out sea on the far side of the
land.

The mean weighs each cell by the cosine of its latitude, as the global band's does.
"""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np
from scipy.spatial import cKDTree

from . import dayfile, patches


@dataclass(frozen=True)
class Region:
    south: float
    north: float
    # Degrees east; the box runs eastwards from ``west`` to ``east``.
    west: float
    east: float
    within_km: float


NORTHERN_CALIFORNIA = Region(south=38, north=42, west=-130, east=-122.5, within_km=100)
CENTRAL_PERU = Region(south=-15, north=-10, west=-85, east=-74, within_km=200)


def _points(lat: np.ndarray, lon: np.ndarray) -> np.ndarray:
    phi, lam = np.radians(lat), np.radians(lon)
    return np.stack([np.cos(phi) * np.cos(lam), np.cos(phi) * np.sin(lam), np.sin(phi)], axis=1)


def cells(region: Region, land: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """The ``(rows, columns)`` of the region's cells on a whole-globe grid like the day file's:
    rows from the South Pole, columns eastwards from 0 degrees, ``land`` true on land."""
    height, width = land.shape
    size = 180 / height
    lat = -90 + (np.arange(height) + 0.5) * size
    lon = (np.arange(width) + 0.5) * 360 / width
    in_lat = (lat >= region.south) & (lat <= region.north)
    in_lon = (lon - region.west) % 360 <= (region.east - region.west) % 360
    rows, cols = np.nonzero(in_lat[:, None] & in_lon[None, :] & ~land)
    # No land further in latitude than this can be within reach.
    reach = np.degrees(region.within_km / patches.EARTH_RADIUS_KM)
    near = (lat >= region.south - reach - size) & (lat <= region.north + reach + size)
    coast_rows, coast_cols = np.nonzero(land & near[:, None])
    if not rows.size or not coast_rows.size:
        return rows[:0], cols[:0]
    nearest, _ = cKDTree(_points(lat[coast_rows], lon[coast_cols])).query(
        _points(lat[rows], lon[cols])
    )
    keep = nearest <= 2 * np.sin(region.within_km / (2 * patches.EARTH_RADIUS_KM))
    return rows[keep], cols[keep]


def area_mean(plane: np.ndarray, found: tuple[np.ndarray, np.ndarray]) -> float | None:
    """The area-weighted mean, in degrees, of a day file's ``plane`` over the cells that hold a
    value; ``None`` when none does."""
    rows, cols = found
    values = plane[rows, cols]
    held = values != dayfile.MISSING
    if not held.any():
        return None
    weights = np.cos(np.radians(-90 + (rows[held] + 0.5) * 180 / plane.shape[0]))
    return float(np.average(values[held] / dayfile.SCALE, weights=weights))
