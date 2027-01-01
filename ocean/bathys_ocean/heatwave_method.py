"""The marine heatwave method as pure functions on arrays (Hobday et al. 2016 and 2018; RFC-014).

What the two papers fix, and what they leave open, is in
``docs/research/2026-12-26-hobday-papers-read.md`` (the 2016 one read as its accepted manuscript).
Each function says where its rule comes from: a paper with its section (H16 is the 2016 one, H18
the 2018 one), a convention of a reference implementation (Oliver's ``marineHeatWaves``, Python;
heatwaveR, R), or a choice of Bathys's own. The papers say nothing on 29 February. For the ends of
the baseline years the 2016 paper says a bootstrapping procedure against bias "might be employed";
Bathys does not use it.

Intensity is measured against the climatological mean, not the threshold.

The last axes of every array are cells, of any shape, so that a test uses a tiny grid. NaN is no
value (land) and stays NaN, False or 0. A day of year is its number in a leap year, 1 to 366:
29 February is 60 and 1 March is 61 in every year.
"""

from __future__ import annotations

from datetime import date, timedelta

import numpy as np

#: Days on each side of the day of year: an 11-day window (H16 section 2 and Table 2).
WINDOW_HALF = 5
#: H16 section 4.
PERCENTILE = 90
#: H16 section 2, "prolonged".
MIN_DAYS = 5
#: H16 section 2, "discrete".
MAX_GAP = 2
#: numpy's name for the percentile's interpolation.
INTERPOLATION = "linear"
FEB29_RULE = "mean of the values of 28 February and 1 March, before smoothing"
EDGE_RULE = "window cut at 1 January of the first year and 31 December of the last"
#: Raise it with every change to what the thresholds' files hold, the three rules above among
#: them: a file built under another value is computed again.
METHOD_REVISION = "1"
FEB29 = 60
DAYS_OF_YEAR = 366
#: Any leap year: it carries the numbering of a day of year.
_LEAP = 2000


def day_of_year(day: date) -> int:
    """1 to 366 on a leap year's numbering. Oliver's convention."""
    return date(_LEAP, day.month, day.day).timetuple().tm_yday


def window_days(doy: int, first_year: int, last_year: int) -> list[date]:
    """The days whose values make the climatology of ``doy``: in each year the 11 consecutive
    calendar days centred on that day of year, oldest first. Not asked for ``FEB29``, which is
    filled.

    The 11 days, pooled over all the years, are H16 Table 2. Counting them as consecutive calendar
    days, also beside 29 February, is Oliver's way.

    The window is cut at 1 January of ``first_year`` and 31 December of ``last_year``. That is a
    convention of heatwaveR, not of the papers; Oliver's ``marineHeatWaves`` cuts only at the ends
    of the series it is given."""
    if doy == FEB29:
        raise ValueError("29 February has no window: it is filled from its neighbours")
    if not 1 <= doy <= DAYS_OF_YEAR:
        raise ValueError(f"no day of year {doy}")
    centre = date(_LEAP, 1, 1) + timedelta(days=doy - 1)
    low, high = date(first_year, 1, 1), date(last_year, 12, 31)
    days = (
        date(year, centre.month, centre.day) + timedelta(days=offset)
        for year in range(first_year, last_year + 1)
        for offset in range(-WINDOW_HALF, WINDOW_HALF + 1)
        if low <= date(year, centre.month, centre.day) + timedelta(days=offset) <= high
    )
    return list(days)


