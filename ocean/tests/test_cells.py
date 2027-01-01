"""Per-cell detection, on made-up days and thresholds on a grid of three rows and five columns."""

from __future__ import annotations

from datetime import date
from pathlib import Path
from typing import Iterator

import numpy as np
import pytest
import synthetic

from bathys_ocean import cells, climatology as clim, heatwave_method as hm

SHAPE = (3, 5)
SEA = np.ones(SHAPE, dtype=bool)
SEA[1, 1:3] = False
N_SEA = int(SEA.sum())
BASE = "1982-2011"
MEAN, P90 = 9.0, 10.0
HOT, COOL = 11.0, 9.5


@pytest.fixture(autouse=True)
def tiny() -> Iterator[None]:
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(clim, "GRID", SHAPE)
        yield


def on_land_nan(values: np.ndarray | float) -> np.ndarray:
    return np.where(SEA, values, np.nan)


def held(root: Path, days: list[date], hot: np.ndarray) -> Path:
    """Raw files whose sea cells are above the threshold where ``hot``, ``(days, sea cells)``,
    is True, and a threshold set that is the same all year."""
    stack = np.full((len(days), *SHAPE), np.nan)
    for i in range(len(days)):
        stack[i][SEA] = np.where(hot[i], HOT, COOL)
    synthetic.raw_days(root, days, stack)
    synthetic.threshold_set(root, BASE, on_land_nan(MEAN), on_land_nan(P90))
    return root


def run(root: Path, days: list[date], **kwargs: int) -> np.ndarray:
    return cells.flags(cells.inputs(root, days), cells.thresholds(root, BASE), **kwargs)


def one_series(*runs: tuple[bool, int]) -> np.ndarray:
    """The same series in every sea cell."""
    series = np.concatenate([np.full(length, hot) for hot, length in runs])
    return np.repeat(series[:, None], N_SEA, axis=1)


def mixed(days: int) -> np.ndarray:
    """Runs long and short in every cell, different from cell to cell."""
    rng = np.random.default_rng(1)
    out = np.empty((days, N_SEA), dtype=bool)
    for column in range(N_SEA):
        series: list[bool] = []
        hot = bool(column % 2)
        while len(series) < days:
            series += [hot] * int(rng.integers(1, 8 if hot else 4))
            hot = not hot
        out[:, column] = series[:days]
    return out


def test_day_list_holds_both_ends() -> None:
    assert cells.day_list(date(2019, 12, 30), date(2020, 1, 2)) == [
        date(2019, 12, 30),
        date(2019, 12, 31),
        date(2020, 1, 1),
        date(2020, 1, 2),
    ]
    assert cells.day_list(date(2020, 1, 1), date(2020, 1, 1)) == [date(2020, 1, 1)]


def test_inputs_give_the_sea_the_lines_and_a_days_temperature(tmp_path: Path) -> None:
    days = cells.day_list(date(2020, 1, 1), date(2020, 1, 2))
    held(tmp_path, days, one_series((True, 1), (False, 1)))

    inp = cells.inputs(tmp_path, days)

    assert inp.days == days
    np.testing.assert_array_equal(inp.sea, SEA)
    assert [inp.lines[day]["day"] for day in days] == ["2020-01-01", "2020-01-02"]
    sst = inp.sst(days[0])
    assert sst.dtype == np.float32 and sst.shape == SHAPE
    np.testing.assert_array_equal(sst, on_land_nan(HOT).astype(np.float32))


def test_a_spell_begun_before_the_first_shown_day_keeps_its_true_start(tmp_path: Path) -> None:
    days = cells.day_list(date(2019, 12, 25), date(2020, 1, 8))
    # Hot from 30 December to 3 January: three of the five days are shown ones.
    held(tmp_path, days, one_series((False, 5), (True, 5), (False, 5)))

    out = run(tmp_path, days)

    assert out.shape == (len(days), N_SEA) and out.dtype == bool
    assert [day for day, row in zip(days, out) if row.all()] == cells.day_list(
        date(2019, 12, 30), date(2020, 1, 3)
    )
    assert out.sum() == 5 * N_SEA
    # From the first shown day alone the event would not be found at all.
    assert not run(tmp_path, days[days.index(date(2020, 1, 1)) :]).any()


