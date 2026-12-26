"""The measurement by which the owner chooses the parameters of heatwave detection: tables A to J,
from the raw daily files and one baseline's thresholds. No database.

Under ``$OCEAN_DATA_DIR/measure/{stamp}/``: ``table.json``, ``table.md`` and ``units/``, one file
for each finished piece of work. Run again with the same ``--stamp``, what is held is not computed
again. The flag cubes are removed at the end of a run.
"""

from __future__ import annotations

import argparse
import json
import logging
import multiprocessing
import pickle
import resource
import sys
import time
from concurrent.futures import as_completed, ProcessPoolExecutor
from dataclasses import asdict, dataclass, replace
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import numpy as np
from scipy import ndimage

from . import (
    cells,
    climatology,
    heatwave_method as hm,
    measure_events as events,
    method_params,
    oisst,
    patches,
    tracking,
)
from .measure_events import markdown_table as _table, number as _f

#: The tables a run makes when none is named.
LETTERS = "ABCDEFG"
#: Asked for by name: events from the stronger cells, our places, published figures.
EVENT_LETTERS = "HIJ"
#: ``(name, connectivity, smallest overlap, opened before labelling)``; the first is the one the
#: other tables are computed with.
VARIANTS = (
    ("8 f=0", 8, 0.0, False),
    ("4 f=0", 4, 0.0, False),
    ("8 f=0.1", 8, 0.1, False),
    ("8 f=0.25", 8, 0.25, False),
    ("8 f=0.5", 8, 0.5, False),
    ("8 f=0 opening", 8, 0.0, True),
)
BASE = VARIANTS[0]
AREA_RULES = ("median", "mean_ratio", "max", "p90_cell")
#: Latitude edges of table E.
BANDS = ((-90, -60, "90S-60S"), (-60, -30, "60S-30S"), (-30, 30, "30S-30N"),
         (30, 60, "30N-60N"), (60, 90, "60N-90N"))  # fmt: skip
#: Peak areas under this get no centre and box: none of them can be among the ten largest.
BOX_FLOOR_KM2 = 500_000.0


@dataclass(frozen=True)
class Options:
    first: date = date(2019, 7, 1)
    through: date = date(2026, 12, 24)
    show_from: date = method_params.CURRENT.show_from
    floors: tuple = (0.0, 1e3, 1e4, 5e4, 1e5, 5e5)
    lead_ins: tuple = (7, 14, 30)
    gaps: tuple = (None, 0.05, 0.1, 0.2, 0.3, 0.5)
    named_dates: tuple = (
        date(2020, 1, 1), date(2021, 7, 1), date(2023, 8, 1),
        date(2024, 4, 1), date(2026, 12, 24),
    )  # fmt: skip
    #: The starts of table G, the longest run among them.
    starts: tuple = (date(2019, 7, 1), date(2019, 1, 1), date(2018, 1, 1), date(2016, 1, 1))
    #: Tables B, C, D and G are also given for events of at least this peak area.
    second_floor: float = 1e5
    workers: int = 3


@dataclass(frozen=True)
class DiskSource:
    root: Path
    baseline: str

    def inputs(self, days):
        return cells.inputs(self.root, days)

    def thresholds(self):
        return _Cached(cells.thresholds(self.root, self.baseline))


class _Cached:
    """Each day of year is read from disk once: about 3 GB when all 366 are held."""

    def __init__(self, thr) -> None:
        self._thr = thr
        self._held: dict[int, tuple] = {}

    def day(self, day: date):
        doy = hm.day_of_year(day)
        if doy not in self._held:
            self._held[doy] = self._thr.day(day)
        return self._held[doy]


_STARTED = time.monotonic()


def say(text: str) -> None:
    peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    gb = peak / (1e9 if sys.platform == "darwin" else 1e6)
    print(f"[{time.monotonic() - _STARTED:7.0f} s, peak {gb:4.1f} GB] {text}", flush=True)


def opened(mask: np.ndarray) -> np.ndarray:
    """A morphological opening by a 3 x 3 square, the first and last columns neighbours."""
    padded = np.pad(np.pad(mask, ((0, 0), (2, 2)), mode="wrap"), ((2, 2), (0, 0)))
    return ndimage.binary_opening(padded, np.ones((3, 3), dtype=bool))[2:-2, 2:-2]


