"""The connected areas of one day's heatwave cells, and where each lies. Pure arrays.

A grid covers the whole globe: rows from the South Pole northwards, columns from 0 degrees
eastwards, of equal steps. The daily files' grid is the default ``shape``; a coarser one is read
the same way.
"""

from __future__ import annotations

import numpy as np
from scipy import ndimage

from . import climatology

EARTH_RADIUS_KM = 6371.0088


def cell_area_km2(shape: tuple[int, int] = climatology.GRID) -> np.ndarray:
    """The area of one cell of each row, on a sphere."""
    rows, cols = shape
    dlat, dlon = np.pi / rows, 2 * np.pi / cols
    lat = -np.pi / 2 + (np.arange(rows) + 0.5) * dlat
    return 2 * EARTH_RADIUS_KM**2 * dlon * np.sin(dlat / 2) * np.cos(lat)


def label(mask: np.ndarray, connectivity: int) -> np.ndarray:
    """Each connected area of ``mask`` numbered from 1 in the order of its first cell, row by row;
    0 elsewhere. The first and last columns are neighbours."""
    if connectivity not in (4, 8):
        raise ValueError(f"connectivity is 4 or 8, not {connectivity}")
    structure = ndimage.generate_binary_structure(2, 1 if connectivity == 4 else 2)
    labels, count = ndimage.label(mask, structure)
    root = np.arange(count + 1)

    def find(k: int) -> int:
        while root[k] != k:
            root[k] = root[root[k]]
            k = root[k]
        return k

    west, east = labels[:, 0], labels[:, -1]
    pairs = [(west, east)]
    if connectivity == 8:
        pairs += [(west[1:], east[:-1]), (west[:-1], east[1:])]
    for a, b in pairs:
        both = (a > 0) & (b > 0)
        for i, j in zip(a[both].tolist(), b[both].tolist()):
            i, j = find(i), find(j)
            root[max(i, j)] = min(i, j)
    joined = np.array([find(k) for k in range(count + 1)])

    flat = joined[labels.ravel()]
    cells = np.flatnonzero(flat)
    held, first, inverse = np.unique(flat[cells], return_index=True, return_inverse=True)
    number = np.empty(held.size, dtype=np.int32)
    number[np.argsort(first)] = np.arange(1, held.size + 1)
    out = np.zeros(flat.size, dtype=np.int32)
    out[cells] = number[inverse]
    return out.reshape(labels.shape)


def centre_and_box(
    rows: np.ndarray, cols: np.ndarray, shape: tuple[int, int] = climatology.GRID
) -> tuple[float, float, float, float, float, float]:
    """``(lon, lat, min_lon, min_lat, max_lon, max_lat)`` of an area's cells.

    The point is the centre of the member cell nearest the area-weighted spherical mean. The box
    bounds the cells' edges by the shortest way round, so ``min_lon > max_lon`` across 180."""
    height, width = shape
    dlat, dlon = 180 / height, 360 / width
    order = np.argsort(rows * width + cols)
    rows, cols = rows[order], cols[order]
    lat = -90 + (rows + 0.5) * dlat
    lon = _wrap((cols + 0.5) * dlon)

    phi, lam = np.radians(lat), np.radians(lon)
    unit = np.stack([np.cos(phi) * np.cos(lam), np.cos(phi) * np.sin(lam), np.sin(phi)])
    mean = unit @ cell_area_km2(shape)[rows]
    nearest = int(np.argmax(mean @ unit))

    held = np.unique(cols)
    gaps = np.diff(held, append=held[0] + width) - 1
    widest = int(np.argmax(gaps))
    if gaps[widest] == 0:
        west, east = -180.0, 180.0
    else:
        west = float(_wrap(held[(widest + 1) % held.size] * dlon))
        # In (-180, 180], so that a box ending at 180 does not read as crossing it.
        east = float(-_wrap(-(held[widest] + 1) * dlon))
    return (
        float(lon[nearest]),
        float(lat[nearest]),
        west,
        float(-90 + rows.min() * dlat),
        east,
        float(-90 + (rows.max() + 1) * dlat),
    )


def cell_of(lon: float, lat: float, shape: tuple[int, int] = climatology.GRID) -> tuple[int, int]:
    """The ``(row, column)`` of the cell that holds the point."""
    if not -90 <= lat <= 90:
        raise ValueError(f"latitude {lat} is off the globe")
    height, width = shape
    row = min(int((lat + 90) * height / 180), height - 1)
    return row, int((lon % 360) * width / 360) % width


def _wrap(lon):
    """Into [-180, 180)."""
    return (lon + 180) % 360 - 180