def climatology(samples: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """``(mean, p90)`` over the first axis, one day of year: the 90th percentile by linear
    interpolation (numpy's default), computed in float64 and returned as float32, unsmoothed.

    The mean and the 90th percentile are H16 Table 2 and section 4. The interpolation is not in the
    paper: it is the reference implementations'. A cell with any NaN sample has NaN for both."""
    # Each cell's samples lie together: the percentile reads them several times faster so.
    values = np.ascontiguousarray(np.moveaxis(np.asarray(samples, dtype=np.float64), 0, -1))
    mean = values.mean(axis=-1)
    p90 = np.percentile(values, PERCENTILE, axis=-1, method=INTERPOLATION)
    return mean.astype(np.float32), p90.astype(np.float32)


def fill_feb29(curve: np.ndarray) -> np.ndarray:
    """A copy of ``curve``, first axis the 366 days of year, with 29 February set to the mean of
    28 February and 1 March: Oliver's convention, not the papers'."""
    out = np.array(curve, copy=True)
    if out.shape[0] != DAYS_OF_YEAR:
        raise ValueError(f"a curve has {DAYS_OF_YEAR} days, not {out.shape[0]}")
    at = FEB29 - 1
    out[at] = (out[at - 1].astype(np.float64) + out[at + 1]) / 2
    return out


def smooth(curve: np.ndarray, width: int) -> np.ndarray:
    """The uniform, centred moving mean of ``width`` days over the first axis, periodic, over all
    366 values and after ``fill_feb29``; for the mean and the threshold alike. float32.

    H16 section 4 says smoothing may be needed and names a 30-day moving window, without saying
    which average, whether it wraps the year or whether the mean is smoothed too. Uniform,
    periodic and both curves are Oliver's.

    The caller chooses ``width``. It must be odd, as the reference implementation requires; that
    one uses 31 unless told otherwise and states no reason for the number. A centred window of an
    even width would reach ``width / 2`` days to each side and give the two end days half a weight
    each, a choice neither the paper nor the reference makes, so an even width raises
    ``ValueError``."""
    if width % 2 != 1 or not 1 <= width <= DAYS_OF_YEAR:
        raise ValueError(f"the smoothing width must be an odd number of days, not {width}")
    if curve.shape[0] != DAYS_OF_YEAR:
        raise ValueError(f"a curve has {DAYS_OF_YEAR} days, not {curve.shape[0]}")
    half = width // 2
    out = np.empty(curve.shape, dtype=np.float32)
    for day in range(DAYS_OF_YEAR):
        total = np.zeros(curve.shape[1:], dtype=np.float64)
        for offset in range(-half, half + 1):
            total += curve[(day + offset) % DAYS_OF_YEAR]
        out[day] = total / width
    return out


def exceeds(sst: np.ndarray, p90: np.ndarray) -> np.ndarray:
    """Where the value is strictly above its threshold (H16 Table 2). A day equal to it is not
    above, as in Oliver's code.

    Both are compared as float32, the precision the thresholds are kept in: a float64 value equal
    to the threshold would otherwise count as above it by the rounding alone."""
    return np.asarray(sst, dtype=np.float32) > np.asarray(p90, dtype=np.float32)


def _run_to_here(mask: np.ndarray) -> np.ndarray:
    """For each step of the first axis, how many True in a row end there."""
    out = np.zeros(mask.shape, dtype=np.int32)
    count = np.zeros(mask.shape[1:], dtype=np.int32)
    for i in range(mask.shape[0]):
        count = np.where(mask[i], count + 1, 0)
        out[i] = count
    return out


def spells(exceed: np.ndarray, min_days: int = MIN_DAYS, max_gap: int = MAX_GAP) -> np.ndarray:
    """The days that belong to a heatwave. ``exceed``, first axis consecutive days, is True where
    the value is strictly above its threshold.

    A spell is at least ``min_days`` such days in a row (H16 section 2). Two spells join only if
    each is one and the gap between them is at most ``max_gap`` days; the gap days are then part of
    the event and count toward its duration (H16 section 2, with its examples). A shorter run joins
    nothing. Spells join in a chain, as in Oliver's code; the paper does not say."""
    exceed = np.asarray(exceed, dtype=bool)
    ahead = _run_to_here(exceed)
    behind = _run_to_here(exceed[::-1])[::-1]
    long = exceed & (ahead + behind - 1 >= min_days)

    quiet = ~long
    ahead = _run_to_here(quiet)
    behind = _run_to_here(quiet[::-1])[::-1]
    days = exceed.shape[0]
    # int32 as the runs are: an int64 index would widen each sum below to a copy twice the size.
    at = np.arange(days, dtype=np.int32).reshape(-1, *[1] * (exceed.ndim - 1))
    # A gap is bounded by a spell on both sides: it reaches neither end of the series.
    between = (at - ahead >= 0) & (at + behind <= days - 1)
    return long | (quiet & between & (ahead + behind - 1 <= max_gap))


def category(
    sst: np.ndarray, mean: np.ndarray, p90: np.ndarray, min_gap: float | None = None
) -> np.ndarray:
    """The category of one day in each cell as uint8, 1 to 4 (moderate, strong, severe, extreme):
    ``floor(1 + (sst - p90) / (p90 - mean))``, at most 4, which is
    ``floor((sst - mean) / (p90 - mean))``. The multiples and their names are H18, "Categories of
    marine heatwaves"; which category takes exactly 2, 3 or 4 is not fixed there, and ``floor``,
    Oliver's, gives the higher.

    The three values are float32, the precision they are kept in, so a value that is an exact
    multiple in decimals can fall a hair short of it. A value within what that rounding can move
    the comparison, half a float32 step of each term, counts as the multiple itself. That is
    Bathys's own.

    Defined only where ``sst`` is strictly above ``p90``, else 0, so a gap day inside an event
    carries no category (H18 Table 2, caption). Where ``p90`` does not exceed ``mean``, as under
    ice, the multiple is undefined: a day above the threshold is then 1. That guard is Bathys's
    own.

    With ``min_gap``, a cell whose ``p90 - mean`` is under it has no category, 0; a gap of exactly
    ``min_gap`` keeps its category, within the same rounding. ``None`` and 0 ask for no smallest
    gap. That is Bathys's own too."""
    above = exceeds(sst, p90)
    single = [np.asarray(values, dtype=np.float32) for values in (sst, mean, p90)]
    value, centre, threshold = (values.astype(np.float64) for values in single)
    steps = [np.spacing(np.abs(values)).astype(np.float64) for values in single]
    gap = threshold - centre
    out = above.astype(np.uint8)
    for multiple in (2, 3, 4):
        rounding = (steps[0] + (multiple - 1) * steps[1] + multiple * steps[2]) / 2
        out += above & (gap > 0) & (value - centre >= multiple * gap - rounding)
    if min_gap:
        out = np.where(gap < min_gap - (steps[1] + steps[2]) / 2, 0, out).astype(np.uint8)
    return out


def intensity(sst: np.ndarray, mean: np.ndarray) -> np.ndarray:
    """The anomaly against the climatological mean, not the threshold (H16 Table 2), float32."""
    return np.asarray(sst, dtype=np.float32) - np.asarray(mean, dtype=np.float32)