@pytest.mark.parametrize("gap", [1, 2])
def test_gap_days_are_flagged_only_once_the_second_spell_has_five_days(
    tmp_path: Path, gap: int
) -> None:
    hot = one_series((True, 5), (False, gap), (True, 5))
    days = cells.day_list(date(2020, 3, 1), date(2020, 3, len(hot)))
    held(tmp_path, days, hot)
    gap_rows = slice(5, 5 + gap)

    four = run(tmp_path, days[:-1])
    five = run(tmp_path, days)

    assert not four[gap_rows].any() and not four[5 + gap :].any() and four[:5].all()
    assert five.all()


def test_appending_days_never_changes_a_flag_six_days_back(tmp_path: Path) -> None:
    hot = mixed(40)
    # The latest day that may still change: the first of two gap days, the fifth hot day to come.
    hot[:, 0] = False
    hot[10:15, 0] = hot[17:22, 0] = True
    days = cells.day_list(date(2020, 3, 1), date(2020, 4, 9))
    held(tmp_path, days, hot)
    full = run(tmp_path, days)

    for held_days in range(7, len(days)):
        part = run(tmp_path, days[:held_days])
        newest = held_days - 1
        np.testing.assert_array_equal(part[: newest - 5], full[: newest - 5], f"{held_days} days")

    assert full[15, 0] and not run(tmp_path, days[:21])[15, 0], "five days back it does change"


def test_the_block_size_changes_nothing(tmp_path: Path) -> None:
    days = cells.day_list(date(2020, 3, 1), date(2020, 3, 30))
    held(tmp_path, days, mixed(len(days)))

    whole = run(tmp_path, days, block=N_SEA)

    assert whole.any() and not whole.all()
    for block in (1, 7):
        np.testing.assert_array_equal(run(tmp_path, days, block=block), whole)
    np.testing.assert_array_equal(run(tmp_path, days), whole)


def test_packed_flags_are_the_flags_row_by_row(tmp_path: Path) -> None:
    # 13 sea cells: a block of 8 ends inside a byte, one of 16 holds them all.
    days = cells.day_list(date(2020, 3, 1), date(2020, 3, 30))
    held(tmp_path, days, mixed(len(days)))
    inp, thr = cells.inputs(tmp_path, days), cells.thresholds(tmp_path, BASE)
    whole = cells.flags(inp, thr)

    for block in (8, 16, 4096):
        packed = cells.packed_flags(inp, thr, block=block)
        assert len(packed) == len(days)
        rows = np.array([packed[i] for i in range(len(packed))])
        assert rows.dtype == bool
        np.testing.assert_array_equal(rows, whole)


def test_a_packed_block_that_splits_a_byte_is_refused(tmp_path: Path) -> None:
    days = cells.day_list(date(2020, 3, 1), date(2020, 3, 5))
    held(tmp_path, days, mixed(len(days)))

    with pytest.raises(ValueError, match="multiple of eight"):
        cells.packed_flags(cells.inputs(tmp_path, days), cells.thresholds(tmp_path, BASE), block=12)


def test_each_sea_cell_is_flagged_from_its_own_series_in_row_major_order(tmp_path: Path) -> None:
    hot = np.zeros((8, N_SEA), dtype=bool)
    # The sixth sea cell in row-major order is row 1, column 0.
    hot[:, 5] = True
    days = cells.day_list(date(2020, 3, 1), date(2020, 3, 8))
    held(tmp_path, days, hot)

    out = run(tmp_path, days)

    np.testing.assert_array_equal(out, hot)
    assert cells.inputs(tmp_path, days).sst(days[0])[1, 0] == HOT


def test_a_missing_input_day_is_refused(tmp_path: Path) -> None:
    days = cells.day_list(date(2020, 3, 1), date(2020, 3, 5))
    held(tmp_path, days[:2] + days[3:], one_series((True, 4)))

    with pytest.raises(clim.InputError) as refused:
        cells.inputs(tmp_path, days)

    assert refused.value.days == [date(2020, 3, 3)]


