"""The smallest gap between threshold and mean that ``category`` gives a category for."""

from __future__ import annotations

import numpy as np
import pytest

from bathys_ocean import heatwave_method as hm

MEAN = np.array([20.0, 20.0, 20.0, -1.8, -1.8, np.nan], dtype=np.float32)
P90 = np.array([20.05, 20.5, 20.05, -1.8, -1.81, np.nan], dtype=np.float32)
SST = np.array([23.0, 21.2, 20.0, 3.0, 3.0, np.nan], dtype=np.float32)


@pytest.mark.parametrize("gap", [None, 0.0])
def test_without_a_gap_the_categories_are_as_before(gap: float | None) -> None:
    out = hm.category(SST, MEAN, P90, min_gap=gap)

    assert out.tolist() == hm.category(SST, MEAN, P90).tolist() == [4, 2, 0, 1, 1, 0]


def test_under_the_gap_there_is_no_category() -> None:
    out = hm.category(SST, MEAN, P90, min_gap=0.1)

    assert out.tolist() == [0, 2, 0, 0, 0, 0]
    assert out.dtype == np.uint8


def test_a_gap_of_exactly_the_smallest_keeps_its_category() -> None:
    rng = np.random.default_rng(0)
    mean = rng.integers(-180, 3000, 100_000)

    def single(hundredths: np.ndarray) -> np.ndarray:
        return (hundredths / 100).astype(np.float32)

    at = hm.category(single(mean + 500), single(mean), single(mean + 10), min_gap=0.1)
    under = hm.category(single(mean + 500), single(mean), single(mean + 9), min_gap=0.1)

    assert np.unique(at).tolist() == [4] and np.unique(under).tolist() == [0]
