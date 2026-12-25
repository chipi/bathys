"""The marine heatwave method as pure functions on arrays (Hobday et al. 2016 and 2018; RFC-014).
Not built: these are its signatures and its contract.

What the two papers fix, and what they leave open, is in
``docs/research/2026-12-26-hobday-papers-read.md`` (the 2016 one read as its accepted manuscript).
The papers say nothing on 29 February or on the edges of the baseline years: the rules here for
both are conventions of the reference implementations, not of the papers.

Intensity is measured against the climatological mean, not the threshold.

The last axes of every array are cells, of any shape, so that a test uses a tiny grid. NaN is no
value (land) and stays NaN, False or 0. A day of year is its number in a leap year, 1 to 366:
29 February is 60 and 1 March is 61 in every year.
"""

from __future__ import annotations

from datetime import date

import numpy as np

#: Days on each side of the day of year: an 11-day window.
WINDOW_HALF = 5
PERCENTILE = 90
MIN_DAYS = 5
MAX_GAP = 2
FEB29 = 60
DAYS_OF_YEAR = 366


def day_of_year(day: date) -> int:
    """1 to 366 on a leap year's numbering."""
    raise NotImplementedError


def window_days(doy: int, first_year: int, last_year: int) -> list[date]:
    """The days whose values make the climatology of ``doy``: in each year the 11 consecutive
    calendar days centred on that day of year, oldest first. Not asked for ``FEB29``, which is
    filled.

    The window is cut at 1 January of ``first_year`` and 31 December of ``last_year``. That is a
    convention of heatwaveR, not of the papers; Oliver's ``marineHeatWaves`` cuts only at the ends
    of the series it is given."""
    raise NotImplementedError


def climatology(samples: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """``(mean, p90)`` over the first axis, one day of year: the 90th percentile by linear
    interpolation (numpy's default), computed in float64 and returned as float32, unsmoothed."""
    raise NotImplementedError


def fill_feb29(curve: np.ndarray) -> np.ndarray:
    """A copy of ``curve``, first axis the 366 days of year, with 29 February set to the mean of
    28 February and 1 March: Oliver's convention, not the papers'."""
    raise NotImplementedError


def smooth(curve: np.ndarray, width: int) -> np.ndarray:
    """The uniform, centred moving mean of ``width`` days over the first axis, periodic, over all
    366 values and after ``fill_feb29``; for the mean and the threshold alike. float32.

    The caller chooses ``width``. The 2016 paper's text says a 30-day moving window. The reference
    implementation uses 31, because it requires an odd width; an even width raises
    ``ValueError`` here too."""
    raise NotImplementedError


def spells(exceed: np.ndarray, min_days: int = MIN_DAYS, max_gap: int = MAX_GAP) -> np.ndarray:
    """The days that belong to a heatwave. ``exceed``, first axis consecutive days, is True where
    the value is strictly above its threshold.

    A spell is at least ``min_days`` such days in a row. Two spells join only if each is one and
    the gap between them is at most ``max_gap`` days; the gap days are then part of the event and
    count toward its duration. A shorter run joins nothing. Spells join in a chain, as in the
    reference code."""
    raise NotImplementedError


def category(sst: np.ndarray, mean: np.ndarray, p90: np.ndarray) -> np.ndarray:
    """The category of one day in each cell as uint8, 1 to 4 (moderate, strong, severe, extreme):
    ``floor(1 + (sst - p90) / (p90 - mean))``, at most 4, which is
    ``floor((sst - mean) / (p90 - mean))``.

    Defined only where ``sst`` is strictly above ``p90``, else 0, so a gap day inside an event
    carries no category. Where ``p90`` equals ``mean``, as under ice, the multiple is undefined:
    a day above the threshold is then 1, and nothing divides by zero."""
    raise NotImplementedError
