"""The two coastal regions of the "See it now" figures, on grids and coasts made up for the test."""

from __future__ import annotations

import numpy as np
import pytest

from bathys_ocean import dayfile, regions

SIZE = 0.25
LAT = -90 + (np.arange(dayfile.ROWS) + 0.5) * SIZE
LON = (np.arange(dayfile.COLS) + 0.5) * SIZE


def coast_east_of(lon: float) -> np.ndarray:
    """Land from the meridian ``lon`` eastwards for 40 degrees, at every latitude; sea elsewhere."""
    return np.tile((LON - lon % 360) % 360 < 40, (dayfile.ROWS, 1))


def centres(found: tuple[np.ndarray, np.ndarray]) -> tuple[list[float], list[float]]:
    rows, cols = found
    return sorted(set(LAT[rows].tolist())), sorted(set(LON[cols].tolist()))


def test_the_two_regions_are_the_ones_the_articles_name() -> None:
    california, peru = regions.NORTHERN_CALIFORNIA, regions.CENTRAL_PERU

    assert (california.south, california.north, california.within_km) == (38, 42, 100)
    assert (peru.south, peru.north, peru.within_km) == (-15, -10, 200)
    assert (california.west, california.east) == (-130, -122.5)
    assert (peru.west, peru.east) == (-85, -74)


def test_off_california_the_cells_within_100_km_of_a_straight_coast() -> None:
    found = regions.cells(regions.NORTHERN_CALIFORNIA, coast_east_of(-124))

    lats, lons = centres(found)
    # The nearest land centre is at 236.125; four columns are within 100 km, the fifth is not.
    assert lons == [235.125, 235.375, 235.625, 235.875]
    assert (lats[0], lats[-1], len(lats)) == (38.125, 41.875, 16)
    assert found[0].size == 64


def test_off_peru_the_cells_within_200_km_of_a_straight_coast() -> None:
    found = regions.cells(regions.CENTRAL_PERU, coast_east_of(-76))

    lats, lons = centres(found)
    assert (lons[0], lons[-1], len(lons)) == (282.375, 283.875, 7)
    assert (lats[0], lats[-1], len(lats)) == (-14.875, -10.125, 20)
    assert found[0].size == 140


def test_land_outside_the_box_is_coast_too() -> None:
    land = np.zeros((dayfile.ROWS, dayfile.COLS), dtype=bool)
    # One land cell just north of the box, at 42.125 N.
    row, col = int((42.125 + 90) / SIZE), int(236.125 / SIZE)
    land[row, col] = True

    rows, cols = regions.cells(regions.NORTHERN_CALIFORNIA, land)

    assert LAT[rows].max() == 41.875
    assert (LAT[rows].min(), col in cols) == (41.375, True)


def test_the_far_side_of_the_land_is_not_the_region() -> None:
    land = np.zeros((dayfile.ROWS, dayfile.COLS), dtype=bool)
    # A strip of land from 122.75 W to 122.25 W with sea on both sides of it.
    land[:, (LON > 237.25) & (LON < 237.75)] = True

    rows, cols = regions.cells(regions.NORTHERN_CALIFORNIA, land)

    assert (LON[cols] - 360).max() == -122.875


def test_a_grid_with_no_land_has_no_cells() -> None:
    land = np.zeros((dayfile.ROWS, dayfile.COLS), dtype=bool)

    rows, cols = regions.cells(regions.NORTHERN_CALIFORNIA, land)

    assert (rows.size, cols.size) == (0, 0)


@pytest.mark.parametrize("meridian", [0, 180])
def test_a_box_and_a_coast_across_a_seam_of_the_longitudes(meridian: int) -> None:
    box = regions.Region(south=-1, north=1, west=meridian - 2, east=meridian + 2, within_km=60)

    rows, cols = regions.cells(box, coast_east_of(meridian + 0.25))

    assert sorted(set(LON[cols].tolist())) == sorted(
        (meridian + offset) % 360 for offset in (-0.125, 0.125)
    )
    assert rows.size == 16


def plane(values: dict[tuple[int, int], float]) -> np.ndarray:
    out = np.full((dayfile.ROWS, dayfile.COLS), dayfile.MISSING, dtype=np.int16)
    for cell, value in values.items():
        out[cell] = round(value * dayfile.SCALE)
    return out


def at(*cells: tuple[int, int]) -> tuple[np.ndarray, np.ndarray]:
    rows, cols = zip(*cells)
    return np.array(rows), np.array(cols)


def test_the_mean_is_weighted_by_the_cosine_of_the_latitude() -> None:
    equator, north = (360, 0), (600, 0)

    mean = regions.area_mean(plane({equator: 10, north: 20}), at(equator, north))

    weight = np.cos(np.radians(LAT[[360, 600]]))
    assert mean == pytest.approx((10 * weight[0] + 20 * weight[1]) / weight.sum())
    assert mean < 15


def test_a_missing_cell_is_left_out_and_none_held_is_no_mean() -> None:
    held, missing = (360, 0), (360, 1)

    assert regions.area_mean(plane({held: -1.5}), at(held, missing)) == -1.5
    assert regions.area_mean(plane({}), at(held, missing)) is None
    assert regions.area_mean(plane({held: 1}), (np.array([], int), np.array([], int))) is None