def _save(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(f".{path.name}.tmp")
    temp.write_bytes(pickle.dumps(value, protocol=pickle.HIGHEST_PROTOCOL))
    temp.replace(path)


def _load(out: Path, name: str) -> Any:
    return pickle.loads((out / "units" / f"{name}.pkl").read_bytes())


def _held(out: Path, name: str) -> bool:
    return (out / "units" / f"{name}.pkl").is_file()


def _flags_path(out: Path, start: date) -> Path:
    return out / f"flags-{start:%Y%m%d}.npy"


def _make_flags(source, out: Path, start: date, through: date) -> None:
    path = _flags_path(out, start)
    if path.is_file():
        return
    say(f"pass A from {start}: verifying the inputs")
    inp = source.inputs(cells.day_list(start, through))
    say(f"pass A from {start}: flags of {len(inp.days)} days")
    flag = cells.flags(inp, source.thresholds())
    temp = out / f".{path.name}.tmp"
    with temp.open("wb") as handle:
        np.save(handle, flag)
    temp.replace(path)
    say(f"pass A from {start}: done")


class _Grown:
    """Arrays with one place per track, made longer as tracks are born."""

    def __init__(self, **kinds) -> None:
        self._kinds = kinds
        self.size = 0
        for name, (dtype, fill, *width) in kinds.items():
            setattr(self, name, np.full((1024, *width), fill, dtype=dtype))

    def reach(self, size: int) -> None:
        self.size = max(self.size, size)
        for name, (dtype, fill, *width) in self._kinds.items():
            held = getattr(self, name)
            if size > len(held):
                longer = np.full((2 * size, *width), fill, dtype=dtype)
                longer[: len(held)] = held
                setattr(self, name, longer)


def _rules(counts: np.ndarray, anomaly: np.ndarray, gap: np.ndarray) -> np.ndarray:
    """The category 1 to 4 of each area by each of ``AREA_RULES``, 0 where no cell has one.
    ``counts`` is ``(areas, 5)``: cells without a category, then of I to IV."""
    held = counts[:, 1:]
    total = held.sum(axis=1)
    up = held.cumsum(axis=1)
    down = held[:, ::-1].cumsum(axis=1)[:, ::-1]
    median = 1 + np.argmax(up >= ((total + 1) // 2)[:, None], axis=1)
    top = 4 - np.argmax(held[:, ::-1] > 0, axis=1)
    tenth = 4 - np.argmax((down >= 0.1 * total[:, None])[:, ::-1], axis=1)
    with np.errstate(divide="ignore", invalid="ignore"):
        ratio = np.where(gap > 0, anomaly / gap, 1.0)
    ratio = np.clip(np.floor(ratio + 1e-5), 1, 4)
    out = np.stack([median, ratio, top, tenth], axis=1).astype(np.int8)
    out[total == 0] = 0
    return out


def track_run(
    source,
    flags_path: Path,
    start: date,
    options: Options,
    variant: tuple,
    detail: bool,
    places: dict,
    name: str,
    level: int = 1,
) -> dict:
    """One pass of state, areas and tracks over a flag cube. With ``detail``, the temperatures are
    read too, for each event's category, and each event's first cells are kept."""
    rule, connectivity, min_overlap, opening = variant
    flag = np.load(flags_path, mmap_mode="r")
    days = cells.day_list(start, options.through)
    inp = source.inputs(days if detail else days[:1])
    sea_grid = inp.sea
    shape = sea_grid.shape
    sea = np.flatnonzero(sea_grid)
    row_area = patches.cell_area_km2(shape)
    if detail:
        thr = source.thresholds()

    params = replace(method_params.CURRENT, connectivity=connectivity, min_overlap=min_overlap)
    tracker = tracking.Tracker(params)
    held = _Grown(
        cell_days=(np.int64, 0),
        signature=(np.uint64, 0),
        area_before=(np.float64, 0.0),
        best=(np.float64, -np.inf),
        rules=(np.int8, 0, len(AREA_RULES)),
    )
    weights = np.random.default_rng(1).integers(1, 2**62, size=sea_grid.size, dtype=np.uint64)
    place_at = {
        key: np.ravel_multi_index(patches.cell_of(p["lon"], p["lat"], shape), shape)
        for key, p in places.items()
    }
    covered: dict[str, set] = {key: set() for key in places}
    boxes: dict[int, tuple] = {}
    firsts: list[np.ndarray] = []
    merges = splits = lost = 0
    lat = -90 + (np.arange(shape[0]) + 0.5) * 180 / shape[0]
    band_rows = np.abs(lat) < events.BAND_LAT
    band_km2 = row_area[sea // shape[1]][band_rows[sea // shape[1]]].sum()
    areas_by_day: list[int] = []
    band_percent: list[float] = []
    alive_before = np.empty(0, dtype=np.int64)
    grid = np.zeros(sea_grid.size, dtype=bool)

    for i, day in enumerate(days):
        grid[sea] = flag[i] >= level
        mask = grid.reshape(shape)
        if opening:
            mask = opened(mask) & sea_grid
        areas = patches.label(mask, connectivity)
        born_after = len(tracker.tracks)
        numbers = tracker.step(day, areas).ravel()
        held.reach(len(tracker.tracks))
        idx = np.flatnonzero(numbers)
        uniq, inverse = np.unique(numbers[idx], return_inverse=True)
        at = uniq - 1
        weight = row_area[idx // shape[1]]
        size = np.bincount(inverse, weights=weight, minlength=uniq.size)
        count = np.bincount(inverse, minlength=uniq.size)
        shown = day >= options.show_from

        gone = np.setdiff1d(alive_before, uniq, assume_unique=True)
        for no in gone.tolist():
            winner = tracker.tracks[no].merged_into
            if winner is not None and shown:
                merges += 1
                lost += bool(held.area_before[no - 1] > held.area_before[winner - 1])
        if shown:
            areas_by_day.append(uniq.size)
            in_band = band_rows[idx // shape[1]]
            band_percent.append(_percent(weight[in_band].sum(), band_km2))
            splits += sum(
                tracker.tracks[no].split_from is not None
                for no in range(born_after + 1, len(tracker.tracks) + 1)
            )
            held.cell_days[at] += count
            sums = np.zeros(uniq.size, dtype=np.uint64)
            np.add.at(sums, inverse, weights[idx])
            held.signature[at] += sums * np.uint64(2 * day.toordinal() + 1)
            for key, cell in place_at.items():
                if numbers[cell]:
                    covered[key].add(int(numbers[cell]))

        for k in np.flatnonzero(size >= BOX_FLOOR_KM2).tolist():
            no = int(uniq[k])
            if no not in boxes or size[k] > boxes[no][1]:
                members = idx[inverse == k]
                boxes[no] = (day, float(size[k]))
                boxes[no] += patches.centre_and_box(*np.divmod(members, shape[1]), shape)

        if detail:
            order = np.argsort(inverse, kind="stable")
            ends = np.cumsum(count)
            for k in np.flatnonzero(uniq > born_after).tolist():
                firsts.append(idx[order[ends[k] - count[k] : ends[k]]].astype(np.int32))
            sst = inp.sst(day).ravel()[idx]
            mean, p90 = (values.ravel()[idx] for values in thr.day(day))
            total = np.bincount(inverse, weights=weight, minlength=uniq.size)
            anomaly = np.bincount(inverse, weight * (sst - mean), uniq.size) / total
            better = anomaly > held.best[at]
            if better.any():
                gap = np.bincount(inverse, weight * (p90 - mean), uniq.size) / total
                category = hm.category(sst, mean, p90)
                counts = np.bincount(inverse * 5 + category, minlength=5 * uniq.size)
                counts = counts.reshape(uniq.size, 5)
                held.best[at[better]] = anomaly[better]
                held.rules[at[better]] = _rules(counts[better], anomaly[better], gap[better])

        held.area_before[at] = size
        alive_before = uniq
        if (i + 1) % 100 == 0 or i + 1 == len(days):
            say(f"{name} ({rule}): day {i + 1}/{len(days)}, {len(tracker.tracks)} tracks")

    tracks = [tracker.tracks[no] for no in range(1, len(tracker.tracks) + 1)]
    n = len(tracks)
    out = {
        "started": np.array([t.started.toordinal() for t in tracks], dtype=np.int32),
        "last": np.array([t.last.toordinal() for t in tracks], dtype=np.int32),
        "peak": np.array([t.peak_area_km2 for t in tracks], dtype=np.float64),
        "split_off": np.array([t.split_from is not None for t in tracks], dtype=bool),
        "cell_days": held.cell_days[:n].copy(),
        "signature": held.signature[:n].copy(),
        "covered": {key: np.array(sorted(value), dtype=np.int64) for key, value in covered.items()},
        "boxes": boxes,
        "merges": merges,
        "splits": splits,
        "lost_to_smaller": lost,
        "areas_by_day": np.array(areas_by_day, dtype=np.int32),
        "band_percent": np.array(band_percent),
        "ocean_km2": float(row_area[sea // shape[1]].sum()),
        "places_on_land": sum(not sea_grid.ravel()[cell] for cell in place_at.values()),
    }
    if detail:
        out["rules"] = held.rules[:n].copy()
        out["first_offsets"] = np.concatenate([[0], np.cumsum([f.size for f in firsts])])
        out["first_cells"] = np.concatenate(firsts) if firsts else np.empty(0, dtype=np.int32)
    return out


def cell_run(source, flags_path: Path, options: Options) -> dict:
    """Tables E and F: what is read cell by cell, without areas."""
    flag = np.load(flags_path, mmap_mode="r")
    days = cells.day_list(options.first, options.through)
    inp = source.inputs(days)
    thr = source.thresholds()
    shape = inp.sea.shape
    sea = np.flatnonzero(inp.sea)
    row_area = patches.cell_area_km2(shape)
    lat = -90 + (np.arange(shape[0]) + 0.5) * 180 / shape[0]
    area = row_area[sea // shape[1]]
    cell_lat = lat[sea // shape[1]]
    in_band = np.abs(cell_lat) < 60
    band_of = np.digitize(cell_lat, [edge for edge, _, _ in BANDS[1:]])
    gaps = [g for g in options.gaps if g is not None]

    under = np.zeros(len(gaps))
    for doy in range(366):
        mean, p90 = (v.ravel()[sea] for v in thr.day(date(2000, 1, 1) + timedelta(days=doy)))
        for k, gap in enumerate(gaps):
            under[k] += np.count_nonzero(hm.category(p90 + 100, mean, p90, gap) == 0)
    say("cells: the thresholds' gaps counted")

    categorised = severe = 0
    lost = np.zeros(len(gaps), dtype=np.int64)
    lost_severe = np.zeros(len(gaps), dtype=np.int64)
    lost_bands = np.zeros((len(gaps), len(BANDS)), dtype=np.int64)
    shares = {}
    for i, day in enumerate(days):
        if day < options.show_from:
            continue
        row = np.asarray(flag[i])
        shares[day] = (
            100 * area[row & in_band].sum() / area[in_band].sum(),
            100 * area[row].sum() / area.sum(),
        )
        at = np.flatnonzero(row)
        sst = inp.sst(day).ravel()[sea[at]]
        mean, p90 = (v.ravel()[sea[at]] for v in thr.day(day))
        plain = hm.category(sst, mean, p90)
        categorised += np.count_nonzero(plain)
        severe += np.count_nonzero(plain >= 3)
        for k, gap in enumerate(gaps):
            gone = (plain > 0) & (hm.category(sst, mean, p90, gap) == 0)
            lost[k] += np.count_nonzero(gone)
            lost_severe[k] += np.count_nonzero(gone & (plain >= 3))
            lost_bands[k] += np.bincount(band_of[at[gone]], minlength=len(BANDS))
        if (i + 1) % 200 == 0 or i + 1 == len(days):
            say(f"cells: day {i + 1}/{len(days)}")
    return {
        "shares": shares,
        "ocean_cell_days": 366 * sea.size,
        "under": under,
        "categorised": categorised,
        "severe": severe,
        "lost": lost,
        "lost_severe": lost_severe,
        "lost_bands": lost_bands,
    }


def lead_run(source, base: dict, options: Options) -> dict:
    """Table C: for each event, whether the mean over its first day's cells was above the
    threshold, or at or under the normal, on a day of each lead-in."""
    days = cells.day_list(options.first, options.through)
    inp = source.inputs(days)
    thr = source.thresholds()
    shape = inp.sea.shape
    row_area = patches.cell_area_km2(shape)
    started = base["started"] - options.first.toordinal()
    offsets, held = base["first_offsets"], base["first_cells"]
    n = started.size
    # Tracks are numbered in the order of their birth, so ``started`` never falls.
    owner = np.repeat(np.arange(n), np.diff(offsets))
    shown = base["last"] >= options.show_from.toordinal()
    above = np.zeros((len(options.lead_ins), n), dtype=bool)
    under = np.zeros_like(above)
    longest = max(options.lead_ins)
    for i, day in enumerate(days[:-1]):
        low, high = np.searchsorted(started, [i + 1, i + longest + 1])
        if low == high:
            continue
        at = held[offsets[low] : offsets[high]]
        ours = owner[offsets[low] : offsets[high]] - low
        keep = shown[low:high][ours]
        at, ours = at[keep], ours[keep]
        weight = row_area[at // shape[1]]
        sst = inp.sst(day).ravel()[at]
        mean, p90 = (v.ravel()[at] for v in thr.day(day))
        anomaly = np.bincount(ours, weight * (sst - mean), high - low)
        excess = np.bincount(ours, weight * (sst - p90), high - low)
        seen = np.bincount(ours, minlength=high - low) > 0
        for k, lead in enumerate(options.lead_ins):
            inside = seen & (started[low:high] - i <= lead)
            above[k, low:high] |= inside & (excess > 0)
            under[k, low:high] |= inside & (anomaly <= 0)
        if (i + 1) % 200 == 0:
            say(f"lead-in: day {i + 1}/{len(days)}")
    say("lead-in: done")
    return {"above": above, "under": under}


def _percent(part, whole) -> float:
    return float(100 * part / whole) if whole else 0.0


def _events(run: dict, options: Options, floor: float) -> np.ndarray:
    return (run["last"] >= options.show_from.toordinal()) & (run["peak"] >= floor)


def table_a(run: dict, options: Options, held_days: int) -> list[dict]:
    show = options.show_from.toordinal()
    still = options.through.toordinal() - method_params.CURRENT.final_lag_days
    rows = []
    for floor in options.floors:
        keep = _events(run, options, floor)
        length = (run["last"] - run["started"] + 1)[keep]
        numbers = np.flatnonzero(keep) + 1
        rows.append(
            {
                "floor_km2": floor,
                "events": int(keep.sum()),
                "open_now": int((keep & (run["last"] >= still)).sum()),
                "alive_on_show_from": int(
                    (keep & (run["started"] <= show) & (run["last"] >= show)).sum()
                ),
                "cell_days_percent": _percent(run["cell_days"][keep].sum(), held_days),
                "median_days": float(np.median(length)) if length.size else 0,
                "longest_days": int(length.max()) if length.size else 0,
                "places_covered": sum(
                    bool(np.isin(hit, numbers).any()) for hit in run["covered"].values()
                ),
                "places": len(run["covered"]),
                "places_on_land": int(run["places_on_land"]),
            }
        )
    return rows


def _day(ordinal) -> str:
    return date.fromordinal(int(ordinal)).isoformat()


def table_b(rule: str, run: dict, options: Options, held_days: int) -> dict:
    keep = _events(run, options, 0.0)
    ocean = run["ocean_km2"]
    peak = np.where(keep, run["peak"], 0.0)
    length = np.where(keep, run["last"] - run["started"] + 1, 0)
    order = np.argsort(-peak, kind="stable")[: min(10, int(keep.sum()))]
    ten = []
    for k in order.tolist():
        box = run["boxes"].get(k + 1)
        ten.append(
            {
                "start": _day(run["started"][k]),
                "end": _day(run["last"][k]),
                "days": int(length[k]),
                "peak_km2": float(peak[k]),
                "peak_percent": _percent(peak[k], ocean),
                "peak_day": box[0].isoformat() if box else None,
                "centre": list(box[2:4]) if box else None,
                "box": list(box[4:8]) if box else None,
            }
        )
    large = keep & (run["peak"] > 0.01 * ocean)
    return {
        "rule": rule,
        "events": int(keep.sum()),
        "events_at_second_floor": int(_events(run, options, options.second_floor).sum()),
        "merges": run["merges"],
        "splits": run["splits"],
        "lost_to_smaller": run["lost_to_smaller"],
        "largest_km2": float(peak.max(initial=0.0)),
        "largest_percent": _percent(peak.max(initial=0.0), ocean),
        "longest_days": int(length.max(initial=0)),
        "over_1_percent": int(large.sum()),
        "over_5_percent": int((keep & (run["peak"] > 0.05 * ocean)).sum()),
        "cell_days_in_over_1_percent": _percent(run["cell_days"][large].sum(), held_days),
        "cell_days_held_percent": _percent(run["cell_days"][keep].sum(), held_days),
        "ten_largest": ten,
    }


def table_c(base: dict, lead: dict, options: Options) -> list[dict]:
    blocks = []
    before = base["started"] - options.first.toordinal()
    length = base["last"] - base["started"] + 1
    for floor, fresh in ((0.0, False), (options.second_floor, False), (0.0, True)):
        keep = _events(base, options, floor)
        if fresh:
            keep &= ~base["split_off"]
        total = int(keep.sum())
        rows = [
            {
                "lead_in_days": days,
                "events": total,
                "above_threshold_percent": _percent((lead["above"][k] & keep).sum(), total),
                "crosses_normal_percent": _percent((lead["under"][k] & keep).sum(), total),
                "rows": int((np.minimum(before, days) + length)[keep].sum()),
            }
            for k, days in enumerate(options.lead_ins)
        ]
        blocks.append({"floor_km2": floor, "not_split_off": fresh, "rows": rows})
    return blocks


def table_d(base: dict, options: Options) -> list[dict]:
    blocks = []
    for floor in (0.0, options.second_floor):
        rules = base["rules"][_events(base, options, floor)]
        rows = []
        for k, rule in enumerate(AREA_RULES):
            counts = np.bincount(rules[:, k], minlength=5)
            rows.append(
                {
                    "rule": rule,
                    "none": int(counts[0]),
                    "I": int(counts[1]),
                    "II": int(counts[2]),
                    "III": int(counts[3]),
                    "IV": int(counts[4]),
                    "differ_percent": _percent((rules[:, k] != rules[:, 0]).sum(), len(rules)),
                }
            )
        blocks.append({"floor_km2": floor, "rows": rows})
    return blocks


def table_e(run: dict, options: Options) -> list[dict]:
    rows = []
    gaps = [g for g in options.gaps if g is not None]
    for gap in options.gaps:
        row = {
            "gap_degc": gap,
            "ocean_under_percent": 0.0,
            "lost_percent": 0.0,
            "severe_lost_percent": 0.0,
            "lost_by_band_percent": {name: 0.0 for _, _, name in BANDS},
        }
        if gap is not None:
            k = gaps.index(gap)
            row["ocean_under_percent"] = _percent(run["under"][k], run["ocean_cell_days"])
            row["lost_percent"] = _percent(run["lost"][k], run["categorised"])
            row["severe_lost_percent"] = _percent(run["lost_severe"][k], run["severe"])
            row["lost_by_band_percent"] = {
                name: _percent(run["lost_bands"][k][b], run["lost"][k])
                for b, (_, _, name) in enumerate(BANDS)
            }
        rows.append(row)
    return rows


def table_f(run: dict, options: Options) -> dict:
    shares = run["shares"]
    rows = []
    for k, band in enumerate(("60S-60N", "all ocean")):
        years: dict[str, list] = {}
        for day, both in shares.items():
            years.setdefault(str(day.year), []).append(both[k])
        rows.append(
            {
                "band": band,
                "dates": {
                    d.isoformat(): float(shares[d][k]) for d in options.named_dates if d in shares
                },
                "yearly_mean": {year: float(np.mean(v)) for year, v in years.items()},
            }
        )
    worst = max(shares, key=lambda day: abs(shares[day][1] - shares[day][0]))
    return {
        "rows": rows,
        "largest_difference": {
            "day": worst.isoformat(),
            "points": float(shares[worst][1] - shares[worst][0]),
        },
    }


def table_g(runs: dict, options: Options) -> list[dict]:
    """``runs`` by start. An event is the same in two runs when its start and its cells on every
    day from ``show_from`` are."""
    show = options.show_from.toordinal()
    longest = runs[min(runs)]

    def marks(run, keep) -> list:
        return list(zip(run["started"][keep].tolist(), run["signature"][keep].tolist()))

    def differ(run, floor, alive) -> int:
        def chosen(r):
            keep = _events(r, options, floor)
            if alive:
                keep &= (r["started"] <= show) & (r["last"] >= show)
            return marks(r, keep)

        ours, theirs = set(chosen(run)), set(chosen(longest))
        return max(len(ours - theirs), len(theirs - ours))

    rows = []
    for start in options.starts:
        run = runs[start]
        alive = _events(run, options, 0.0) & (run["started"] <= show)
        rows.append(
            {
                "detect_from": start.isoformat(),
                "alive": int(alive.sum()),
                "differ": differ(run, 0.0, True),
                "differ_at_second_floor": differ(run, options.second_floor, True),
                "all_differ": differ(run, 0.0, False),
                "earliest_start": _day(run["started"][alive].min()) if alive.any() else None,
            }
        )
    return rows


def _floor(value) -> str:
    return f"{value:,.0f}"


def markdown(result: dict) -> str:
    args, tables = result["arguments"], result["tables"]
    second = _floor(args["second_floor"])
    out = [
        f"# Heatwave detection, measured against {result['baseline']}\n",
        f"Detection from {args['first']} through {args['through']}; an event counts if it is "
        f"alive on or after {args['show_from']}. Unless a table says otherwise: 8 neighbours, any "
        "shared cell joins two days, no smallest area, no smallest gap.\n",
    ]
    if "A" in tables:
        head = ["smallest peak area, km2", "events", "open now", "alive on the first shown day",
                "% of heatwave cell-days held",
                "median days", "longest days", "places covered"]  # fmt: skip

        def rows_of(rows):
            return [
                [_floor(r["floor_km2"]), f"{r['events']:,}", f"{r['open_now']:,}",
                 f"{r['alive_on_show_from']:,}", _f(r["cell_days_percent"]),
                 _f(r["median_days"], 0), f"{r['longest_days']:,}",
                 f"{r['places_covered']} of {r['places']}"]
                for r in rows
            ]  # fmt: skip

        out.append("## Table A. The smallest event kept\n")
        out.append(
            "Each row drops the events whose largest daily area stays under it; the columns say "
            "how many events are left and how much they hold. "
            f"{tables['A']['rows'][0]['places_on_land']} of our places lie on a land cell and "
            "can never be covered.\n"
        )
        out.append(_table(head, rows_of(tables["A"]["rows"])))
        for rule, rows in tables["A"].get("by_rule", {}).items():
            out.append(f"\nThe same with the join rule `{rule}`:\n")
            out.append(_table(head, rows_of(rows)))
    if "B" in tables:
        out.append("## Table B. What joins two days\n")
        out.append(
            "Each row is a rule for which cells make one area and when an area continues "
            "yesterday's event (f is the smallest shared fraction of the smaller area; opening "
            "cuts bridges under 3 cells wide). The columns count events and what happens to them; "
            "shares are of the ocean's area.\n"
        )
        head = ["rule", "events", f"events of {second} km2 or more", "merges", "splits",
                "lost their id to a smaller one", "largest, km2", "largest, % of ocean",
                "longest, days", "events over 1% of ocean", "events over 5%",
                "% of cell-days in events over 1%", "% of cell-days held"]  # fmt: skip
        out.append(
            _table(
                head,
                [
                    [r["rule"], f"{r['events']:,}", f"{r['events_at_second_floor']:,}",
                     f"{r['merges']:,}", f"{r['splits']:,}", f"{r['lost_to_smaller']:,}",
                     _floor(r["largest_km2"]), _f(r["largest_percent"], 2),
                     f"{r['longest_days']:,}", f"{r['over_1_percent']:,}",
                     f"{r['over_5_percent']:,}", _f(r["cell_days_in_over_1_percent"]),
                     _f(r["cell_days_held_percent"])]
                    for r in tables["B"]["rows"]
                ],
            )
        )  # fmt: skip
        for r in tables["B"]["rows"]:
            out.append(f"\n### The ten largest events, rule `{r['rule']}`\n")
            out.append(
                "Each row is one event: its life, its largest daily area, and where it lay on "
                "that day (centre lon, lat; box west, south, east, north).\n"
            )
            out.append(
                _table(
                    ["start", "end", "days", "peak, million km2", "% of ocean", "peak day",
                     "centre", "box"],  # fmt: skip
                    [
                        [e["start"], e["end"], e["days"], _f(e["peak_km2"] / 1e6, 2),
                         _f(e["peak_percent"], 2), e["peak_day"] or "-",
                         ", ".join(_f(v) for v in e["centre"] or []) or "-",
                         ", ".join(_f(v) for v in e["box"] or []) or "-"]
                        for e in r["ten_largest"]
                    ],
                )
            )  # fmt: skip
    if "C" in tables:
        out.append("## Table C. Days shown before an event\n")
        out.append(
            "Each row is a lead-in length; the columns give the share of events whose mean over "
            "the first day's cells was already above the threshold on a lead-in day, the share "
            "whose lead-in holds a day at or under the normal (so the rise is seen), and the "
            "day rows stored.\n"
        )
        for block in tables["C"]["blocks"]:
            title = f"Events with a peak of {_floor(block['floor_km2'])} km2 or more"
            if block["not_split_off"]:
                title = "Events that did not split off another event"
            out.append(f"\n{title}:\n")
            out.append(
                _table(
                    ["lead-in, days", "events", "% already above the threshold",
                     "% where the rise is seen", "rows stored"],  # fmt: skip
                    [
                        [r["lead_in_days"], f"{r['events']:,}", _f(r["above_threshold_percent"]),
                         _f(r["crosses_normal_percent"]), f"{r['rows']:,}"]
                        for r in block["rows"]
                    ],
                )
            )  # fmt: skip
    if "D" in tables:
        out.append("## Table D. One category for an area\n")
        out.append(
            "Each row is a way to give an area one category, on the day its mean anomaly is "
            "largest; the columns count events in categories I to IV, those with no cell above "
            "the threshold that day, and the share that differ from the median rule.\n"
        )
        for block in tables["D"]["blocks"]:
            out.append(f"\nEvents with a peak of {_floor(block['floor_km2'])} km2 or more:\n")
            out.append(
                _table(
                    ["rule", "I", "II", "III", "IV", "none", "% differing from median"],
                    [
                        [r["rule"], f"{r['I']:,}", f"{r['II']:,}", f"{r['III']:,}",
                         f"{r['IV']:,}", f"{r['none']:,}", _f(r["differ_percent"])]
                        for r in block["rows"]
                    ],
                )
            )  # fmt: skip
    if "E" in tables:
        out.append("## Table E. The smallest gap between normal and threshold\n")
        out.append(
            "Each row gives no category to a cell whose threshold is closer to its normal than "
            "the gap; the columns say what that removes, and in which latitude bands the removed "
            "heatwave cell-days lie.\n"
        )
        out.append(
            _table(
                ["gap, degC", "% of ocean cell-days of the year under it",
                 "% of heatwave cell-days losing their category", "% of III and IV removed",
                 *[f"% of removed in {name}" for _, _, name in BANDS]],  # fmt: skip
                [
                    ["none" if r["gap_degc"] is None else r["gap_degc"],
                     _f(r["ocean_under_percent"], 2), _f(r["lost_percent"], 2),
                     _f(r["severe_lost_percent"], 2),
                     *[_f(v) for v in r["lost_by_band_percent"].values()]]
                    for r in tables["E"]["rows"]
                ],
            )
        )  # fmt: skip
    if "F" in tables:
        rows = tables["F"]["rows"]
        worst = tables["F"]["largest_difference"]
        out.append("## Table F. The band of the ocean share\n")
        out.append(
            "Each row is the part of the ocean counted; the columns are the percent of its area "
            "in a heatwave on five days and as a yearly mean.\n"
        )
        head = ["band", *rows[0]["dates"], *[f"mean {y}" for y in rows[0]["yearly_mean"]]]
        out.append(
            _table(
                head,
                [
                    [r["band"], *[_f(v) for v in r["dates"].values()],
                     *[_f(v) for v in r["yearly_mean"].values()]]
                    for r in rows
                ],
            )
        )  # fmt: skip
        out.append(
            f"\nLargest difference on one day (all ocean less 60S-60N): "
            f"{worst['points']:+.2f} points on {worst['day']}.\n"
        )
    if "G" in tables:
        out.append("## Table G. How far back detection starts\n")
        out.append(
            "Each row starts detection on another day; the columns count the events alive on the "
            "first shown day, how many of them differ (start, or cells from the first shown day "
            "on) from the run that starts earliest, and the earliest start among them.\n"
        )
        out.append(
            _table(
                ["detect from", "events alive", "differ", f"differ, {second} km2 or more",
                 "of all shown events, differ", "earliest start"],  # fmt: skip
                [
                    [r["detect_from"], f"{r['alive']:,}", f"{r['differ']:,}",
                     f"{r['differ_at_second_floor']:,}", f"{r['all_differ']:,}",
                     r["earliest_start"] or "-"]
                    for r in tables["G"]["rows"]
                ],
            )
        )  # fmt: skip
    out += events.markdown(tables, args)
    return "\n".join(out)


def _plain(value) -> Any:
    return json.loads(json.dumps(value, default=str))


def measure(
    source,
    out: Path,
    letters: str,
    options: Options,
    places: dict,
    *,
    baseline: str = "test",
    published: list | None = None,
    beside: Path | None = None,
) -> dict:
    """Compute what ``letters`` ask for and write ``table.json`` and ``table.md`` in ``out``.

    ``published`` is the figures of table J; ``beside`` the folder of a finished run against
    another baseline, whose shares table J sets next to these."""
    if "J" in letters and published is None:
        raise ValueError("table J needs the published figures")
    out.mkdir(parents=True, exist_ok=True)
    arguments = _plain({k: v for k, v in asdict(options).items() if k != "workers"})
    record = {"baseline": baseline, "arguments": arguments, "places": places}
    note = out / "run.json"
    if note.is_file() and json.loads(note.read_text()) != _plain(record):
        raise ValueError(f"{out.name} is the folder of a run with other arguments")
    note.write_text(json.dumps(record, indent=1))

    rules = VARIANTS if "B" in letters else VARIANTS[:1] if set(letters) & set("ACDG") else ()
    wanted: dict[str, tuple] = {}
    for variant in rules:
        unit = "base" if variant == BASE else f"rule-{VARIANTS.index(variant)}"
        wanted[unit] = (options.first, variant, variant == BASE)
    if "G" in letters:
        for start in options.starts:
            if start != options.first:
                wanted[f"from-{start:%Y%m%d}"] = (start, BASE, False)
    missing = {name: what for name, what in wanted.items() if not _held(out, name)}
    by_cell = bool(set(letters) & set("EF")) and not _held(out, "cells")

    by_level = [
        (f"h-{k}", what)
        for k, what in enumerate(events.LEVELS)
        if "H" in letters and not _held(out, f"h-{k}")
    ]
    by_series = bool(set(letters) & set(EVENT_LETTERS)) and not _held(out, "series")

    starts = {start for start, _, _ in missing.values()}
    if by_cell or by_level or by_series:
        starts.add(options.first)
    if set(letters) & set("AB") and not _held(out, "held-days"):
        starts.add(options.first)
    for start in sorted(starts, reverse=True):
        _make_flags(source, out, start, options.through)
    cube = events.categories_path(out, options.first)
    if by_level or by_series:
        flags_path = _flags_path(out, options.first)
        events.make_categories(source, flags_path, cube, options.first, options.through, say)

    jobs = {
        name: (track_run, source, _flags_path(out, start), start, options, variant, detail,
               places, name)
        for name, (start, variant, detail) in missing.items()
    }  # fmt: skip
    for name, (rule, level, opening) in by_level:
        variant = (rule, 8, 0.0, opening)
        jobs[name] = (track_run, source, cube, options.first, options, variant, False, {}, name,
                      level)  # fmt: skip
    if by_cell:
        jobs["cells"] = (cell_run, source, _flags_path(out, options.first), options)
    if by_series:
        jobs["series"] = (events.series_run, source, cube, options, places)
    if options.workers > 1 and len(jobs) > 1:
        context = multiprocessing.get_context("spawn")
        with ProcessPoolExecutor(max_workers=options.workers, mp_context=context) as pool:
            waiting = {pool.submit(*job): name for name, job in jobs.items()}
            for done in as_completed(waiting):
                _save(out / "units" / f"{waiting[done]}.pkl", done.result())
                say(f"{waiting[done]}: held")
    else:
        for name, (work, *given) in jobs.items():
            _save(out / "units" / f"{name}.pkl", work(*given))

    if "C" in letters and not _held(out, "lead"):
        _save(out / "units" / "lead.pkl", lead_run(source, _load(out, "base"), options))

    tables = _tables(source, out, letters, options)
    tables |= _event_tables(out, letters, options, baseline, published, beside)
    result = {"baseline": baseline, "arguments": arguments, "tables": _plain(tables)}
    (out / "table.json").write_text(json.dumps(result, indent=1))
    (out / "table.md").write_text(markdown(result))
    for path in [*out.glob("flags-*.npy"), *out.glob("cats-*.npy")]:
        path.unlink()
    say(f"written: {out / 'table.md'}")
    return result


def _tables(source, out: Path, letters: str, options: Options) -> dict:
    tables: dict[str, Any] = {}
    base = _load(out, "base") if set(letters) & set("ABCDG") and _held(out, "base") else None
    held_days = _held_days(source, out, options) if set(letters) & set("AB") else 0
    if "A" in letters:
        tables["A"] = {"rows": table_a(base, options, held_days)}
        others = {
            VARIANTS[k][0]: table_a(_load(out, f"rule-{k}"), options, held_days)
            for k in range(1, len(VARIANTS))
            if _held(out, f"rule-{k}")
        }
        if others:
            tables["A"]["by_rule"] = others
    if "B" in letters:
        tables["B"] = {
            "rows": [
                table_b(
                    variant[0],
                    base if variant == BASE else _load(out, f"rule-{k}"),
                    options,
                    held_days,
                )
                for k, variant in enumerate(VARIANTS)
            ]
        }
    if "C" in letters:
        tables["C"] = {"blocks": table_c(base, _load(out, "lead"), options)}
    if "D" in letters:
        tables["D"] = {"blocks": table_d(base, options)}
    if "E" in letters:
        tables["E"] = {"rows": table_e(_load(out, "cells"), options)}
    if "F" in letters:
        tables["F"] = table_f(_load(out, "cells"), options)
    if "G" in letters:
        runs = {
            start: base if start == options.first else _load(out, f"from-{start:%Y%m%d}")
            for start in options.starts
        }
        tables["G"] = {"rows": table_g(runs, options)}
    return tables


def _event_tables(
    out: Path,
    letters: str,
    options: Options,
    baseline: str,
    published: list | None,
    beside: Path | None,
) -> dict:
    if not set(letters) & set(EVENT_LETTERS):
        return {}
    series = _load(out, "series")
    tables: dict[str, Any] = {}
    if "H" in letters:
        rows = []
        for k, (rule, _, _) in enumerate(events.LEVELS):
            run = _load(out, f"h-{k}")
            row = table_b(rule, run, options, series["held_days"])
            rows.append(events.h_row(row, run, series, options))
        tables["H"] = {"rows": rows}
    if "I" in letters:
        tables["I"] = events.table_i(series, options)
    if "J" in letters:
        runs = {baseline: series}
        if beside is not None:
            record = json.loads((beside / "run.json").read_text())
            runs[record["baseline"]] = _load(beside, "series")
        tables["J"] = events.table_j(published, runs, options)
    return tables


def _held_days(source, out: Path, options: Options) -> int:
    """All heatwave cell-days from ``show_from``, those an opening removes among them."""
    if not _held(out, "held-days"):
        flag = np.load(_flags_path(out, options.first), mmap_mode="r")
        first = (options.show_from - options.first).days
        total = sum(int(np.count_nonzero(flag[i])) for i in range(first, len(flag)))
        _save(out / "units" / "held-days.pkl", total)
    return _load(out, "held-days")


def places_of(folder: Path) -> dict:
    """The position of each place of the content that has one."""
    found = {}
    for path in sorted(folder.glob("*.json")):
        document = json.loads(path.read_bytes())
        if "position" in document:
            found[document["id"]] = {k: document["position"][k] for k in ("lon", "lat")}
    return found


def _letters(text: str) -> str:
    asked = set(text.upper()) - {",", " "}
    if not asked or asked - set(LETTERS + EVENT_LETTERS):
        raise argparse.ArgumentTypeError(f"tables are letters of {LETTERS + EVENT_LETTERS}")
    return "".join(sorted(asked))


def parse(argv) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper heatwave-measure")
    p.add_argument("--baseline", required=True, choices=tuple(climatology.BASELINES))
    p.add_argument("--from", dest="first", type=date.fromisoformat, default=Options.first)
    p.add_argument("--through", type=date.fromisoformat, default=Options.through)
    p.add_argument("--tables", type=_letters, default=LETTERS, help="for example A,B,G")
    p.add_argument("--workers", type=int, default=Options.workers)
    p.add_argument("--stamp", help="the folder of an earlier run, to go on with it")
    p.add_argument("--published", type=Path, help="the published figures of table J, a JSON list")
    p.add_argument("--beside", help="the stamp of a run against another baseline, for table J")
    p.add_argument(
        "--places",
        type=Path,
        default=Path(__file__).resolve().parents[2] / "content" / "place",
    )
    ns = p.parse_args(list(argv))
    ns.command = "heatwave-measure"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    root = oisst.data_dir()
    stamp = args.stamp or f"{datetime.now(timezone.utc):%Y%m%dT%H%M%SZ}-{args.baseline}"
    named = tuple(d for d in Options.named_dates if d <= args.through)
    starts = (args.first, *(d for d in Options.starts if d < args.first))
    options = Options(
        first=args.first,
        through=args.through,
        named_dates=named,
        starts=starts,
        workers=args.workers,
    )
    say(f"heatwave-measure {args.baseline} tables {args.tables}: folder measure/{stamp}")
    try:
        measure(
            DiskSource(root, args.baseline),
            root / "measure" / stamp,
            args.tables,
            options,
            places_of(args.places),
            baseline=args.baseline,
            published=json.loads(args.published.read_text()) if args.published else None,
            beside=root / "measure" / args.beside if args.beside else None,
        )
    except (RuntimeError, ValueError) as exc:
        log.error("%s", exc)
        return 1
    return 0
