from __future__ import annotations

import dataclasses
from datetime import date

import pytest

from bathys_ocean import climatology, method_params


def test_the_parameters_are_the_ones_the_owner_decided() -> None:
    assert dataclasses.asdict(method_params.CURRENT) == {
        "method_version": climatology.METHOD_VERSION,
        "detect_from": date(2016, 1, 1),
        "show_from": date(2020, 1, 1),
        "smooth_width": 31,
        "connectivity": 8,
        "min_overlap": 0.0,
        "min_peak_area_km2": 100_000.0,
        "lead_in_days": 30,
        "area_category": "median",
        "min_gap_degc": 0.1,
        "share_south": -60.0,
        "share_north": 60.0,
        "final_lag_days": 7,
        "event_min_category": 2,
        "event_opening": 3,
    }


def test_the_parameters_cannot_be_changed_in_place() -> None:
    with pytest.raises(dataclasses.FrozenInstanceError):
        method_params.CURRENT.final_lag_days = 0  # type: ignore[misc]
