from __future__ import annotations

import dataclasses
from datetime import date

import pytest

from bathys_ocean import climatology, method_params


def test_only_what_the_owner_has_decided_is_set() -> None:
    assert dataclasses.asdict(method_params.CURRENT) == {
        "method_version": climatology.METHOD_VERSION,
        "detect_from": None,
        "show_from": date(2020, 1, 1),
        "smooth_width": 31,
        "connectivity": None,
        "min_overlap": None,
        "min_peak_area_km2": None,
        "lead_in_days": None,
        "area_category": None,
        "min_gap_degc": None,
        "share_south": None,
        "share_north": None,
        "final_lag_days": 7,
    }


def test_the_parameters_cannot_be_changed_in_place() -> None:
    with pytest.raises(dataclasses.FrozenInstanceError):
        method_params.CURRENT.final_lag_days = 0  # type: ignore[misc]
