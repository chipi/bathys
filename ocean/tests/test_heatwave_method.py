"""The heatwave method's pure functions."""

from __future__ import annotations

from datetime import date

import numpy as np
import pytest

from bathys_ocean import heatwave_method as hm


def series(*runs: tuple[bool, int]) -> np.ndarray:
    return np.concatenate([np.full(length, hot) for hot, length in runs])


def lengths(mask: np.ndarray) -> list[int]:
    edges = np.flatnonzero(np.diff(np.r_[False, mask, False].astype(int)))
    return (edges[1::2] - edges[::2]).tolist()


def test_day_of_year_numbers_every_year_as_a_leap_year() -> None:
    assert hm.day_of_year(date(2001, 1, 1)) == 1
    assert hm.day_of_year(date(2001, 2, 28)) == 59
    assert hm.day_of_year(date(2004, 2, 29)) == 60
    assert hm.day_of_year(date(2001, 3, 1)) == hm.day_of_year(date(2004, 3, 1)) == 61
    assert hm.day_of_year(date(2001, 12, 31)) == 366


@pytest.mark.parametrize(
    "doy,count", [(1, 28), (2, 29), (5, 32), (6, 33), (361, 33), (362, 32), (366, 28)]
)
def test_the_window_is_cut_only_at_the_baselines_two_ends(doy: int, count: int) -> None:
    days = hm.window_days(doy, 2001, 2003)

    assert len(days) == len(set(days)) == count
    assert days == sorted(days)
    assert min(days) >= date(2001, 1, 1) and max(days) <= date(2003, 12, 31)


def test_the_window_of_1_january_reaches_into_the_december_before() -> None:
    days = hm.window_days(1, 2001, 2003)

    assert days[:6] == [date(2001, 1, d) for d in range(1, 7)]
    assert days[6] == date(2001, 12, 27) and days[16] == date(2002, 1, 6)


def test_the_window_beside_29_february_is_11_consecutive_calendar_days() -> None:
    days = hm.window_days(61, 2003, 2004)

    assert days[:11] == [date(2003, 2, 24 + k) for k in range(5)] + [
        date(2003, 3, k) for k in range(1, 7)
    ]
    assert days[11:] == [date(2004, 2, 25 + k) for k in range(5)] + [
        date(2004, 3, k) for k in range(1, 7)
    ]


def test_29_february_has_no_window() -> None:
    with pytest.raises(ValueError, match="filled"):
        hm.window_days(hm.FEB29, 2001, 2004)


@pytest.mark.parametrize("doy", [0, 367])
def test_a_day_of_year_outside_1_to_366_has_no_window(doy: int) -> None:
    with pytest.raises(ValueError):
        hm.window_days(doy, 2001, 2004)


def test_mean_and_percentile_by_hand() -> None:
    values = np.array([3.0, 1.0, 4.0, 1.0, 5.0, 9.0, 2.0])
    samples = np.stack([values, values + 10, np.full(7, np.nan)], axis=1)

    mean, p90 = hm.climatology(samples)

    # sorted 1 1 2 3 4 5 9, position 0.9 * 6 = 5.4, so 5 + 0.4 * (9 - 5)
    np.testing.assert_allclose(mean[:2], [25 / 7, 25 / 7 + 10], rtol=1e-6)
    np.testing.assert_allclose(p90[:2], [6.6, 16.6], rtol=1e-6)
    assert np.isnan(mean[2]) and np.isnan(p90[2])
    assert mean.dtype == p90.dtype == np.float32


def test_statistics_are_computed_in_float64() -> None:
    samples = np.array([[16777216.0], [1.0], [1.0], [1.0]], dtype=np.float32)

    mean, _ = hm.climatology(samples)

    assert mean[0] == np.float32((16777216.0 + 3) / 4)


def test_29_february_is_the_mean_of_its_two_neighbours() -> None:
    curve = np.tile(np.arange(366, dtype=np.float32)[:, None], (1, 2))
    curve[58], curve[59], curve[60] = 10.0, np.nan, 14.0

    filled = hm.fill_feb29(curve)

    assert (filled[59] == 12.0).all()
    assert np.isnan(curve[59]).all(), "the input is left as it was"
    assert filled.dtype == np.float32
    np.testing.assert_array_equal(np.delete(filled, 59, 0), np.delete(curve, 59, 0))


def test_smoothing_wraps_the_year() -> None:
    curve = np.zeros((366, 2), dtype=np.float32)
    curve[0, 0] = 3.0

    out = hm.smooth(curve, 3)

    assert out[[365, 0, 1], 0].tolist() == [1.0, 1.0, 1.0]
    assert out[[364, 2], 0].tolist() == [0.0, 0.0]
    assert (out[:, 1] == 0).all()
    assert out.dtype == np.float32


def test_smoothing_of_31_days_reaches_15_on_each_side() -> None:
    curve = np.zeros((366, 1))
    curve[365] = 31.0

    out = hm.smooth(curve, 31)

    assert np.flatnonzero(out[:, 0]).tolist() == list(range(0, 15)) + list(range(350, 366))
    assert out.sum() == pytest.approx(31.0)


def test_land_stays_no_value_through_smoothing() -> None:
    curve = np.ones((366, 2))
    curve[:, 1] = np.nan

    out = hm.smooth(hm.fill_feb29(curve), 31)

    assert (out[:, 0] == 1).all() and np.isnan(out[:, 1]).all()


