"""The areas of one day's heatwave cells, on tiny global grids and the daily files' grid."""

from __future__ import annotations

import numpy as np
import pytest

from bathys_ocean import patches


def _mask(*rows: str) -> np.ndarray:
    return np.array([[c == "x" for c in row] for row in rows])


def test_a_patch_across_the_last_and_first_column_is_one_area() -> None:
    labels = patches.label(_mask("x.....xx", "...x...."), 4)

    assert labels.dtype == np.int32
    assert labels[0, 7] == labels[0, 0] == 1
    assert labels[1, 3] == 2 and labels.max() == 2


@pytest.mark.parametrize(("connectivity", "areas"), [(4, 2), (8, 1)])
def test_diagonal_cells_join_with_8_neighbours_only(connectivity: int, areas: int) -> None:
    assert patches.label(_mask("x...", ".x..", "...."), connectivity).max() == areas


@pytest.mark.parametrize(("connectivity", "areas"), [(4, 2), (8, 1)])
def test_diagonal_cells_join_across_the_column_edge(connectivity: int, areas: int) -> None:
    assert patches.label(_mask("...x", "x...", "...."), connectivity).max() == areas
    assert patches.label(_mask("x...", "...x", "...."), connectivity).max() == areas


def test_the_top_and_bottom_rows_do_not_touch() -> None:
    assert patches.label(_mask("x...", "....", "x..."), 8).max() == 2


def test_areas_are_numbered_by_their_smallest_flat_index() -> None:
    # The area in the last column takes in the first column's cells, below it, through the edge.
    mask = _mask(".x.x.....", "........x", "x.......x")
    mask[1, 0] = True
    mask[0, 8] = True
    mask[2, 4] = True

    labels = patches.label(mask, 4)

    firsts = [np.flatnonzero(labels.ravel() == k)[0] for k in range(1, labels.max() + 1)]
    assert firsts == sorted(firsts)
    assert labels[0, 1] == 1 and labels[0, 3] == 2 and labels[0, 8] == 3
    assert labels[1, 0] == 3 and labels[2, 4] == 4 and labels.max() == 4
    np.testing.assert_array_equal(patches.label(mask, 4), labels)


def test_an_empty_day_has_no_area() -> None:
    assert patches.label(_mask("....", "...."), 8).max() == 0


def test_a_connectivity_other_than_4_or_8_is_refused() -> None:
    with pytest.raises(ValueError):
        patches.label(_mask("x"), 6)


def test_the_cell_areas_sum_to_the_sphere_and_follow_the_cosine_of_latitude() -> None:
    areas = patches.cell_area_km2()

    assert areas.shape == (720,)
    sphere = 4 * np.pi * 6371.0088**2
    assert areas.sum() * 1440 == pytest.approx(sphere, rel=1e-3)
    lat = -89.875 + 0.25 * np.arange(720)
    np.testing.assert_allclose(
        areas / areas[360], np.cos(np.radians(lat)) / np.cos(np.radians(lat[360]))
    )


def test_a_coarse_grid_covers_the_same_sphere() -> None:
    areas = patches.cell_area_km2((4, 8))

    assert areas.shape == (4,)
    assert areas.sum() * 8 == pytest.approx(4 * np.pi * 6371.0088**2, rel=1e-9)


def test_a_box_across_180_has_its_west_edge_east_of_its_east_edge() -> None:
    # Columns 719 and 720 lie either side of 180 degrees.
    rows, cols = np.array([360, 360]), np.array([719, 720])

    lon, lat, min_lon, min_lat, max_lon, max_lat = patches.centre_and_box(rows, cols)

    assert (min_lon, max_lon) == (179.75, -179.75)
    assert (min_lat, max_lat) == (0.0, 0.25)
    assert lon in (179.875, -179.875) and lat == 0.125


def test_a_box_across_greenwich_is_the_short_way() -> None:
    box = patches.centre_and_box(np.array([0, 0]), np.array([1439, 0]))

    assert box[2:] == (-0.25, -90.0, 0.25, -89.75)


def test_a_box_that_ends_at_180_does_not_read_as_crossing_it() -> None:
    box = patches.centre_and_box(np.array([360]), np.array([719]))

    assert (box[2], box[4]) == (179.75, 180.0)


def test_a_ring_round_the_globe_has_the_whole_longitude() -> None:
    box = patches.centre_and_box(np.zeros(8, int), np.arange(8), (4, 8))

    assert (box[2], box[4]) == (-180.0, 180.0)


def test_the_centre_is_a_member_cell() -> None:
    # A ring of cells: its spherical mean is the hole in the middle.
    cells = [
        (r, c)
        for r in range(360, 365)
        for c in range(100, 105)
        if r in (360, 364) or c in (100, 104)
    ]
    rows, cols = np.array([r for r, _ in cells]), np.array([c for _, c in cells])

    lon, lat = patches.centre_and_box(rows, cols)[:2]

    assert patches.cell_of(lon, lat) in cells


@pytest.mark.parametrize(
    ("lon", "lat", "cell"),
    [
        (0.0, 0.0, (360, 0)),
        (0.125, 0.125, (360, 0)),
        (-0.125, -0.125, (359, 1439)),
        (-180.0, 0.0, (360, 720)),
        (180.0, 0.0, (360, 720)),
        (10.0, -90.0, (0, 40)),
        (10.0, 90.0, (719, 40)),
    ],
)
def test_cell_of_a_point(lon: float, lat: float, cell: tuple[int, int]) -> None:
    assert patches.cell_of(lon, lat) == cell


def test_cell_of_refuses_a_latitude_off_the_globe() -> None:
    with pytest.raises(ValueError):
        patches.cell_of(0.0, 90.5)