def test_days_that_are_not_consecutive_are_refused(tmp_path: Path) -> None:
    days = cells.day_list(date(2020, 3, 1), date(2020, 3, 6))
    held(tmp_path, days, one_series((True, 6)))

    with pytest.raises(ValueError, match="consecutive"):
        run(tmp_path, days[:2] + days[3:])


def test_thresholds_on_another_ocean_than_the_inputs_are_refused(tmp_path: Path) -> None:
    days = cells.day_list(date(2020, 3, 1), date(2020, 3, 5))
    held(tmp_path, days, one_series((True, 5)))
    synthetic.threshold_set(tmp_path, BASE, np.full(SHAPE, MEAN), np.full(SHAPE, P90))

    with pytest.raises(clim.InputError, match="ocean mask"):
        run(tmp_path, days)


def by_day_of_year(tmp_path: Path) -> Path:
    """A set whose threshold is the day of year in hundredths, so that each is told apart."""
    doys = np.arange(1, 367)[:, None, None]
    p90 = np.where(SEA, 10 + doys / 100, np.nan)
    return synthetic.threshold_set(tmp_path, BASE, p90 - 1, p90)


@pytest.mark.parametrize(
    "day,doy",
    [
        (date(2019, 2, 28), 59),
        (date(2020, 2, 29), 60),
        (date(2019, 3, 1), 61),
        (date(2020, 3, 1), 61),
        (date(2019, 12, 31), 366),
    ],
)
def test_a_days_thresholds_are_those_of_its_day_of_year(
    tmp_path: Path, day: date, doy: int
) -> None:
    folder = by_day_of_year(tmp_path)

    thr = cells.thresholds(tmp_path, BASE)
    mean, p90 = thr.day(day)

    assert mean.dtype == p90.dtype == np.float32
    assert p90[0, 0] == np.float32(10 + doy / 100) and mean[0, 0] == np.float32(9 + doy / 100)
    assert np.isnan(p90[1, 1])
    assert len(thr.files) == 366
    assert thr.evidence_name == (folder / "manifest.json").relative_to(tmp_path).as_posix()


def test_29_february_is_held_against_its_own_threshold(tmp_path: Path) -> None:
    days = cells.day_list(date(2020, 2, 27), date(2020, 3, 2))
    stack = np.full((len(days), *SHAPE), np.nan)
    # 0.01 above its own day of year's threshold: a later day's threshold would not be passed.
    for i, day in enumerate(days):
        stack[i][SEA] = 10 + hm.day_of_year(day) / 100 + 0.01
    synthetic.raw_days(tmp_path, days, stack)
    by_day_of_year(tmp_path)

    assert run(tmp_path, days).all()


def test_a_threshold_file_that_is_not_its_checksum_is_refused(tmp_path: Path) -> None:
    folder = by_day_of_year(tmp_path)
    np.savez_compressed(folder / "clim" / "061.npz", mean=np.zeros(SHAPE), p90=np.zeros(SHAPE))

    with pytest.raises(RuntimeError, match="061"):
        cells.thresholds(tmp_path, BASE).day(date(2020, 3, 1))


def test_state_grid_tells_categories_gap_days_and_cells_without_one_apart() -> None:
    sea = np.array([[True, True, True], [True, True, False]])
    mean = np.where(sea, 20.0, np.nan).astype(np.float32)
    p90 = np.where(sea, 21.0, np.nan).astype(np.float32)
    p90[1, 0] = 20.05
    sst = np.array([[21.5, 24.5, 20.5], [23.0, 30.0, np.nan]], dtype=np.float32)
    # Sea cells in row-major order; the last one is hot but in no heatwave.
    flag_row = np.array([True, True, True, True, False])

    out = cells.state_grid(flag_row, sst, mean, p90, sea, 0.1)

    assert out.dtype == np.uint8
    assert out.tolist() == [[1, 4, cells.STATE_GAP_DAY], [cells.STATE_NO_CATEGORY, 0, 0]]
    assert cells.state_grid(flag_row, sst, mean, p90, sea, None)[1, 0] == 4
    assert (cells.STATE_NONE, cells.STATE_GAP_DAY, cells.STATE_NO_CATEGORY) == (0, 5, 6)