@pytest.mark.parametrize("width", [30, 0, -3, 367])
def test_smoothing_refuses_a_width_that_is_not_odd_and_within_the_year(width: int) -> None:
    with pytest.raises(ValueError, match="odd"):
        hm.smooth(np.zeros((366, 1)), width)


def test_smoothing_has_no_default_width() -> None:
    with pytest.raises(TypeError):
        hm.smooth(np.zeros((366, 1)))  # type: ignore[call-arg]


def test_a_value_at_the_threshold_is_not_above_it() -> None:
    # 0.01 as float32 lies below 0.01 as float64: compared in float64, the tie would pass.
    assert np.float64(np.float32(0.01)) < 0.01
    assert not hm.exceeds(np.array([0.01]), np.array([0.01], dtype=np.float32))[0]
    assert hm.exceeds(np.array([0.02]), np.array([0.01], dtype=np.float32))[0]
    assert not hm.exceeds(np.array([np.nan]), np.array([np.nan]))[0]


@pytest.mark.parametrize(
    "runs,expected",
    [
        ([(True, 5)], [5]),
        ([(True, 4)], []),
        ([(True, 5), (False, 2), (True, 5)], [12]),
        ([(True, 5), (False, 2), (True, 6)], [13]),
        ([(True, 5), (False, 3), (True, 5)], [5, 5]),
        ([(True, 5), (False, 4), (True, 6)], [5, 6]),
        ([(True, 2), (False, 1), (True, 5)], [5]),
        ([(True, 5), (False, 1), (True, 2)], [5]),
        ([(True, 5), (False, 1), (True, 5), (False, 2), (True, 5)], [18]),
        ([(True, 5), (False, 1), (True, 1), (False, 1), (True, 5)], [5, 5]),
        ([(True, 4), (False, 1), (True, 4)], []),
    ],
)
def test_spells(runs: list[tuple[bool, int]], expected: list[int]) -> None:
    exceed = series((False, 6), *runs, (False, 6))

    assert lengths(hm.spells(exceed)) == expected


def test_a_spell_may_touch_either_end_and_a_gap_there_joins_nothing() -> None:
    exceed = series((False, 2), (True, 5), (False, 2))
    assert hm.spells(exceed).tolist() == exceed.tolist()
    assert hm.spells(series((True, 5))).all()


def test_each_cell_has_its_own_spells() -> None:
    five = series((True, 5), (False, 7))
    joined = series((True, 5), (False, 2), (True, 5))
    four = series((True, 4), (False, 8))
    cube = np.stack([five, joined, four, ~four], axis=1).reshape(12, 2, 2)

    out = hm.spells(cube)

    assert out.shape == cube.shape
    assert out.sum(axis=0).tolist() == [[5, 12], [0, 8]]


@pytest.mark.parametrize(
    "multiple,expected",
    [(0.5, 0), (1.0, 0), (1.01, 1), (1.99, 1), (2.0, 2), (3.0, 3), (4.0, 4), (4.5, 4), (6.0, 4)],
)
def test_category_counts_multiples_of_the_gap_from_the_mean(multiple: float, expected: int) -> None:
    mean, p90 = np.array([20.0]), np.array([21.0])

    out = hm.category(mean + multiple * (p90 - mean), mean, p90)

    assert out.tolist() == [expected]
    assert out.dtype == np.uint8


def test_category_where_the_threshold_does_not_exceed_the_mean_is_1_above_it() -> None:
    mean = np.array([-1.8, -1.8, -1.71, np.nan])
    p90 = np.array([-1.8, -1.8, -1.8, np.nan])
    sst = np.array([-1.8, 3.0, 3.0, np.nan])

    with np.errstate(all="raise"):
        out = hm.category(sst, mean, p90)

    assert out.tolist() == [0, 1, 1, 0]


@pytest.mark.parametrize("multiple", [2, 3, 4])
def test_an_exact_multiple_of_hundredths_takes_the_higher_category(multiple: int) -> None:
    rng = np.random.default_rng(multiple)
    mean = rng.integers(-180, 3000, 200_000)
    gap = rng.integers(1, 500, 200_000)
    tie = mean + multiple * gap

    def single(hundredths: np.ndarray) -> np.ndarray:
        return (hundredths / 100).astype(np.float32)

    at = hm.category(single(tie), single(mean), single(mean + gap))
    below = hm.category(single(tie - 1), single(mean), single(mean + gap))

    assert np.unique(at).tolist() == [multiple]
    # One hundredth under the tie is the category below, unless the gap is that hundredth itself.
    assert (below[gap > 1] == multiple - 1).all()


def test_the_tie_that_fell_short_in_the_review() -> None:
    values = (np.array([v], dtype=np.float32) for v in (20.72, 20.0, 20.36))

    assert hm.category(*values).tolist() == [2]


def test_a_cell_with_one_sample_missing_has_no_statistics() -> None:
    mean, p90 = hm.climatology(np.array([[1.0, 1.0], [np.nan, 2.0], [3.0, 3.0]]))

    assert np.isnan(mean[0]) and np.isnan(p90[0]) and np.isfinite([mean[1], p90[1]]).all()


def test_intensity_is_measured_from_the_mean() -> None:
    out = hm.intensity(np.array([23.5, np.nan]), np.array([20.0, np.nan]))

    assert out[0] == np.float32(3.5) and np.isnan(out[1])
    assert out.dtype == np.float32
