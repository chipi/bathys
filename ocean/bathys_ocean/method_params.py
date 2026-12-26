"""The parameters of heatwave detection. A field that is ``None`` is one the owner has not set."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date

from . import climatology


@dataclass(frozen=True)
class Params:
    method_version: str
    detect_from: date | None
    show_from: date
    smooth_width: int
    connectivity: int | None  # 4 or 8
    min_overlap: float | None  # 0.0 = any shared cell
    min_peak_area_km2: float | None
    lead_in_days: int | None
    area_category: str | None  # "median" | "mean_ratio" | "max" | "p90_cell"
    min_gap_degc: float | None  # 0.0 = no gap
    share_south: float | None
    share_north: float | None
    final_lag_days: int


CURRENT = Params(
    method_version=climatology.METHOD_VERSION,
    detect_from=None,
    show_from=date(2020, 1, 1),
    smooth_width=climatology.SMOOTH_WIDTH,
    connectivity=None,
    min_overlap=None,
    min_peak_area_km2=None,
    lead_in_days=None,
    area_category=None,
    min_gap_degc=None,
    share_south=None,
    share_north=None,
    final_lag_days=7,
)
