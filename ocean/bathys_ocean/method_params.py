"""The parameters of heatwave detection. A field that is ``None`` is one the owner has not set."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date

from . import climatology, named_areas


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
    #: Events are built from the cells of this category and up.
    event_min_category: int = 2
    #: The side of the square of the morphological opening before labelling; None for none.
    event_opening: int | None = 3


CURRENT = Params(
    method_version=climatology.METHOD_VERSION,
    detect_from=date(2016, 1, 1),
    show_from=date(2020, 1, 1),
    smooth_width=climatology.SMOOTH_WIDTH,
    connectivity=8,
    min_overlap=0.0,
    min_peak_area_km2=100_000.0,
    lead_in_days=30,
    area_category="median",
    min_gap_degc=0.1,
    share_south=float(named_areas.BAND.south),
    share_north=float(named_areas.BAND.north),
    final_lag_days=7,
)
