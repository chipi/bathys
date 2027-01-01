"""Heatwave detection cell by cell, from the raw daily files and one baseline's threshold set. No
database; nothing is written.

A grid has the daily files' rows from 89.875 S and columns from 0.125 E. A flag row has the sea
cells of such a grid in row-major order.
"""

from __future__ import annotations

import hashlib
import io
import json
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path
from typing import Sequence

import numpy as np

from . import climatology as clim, heatwave_method as hm

#: What ``state_grid`` holds besides the categories 1 to 4.
STATE_NONE, STATE_GAP_DAY, STATE_NO_CATEGORY = 0, 5, 6


def day_list(first: date, last: date) -> list[date]:
    """Every day from ``first`` to ``last``, both among them."""
    return [first + timedelta(days=k) for k in range((last - first).days + 1)]


@dataclass(frozen=True)
class Inputs:
    """Verified days: ``sea`` is the bool grid they share, ``lines`` the manifest line of each."""

    root: Path
    days: list[date]
    sea: np.ndarray
    lines: dict[date, dict]

    def sst(self, day: date) -> np.ndarray:
        """The day's temperature in degrees C as a float32 grid, NaN on land."""
        packed = clim.read_sst(clim._raw_path(self.root, day, self.lines[day]), day)
        out = packed.astype(np.float32) / np.float32(100)
        out[packed == -999] = np.nan
        return out


def inputs(root: Path, days: Sequence[date]) -> Inputs:
    """``climatology.verify_inputs`` of ``days``: ``InputError`` names each day that is missing or
    not as its manifest records it."""
    days = list(days)
    lines = dict(zip(days, clim.verify_inputs(root, days), strict=True))
    first = clim.read_sst(clim._raw_path(root, days[0], lines[days[0]]), days[0])
    return Inputs(root=root, days=days, sea=first != -999, lines=lines)


@dataclass(frozen=True)
class Thresholds:
    """One threshold set. ``files`` is each file's SHA-256 as the set's manifest records it;
    ``evidence_name`` that manifest's path under the data directory."""

    folder: Path
    files: dict[str, str]
    evidence_name: str

    def day(self, day: date) -> tuple[np.ndarray, np.ndarray]:
        """``(mean, p90)`` of the day's day of year, float32 grids, NaN on land."""
        name = f"clim/{hm.day_of_year(day):03d}.npz"
        content = (self.folder / name).read_bytes()
        if hashlib.sha256(content).hexdigest() != self.files[name]:
            raise RuntimeError(f"threshold file {name} of {self.folder.name} is not its checksum")
        with np.load(io.BytesIO(content)) as arrays:
            return arrays["mean"], arrays["p90"]


def thresholds(root: Path, baseline: str) -> Thresholds:
    """The set that the baseline's ``manifest.json`` names."""
    folder = clim.method_dir(root, baseline)
    name = json.loads((folder / "manifest.json").read_bytes())["set"]
    made = folder / "sets" / name
    manifest = made / "manifest.json"
    return Thresholds(
        folder=made,
        files=json.loads(manifest.read_bytes())["files"],
        evidence_name=manifest.relative_to(root).as_posix(),
    )


def flags(inp: Inputs, thr: Thresholds, *, block: int = 32768) -> np.ndarray:
    """Which sea cells are in a heatwave on each day, bool ``(days, sea cells)``.

    A spell is judged on the days given and no others, so they start early enough to hold the true
    start of every event wanted. ``block`` is the cells whose spells are computed at once: it
    bounds the memory and changes no value."""
    if not inp.days or inp.days != day_list(inp.days[0], inp.days[-1]):
        raise ValueError("the days of a heatwave search must be consecutive")
    sea = np.flatnonzero(inp.sea)
    out = np.empty((len(inp.days), sea.size), dtype=bool)
    for i, day in enumerate(inp.days):
        _, p90 = thr.day(day)
        if not np.array_equal(np.isfinite(p90), inp.sea):
            raise clim.InputError({"ocean mask differs from the thresholds'": [day]})
        out[i] = hm.exceeds(inp.sst(day).ravel()[sea], p90.ravel()[sea])
    for start in range(0, sea.size, block):
        cells = slice(start, start + block)
        out[:, cells] = hm.spells(out[:, cells])
    return out


class PackedFlags:
    """The flags of ``flags``, eight cells to a byte: a day's row is unpacked when it is read. A
    search of ten years over the whole sea is a few hundred megabytes so, not several gigabytes."""

    def __init__(self, packed: np.ndarray, cells: int) -> None:
        self.packed = packed
        self.cells = cells

    def __len__(self) -> int:
        return self.packed.shape[0]

    def __getitem__(self, i: int) -> np.ndarray:
        return np.unpackbits(self.packed[i], count=self.cells).view(bool)


def packed_flags(inp: Inputs, thr: Thresholds, *, block: int = 4096) -> PackedFlags:
    """``flags``, the same values, kept packed while the spells are found block by block.
    ``block`` is a multiple of eight, so that a block starts on a byte."""
    if block <= 0 or block % 8:
        raise ValueError(f"the block is a positive multiple of eight cells, not {block}")
    if not inp.days or inp.days != day_list(inp.days[0], inp.days[-1]):
        raise ValueError("the days of a heatwave search must be consecutive")
    sea = np.flatnonzero(inp.sea)
    out = np.empty((len(inp.days), (sea.size + 7) // 8), dtype=np.uint8)
    for i, day in enumerate(inp.days):
        _, p90 = thr.day(day)
        if not np.array_equal(np.isfinite(p90), inp.sea):
            raise clim.InputError({"ocean mask differs from the thresholds'": [day]})
        out[i] = np.packbits(hm.exceeds(inp.sst(day).ravel()[sea], p90.ravel()[sea]))
    for start in range(0, sea.size, block):
        stop = min(start + block, sea.size)
        columns = slice(start // 8, (stop + 7) // 8)
        exceed = np.unpackbits(out[:, columns], axis=1, count=stop - start).view(bool)
        out[:, columns] = np.packbits(hm.spells(exceed), axis=1)
    return PackedFlags(out, sea.size)


def state_grid(
    flag_row: np.ndarray,
    sst: np.ndarray,
    mean: np.ndarray,
    p90: np.ndarray,
    sea: np.ndarray,
    min_gap: float | None,
) -> np.ndarray:
    """One day as a uint8 grid: a heatwave cell's category 1 to 4, ``STATE_GAP_DAY`` where it is
    not above its threshold, ``STATE_NO_CATEGORY`` where it is and ``min_gap`` gives it none;
    ``STATE_NONE`` everywhere else."""
    held = sst[sea], mean[sea], p90[sea]
    state = hm.category(*held, min_gap=min_gap)
    state[state == 0] = STATE_NO_CATEGORY
    state[~hm.exceeds(held[0], held[2])] = STATE_GAP_DAY
    state[~flag_row] = STATE_NONE
    out = np.zeros(sea.shape, dtype=np.uint8)
    out[sea] = state
    return out
