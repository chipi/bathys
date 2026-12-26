"""Which area of a day continues which event, on grids of one or two rows."""

from __future__ import annotations

from dataclasses import replace
from datetime import date, timedelta

import numpy as np
import pytest

from bathys_ocean import method_params, patches, tracking

FIRST = date(2020, 1, 1)


def _params(f: float = 0.0) -> method_params.Params:
    return replace(method_params.CURRENT, connectivity=4, min_overlap=f)


def _areas(*spans: tuple[int, int], width: int = 40) -> np.ndarray:
    """One row of equal cells; each ``(first, last)`` span of columns is heatwave."""
    mask = np.zeros((1, width), dtype=bool)
    for first, last in spans:
        mask[0, first : last + 1] = True
    return patches.label(mask, 4)


def _run(*days: np.ndarray, f: float = 0.0) -> tuple[tracking.Tracker, list[np.ndarray]]:
    tracker = tracking.Tracker(_params(f))
    return tracker, [tracker.step(FIRST + timedelta(days=k), a) for k, a in enumerate(days)]


def test_a_track_continues_in_the_area_with_the_most_shared_area() -> None:
    tracker, grids = _run(_areas((0, 9)), _areas((0, 2), (4, 9)))

    assert grids[1].dtype == np.int32
    assert grids[1][0, 4] == 1 and grids[1][0, 0] == 2
    assert tracker.tracks[1].last == FIRST + timedelta(days=1)
    assert tracker.tracks[2].split_from == 1
    assert tracker.tracks[2].started == FIRST + timedelta(days=1)


def test_of_two_equal_parts_the_one_first_in_the_grid_keeps_the_track() -> None:
    tracker, grids = _run(_areas((0, 8)), _areas((0, 3), (5, 8)))

    assert (grids[1][0, 0], grids[1][0, 5]) == (1, 2)
    assert tracker.tracks[2].split_from == 1


def test_a_merge_keeps_the_earliest_start() -> None:
    # Track 1 is small and old, track 2 larger and a day younger.
    tracker, grids = _run(_areas((0, 1)), _areas((0, 1), (5, 20)), _areas((0, 20)))

    assert set(grids[2][0, :21]) == {1}
    assert tracker.tracks[2].merged_into == 1
    assert tracker.tracks[2].last == FIRST + timedelta(days=1)
    assert tracker.tracks[1].merged_into is None


def test_a_merge_of_equal_starts_keeps_the_larger_area_of_the_day_before() -> None:
    tracker, grids = _run(_areas((0, 1), (5, 20)), _areas((0, 20)))

    assert set(grids[1][0, :21]) == {2}
    assert tracker.tracks[1].merged_into == 2


def test_a_merge_of_equal_starts_and_areas_keeps_the_smaller_number() -> None:
    tracker, grids = _run(_areas((0, 4), (8, 12)), _areas((0, 12)))

    assert set(grids[1][0, :13]) == {1}
    assert tracker.tracks[2].merged_into == 1


def test_a_split_names_the_track_that_shares_most() -> None:
    # The middle area shares one cell with track 1 and two with track 2; neither goes there.
    tracker, grids = _run(_areas((0, 9), (12, 21)), _areas((0, 5), (9, 13), (15, 21)))

    assert grids[1][0, 9] == 3
    assert tracker.tracks[3].split_from == 2


def test_an_area_linked_to_nothing_is_new_and_a_track_with_no_successor_ends() -> None:
    tracker, grids = _run(_areas((0, 4)), _areas((10, 14)))

    assert grids[1][0, 10] == 2
    new, old = tracker.tracks[2], tracker.tracks[1]
    assert (new.split_from, new.merged_into) == (None, None)
    assert (old.last, old.merged_into) == (FIRST, None)


def test_an_ended_track_is_not_resumed_after_a_day_without_it() -> None:
    _, grids = _run(_areas((0, 4)), _areas(), _areas((0, 4)))

    assert grids[2][0, 0] == 2


def test_with_no_minimum_overlap_one_cell_merges_two_large_areas() -> None:
    tracker, grids = _run(_areas((0, 9), (20, 29)), _areas((9, 29)))

    assert tracker.tracks[2].merged_into == 1
    assert grids[1][0, 20] == 1


def test_a_minimum_overlap_stops_a_one_cell_bridge() -> None:
    tracker, grids = _run(_areas((0, 9), (20, 29)), _areas((9, 29)), f=0.25)

    assert grids[1][0, 20] == 2
    assert tracker.tracks[1].merged_into is None
    assert tracker.tracks[1].last == FIRST


def test_the_overlap_is_a_fraction_of_the_smaller_area() -> None:
    # One shared cell of a two-cell area: half of the smaller, a tenth of the larger.
    _, grids = _run(_areas((0, 9)), _areas((9, 10)), f=0.5)

    assert grids[1][0, 9] == 1


def test_shared_area_is_counted_in_km2_not_in_cells() -> None:
    day1 = np.zeros((6, 12), np.int32)
    day1[0:4, 0] = 1
    day1[0, 1:8] = 1
    day2 = np.zeros((6, 12), np.int32)
    day2[0, 1:6] = 1  # five cells beside the pole
    day2[2:4, 0] = 2  # two cells nearer the equator, more km2
    _, grids = _run(day1, day2)

    assert grids[1][2, 0] == 1 and grids[1][0, 1] == 2


def test_the_peak_area_is_the_largest_daily_area() -> None:
    tracker, _ = _run(_areas((0, 4)), _areas((0, 14)), _areas((0, 2)))

    cell = patches.cell_area_km2((1, 40))[0]
    assert tracker.tracks[1].peak_area_km2 == pytest.approx(15 * cell)


def test_two_runs_give_the_same_tracks() -> None:
    rng = np.random.default_rng(7)
    days = [patches.label(rng.random((12, 24)) < 0.4, 8) for _ in range(15)]

    (one, grids), (two, again) = _run(*days), _run(*days)

    assert one.tracks == two.tracks
    for a, b in zip(grids, again, strict=True):
        np.testing.assert_array_equal(a, b)


def test_the_days_must_follow_each_other() -> None:
    tracker, _ = _run(_areas((0, 4)))

    with pytest.raises(ValueError):
        tracker.step(FIRST + timedelta(days=2), _areas((0, 4)))


def test_an_unset_minimum_overlap_is_refused() -> None:
    with pytest.raises(ValueError):
        tracking.Tracker(replace(method_params.CURRENT, min_overlap=None))
