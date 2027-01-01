"""Heatwave detection and what it publishes: the command ``heatwave-detect`` (RFC-014).

Under ``$OCEAN_DATA_DIR/detection/{method_version}/{baseline}/``:

- ``runs/{digest}/days/{day}.npz``: ``state`` uint8 (0 none, 1 to 4 the category, 5 a gap day,
  6 above the threshold with no category), ``track`` int32 (the strong area's number, 0 none) and
  ``inputs``, the key of the raw files that can change the day.
- ``runs/{digest}/tracks.json`` (each event's track number) and ``manifest.json``.
- ``runs/{digest}/resume.npz``: the running state some weeks before the newest day (``resume``).
- ``events/{event_id}.{digest}.json``: an event's own evidence.
- ``current.json``: the run that is published.

``../shared.npz`` keeps the cells that the two baselines' day files share.

A run computes from the stored state on, and everything again from ``detect_from`` when there is
none that fits, or with ``--full`` or ``--rebuild``; both publish the same. Its files are written
aside, renamed into
place and named by ``current.json`` before the database changes in one transaction, so a run
stopped anywhere is completed by the next: the events it had named are read from its own files.
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import logging
import shutil
import zipfile
from collections import deque
from dataclasses import asdict, dataclass
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Sequence

import numpy as np

from . import (
    cells,
    climatology as clim,
    heatwave_method as hm,
    measure,
    method_params,
    obs,
    oisst,
    patches,
    publish,
    resume,
    runs,
)

JOB = "heatwave.detect"
KIND = "marine_heatwave"
PLACE_REACH_KM = 30.0
#: The days on each side of a day whose values can change its flag.
REACH_DAYS = resume.WINDOW_DAYS
#: Cells whose spells are computed at once: a memory bound. With the flags packed, the spells of a
#: block are most of what a full run holds: at 4096 cells, some hundreds of megabytes for ten years.
BLOCK = 4096
_GLOBE = "-180,-90,180,90"


class Refused(RuntimeError):
    """What a run will not do as asked."""


@dataclass
class Place:
    place_id: str
    cell: int
    offset_km: float
    at: int  # among the sea cells


def _sha(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()


def _json(document) -> bytes:
    return (json.dumps(document, sort_keys=True, indent=1, default=str) + "\n").encode()


def _write(path: Path, content: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_name(f".{path.name}.tmp")
    partial.write_bytes(content)
    partial.replace(path)


def nearest_sea(sea: np.ndarray, lon: float, lat: float, reach_km: float):
    """``(flat cell, km to its centre)`` of the point's own cell when it is sea, at 0 km, else of
    the sea cell whose centre is nearest within ``reach_km``; None with none."""
    height, width = sea.shape
    row, col = patches.cell_of(lon, lat, sea.shape)
    if sea[row, col]:
        return row * width + col, 0.0
    lats = np.radians(-90 + (np.arange(height) + 0.5) * 180 / height)
    lons = np.radians((np.arange(width) + 0.5) * 360 / width)
    phi, lam = np.radians(lat), np.radians(lon)
    half = (
        np.sin((lats - phi) / 2)[:, None] ** 2
        + np.cos(phi) * np.cos(lats)[:, None] * np.sin((lons - lam) / 2)[None, :] ** 2
    )
    km = 2 * patches.EARTH_RADIUS_KM * np.arcsin(np.sqrt(half))
    km = np.where(sea, km, np.inf)
    cell = int(np.argmin(km))
    if km.flat[cell] > reach_km:
        return None
    return cell, float(km.flat[cell])


def read_places() -> dict[str, tuple[float, float]]:
    """``id -> (lon, lat)`` of each imported place that has a position."""
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import select

    from .tables import ocean_curated_record as record

    stmt = select(record.c.id, record.c.lon, record.c.lat).where(
        record.c.kind == "place", record.c.lon.is_not(None), record.c.lat.is_not(None)
    )
    with rw_engine().connect() as conn:
        return {row.id: (row.lon, row.lat) for row in conn.execute(stmt.order_by(record.c.id))}


#: Days of year a run keeps at hand. A run walks its days in order, so a day of year comes back a
#: year later: keeping all 366 held some 2 GB of thresholds and saved one read of a file a year.
KEEP_DAYS = 4


def _kept(held: dict, key, make):
    """``held[key]``, made by ``make()`` when it is not there; the oldest of more than
    ``KEEP_DAYS`` is let go."""
    if key not in held:
        held[key] = make()
        while len(held) > KEEP_DAYS:
            del held[next(iter(held))]
    return held[key]


class _Thresholds:
    """The mean and threshold of the last few days of year on the sea cells, read from disk."""

    def __init__(self, thr: cells.Thresholds, sea: np.ndarray) -> None:
        self._thr = thr
        self._sea = sea
        self._held: dict[int, tuple[np.ndarray, np.ndarray]] = {}

    def day(self, day: date) -> tuple[np.ndarray, np.ndarray]:
        def read() -> tuple[np.ndarray, np.ndarray]:
            mean, p90 = self._thr.day(day)
            return mean.ravel()[self._sea], p90.ravel()[self._sea]

        return _kept(self._held, hm.day_of_year(day), read)


def _error(inp: cells.Inputs, day: date) -> np.ndarray:
    """The file's error estimate in degrees C, NaN where it holds none."""
    import netCDF4

    with netCDF4.Dataset(str(clim._raw_path(inp.root, day, inp.lines[day]))) as ds:
        variable = ds.variables["err"]
        variable.set_auto_maskandscale(False)
        packed = np.asarray(variable[0, 0])
    out = packed.astype(np.float32) / np.float32(100)
    out[packed == -999] = np.nan
    return out


def _means(of: np.ndarray, weight: np.ndarray, values: np.ndarray, count: int) -> np.ndarray:
    """Each area's weighted mean over the cells that have a value, NaN with none."""
    held = np.isfinite(values)
    total = np.bincount(of[held], weight[held], count)
    with np.errstate(invalid="ignore", divide="ignore"):
        return np.bincount(of[held], weight[held] * values[held], count) / total


def _optional(value) -> float | None:
    return float(value) if np.isfinite(value) else None


def newest_listed(root: Path, first: date) -> date:
    """The newest day, from ``first`` on, that a manifest lists."""
    day = datetime.now(timezone.utc).date()
    while day >= first:
        if any(oisst.manifest_lines(root, day, state) for state in ("final", "preliminary")):
            return day
        day -= timedelta(days=1)
    raise Refused(f"no raw file from {first} on is listed")


def _record(params: method_params.Params) -> dict:
    return json.loads(_json(asdict(params)))


class _Published:
    """The run that ``current.json`` names, or nothing."""

    def __init__(self, folder: Path) -> None:
        self.folder: Path | None = None
        self.manifest: dict = {"days": {}, "inputs": [], "through": None}
        self.tracks: dict[int, str] = {}
        current = folder / "current.json"
        if not current.is_file():
            return
        self.folder = folder / "runs" / json.loads(current.read_bytes())["run"]
        self.manifest = json.loads((self.folder / "manifest.json").read_bytes())
        held = json.loads((self.folder / "tracks.json").read_bytes())
        self.tracks = {int(no): event_id for no, event_id in held.items()}

    @staticmethod
    def grid_in(folder: Path, day: str, name: str) -> np.ndarray:
        with np.load(folder / "days" / f"{day}.npz") as arrays:
            return arrays[name]

    def grid(self, day: str, name: str) -> np.ndarray:
        return self.grid_in(self.folder, day, name)

    def event_grid(self, day: str, codes: dict[str, int]) -> np.ndarray:
        """Each cell's event as its number in ``codes``, 0 elsewhere."""
        track = self.grid(day, "track").ravel()
        lookup = np.zeros(int(max(track.max(), max(self.tracks, default=0))) + 1, np.int64)
        for no, event_id in self.tracks.items():
            lookup[no] = codes.setdefault(event_id, len(codes) + 1)
        return lookup[track]


def _shared(pairs: dict, ours: np.ndarray, theirs: np.ndarray) -> None:
    """Add to ``pairs`` the cells that each ``(ours, theirs)`` of two grids share."""
    both = (ours > 0) & (theirs > 0)
    stride = 1 << 32
    keys, counts = np.unique(ours[both] * stride + theirs[both], return_counts=True)
    for key, count in zip(keys.tolist(), counts.tolist()):
        pair = divmod(key, stride)
        pairs[pair] = pairs.get(pair, 0) + count


def _new_ids(baseline: str, taken: set[str], wanted: list[tuple[date, int]]) -> dict[int, str]:
    out = {}
    for started, no in wanted:
        stem = f"mhw-{baseline[:4]}-{started:%Y%m%d}"
        n = 1
        while f"{stem}-{n:02d}" in taken:
            n += 1
        out[no] = f"{stem}-{n:02d}"
        taken.add(out[no])
    return out


def _shared_days(
    root: Path, params: method_params.Params, first: _Published, second: _Published, fresh: bool
) -> np.ndarray:
    """``(first's track, second's track, cells)`` rows of every day both runs hold. A day's rows
    are kept under the checksums of its two files and read again only when neither changed."""
    path = root / "detection" / params.method_version / "shared.npz"
    held: dict[str, np.ndarray] = {}
    if not fresh and path.is_file():
        with np.load(path) as arrays:
            held = dict(zip(arrays["keys"].tolist(), np.split(arrays["rows"], arrays["ends"][:-1])))
    out: dict[str, np.ndarray] = {}
    for day in sorted(set(first.manifest["days"]) & set(second.manifest["days"])):
        key = " ".join(run.manifest["days"][day]["sha256"] for run in (first, second))
        if key not in held:
            pairs: dict = {}
            _shared(
                pairs,
                first.grid(day, "track").astype(np.int64),
                second.grid(day, "track").astype(np.int64),
            )
            held[key] = np.array(
                [(a, b, count) for (a, b), count in pairs.items()], dtype=np.int64
            ).reshape(-1, 3)
        out[key] = held[key]
    rows = np.concatenate([np.empty((0, 3), np.int64), *out.values()])
    content = io.BytesIO()
    np.savez_compressed(
        content,
        keys=np.array(list(out), dtype=str),
        ends=np.cumsum([len(r) for r in out.values()]),
        rows=rows,
    )
    _write(path, content.getvalue())
    return rows


def _counterparts(
    root: Path, params: method_params.Params, baseline: str, mine: _Published, fresh: bool
) -> dict:
    """``event_id -> counterpart_id`` for both baselines' published events: the other's that
    shares the most cell-days, of equal ones the smallest id. Empty until both are published."""
    other_name = next(name for name in clim.BASELINES if name != baseline)
    other = _Published(root / "detection" / params.method_version / other_name)
    if other.folder is None:
        return {}
    first, second = (mine, other) if baseline < other_name else (other, mine)
    rows = _shared_days(root, params, first, second, fresh)
    pairs: dict = {}
    for a, b, count in rows.tolist():
        ids = first.tracks.get(a), second.tracks.get(b)
        if None not in ids:
            pairs[ids] = pairs.get(ids, 0) + count
    out = dict.fromkeys([*mine.tracks.values(), *other.tracks.values()])
    best: dict[str, tuple] = {}
    for (a, b), count in pairs.items():
        for event_id, found in ((a, b), (b, a)):
            rank = (-count, found)
            if event_id not in best or rank < best[event_id]:
                best[event_id] = rank
                out[event_id] = found
    return out


def _guard(
    previous: _Published, inputs: list[dict], states: dict[str, dict], params: method_params.Params
) -> None:
    """A day that no new or changed input can reach keeps its state."""
    before = {line["day"]: line["sha256"] for line in previous.manifest["inputs"]}
    changed = [line["day"] for line in inputs if before.get(line["day"]) != line["sha256"]]
    reach = None
    if changed:
        reach = (date.fromisoformat(min(changed)) - timedelta(days=REACH_DAYS)).isoformat()
    moved = [
        day
        for day, held in previous.manifest["days"].items()
        if (reach is None or day < reach)
        and day in states
        and states[day]["state_sha"] != held["state_sha"]
    ]
    if moved:
        raise Refused(
            f"{len(moved)} published day(s) would change though none of their inputs did, the "
            f"first {min(moved)}; --rebuild publishes them"
        )


def _inputs(lines: dict[date, dict], days: Sequence[date]) -> list[dict]:
    return [{key: lines[d][key] for key in ("day", "file", "sha256", "state")} for d in days]


def _stored(
    previous: _Published,
    params: method_params.Params,
    key: dict,
    days: list[date],
    lines: dict[date, dict],
    keep: int,
) -> tuple[resume.Scan, int] | str:
    """The stored state and the index of its day, or why it cannot be used: a full run."""
    if previous.folder is None:
        return "nothing is published"
    path = previous.folder / resume.FILE
    if not path.is_file():
        return "no stored state"
    try:
        content = path.read_bytes()
        _, meta = resume.load(content, params)
        for name, why in (
            ("code", "the code changed"),
            ("method_version", "the method version changed"),
            ("params", "a parameter changed"),
            ("threshold_set", "the thresholds changed"),
            ("places", "the places changed"),
        ):
            if meta[name] != key[name]:
                return why
        day = date.fromisoformat(meta["day"])
        at = (day - days[0]).days
        if at > keep or at + resume.WINDOW_DAYS >= len(days):
            return f"the stored state of {day} is too new for a run through {days[-1]}"
        if len(lines) != len(days):
            return "a day is not listed in the manifest"
        before = previous.manifest["inputs"]
        now = _inputs(lines, days[: len(before)])
        changed = next((i for i, (a, b) in enumerate(zip(before, now)) if a != b), len(now))
        if changed <= at + resume.WINDOW_DAYS:
            return f"the input of {days[changed]} changed, too close to the stored state of {day}"
        with np.load(previous.folder / "days" / f"{day}.npz") as arrays:
            grid = arrays["track"]
        scan, _ = resume.load(content, params, grid)
        for name, held in scan.days.items():
            if previous.manifest["days"].get(name, {}).get("state_sha") != held["state_sha"]:
                return f"the stored state does not fit the published day {name}"
            if not (previous.folder / "days" / f"{name}.npz").is_file():
                return f"the day file of {name} is absent"
        file = previous.folder / "days" / f"{day}.npz"
        if _sha(file.read_bytes()) != scan.days[day.isoformat()]["sha256"]:
            return f"the day file of {day} is not its checksum"
    except (OSError, EOFError, ValueError, KeyError, TypeError, zipfile.BadZipFile) as exc:
        return f"the stored state cannot be read ({type(exc).__name__})"
    return scan, at


@dataclass
class _Ocean:
    """What every day of a run is computed with. Arrays of cells are over the sea cells."""

    sea_grid: np.ndarray
    sea: np.ndarray
    places: list[Place]
    without_state: list[str]
    thr: _Thresholds

    def __post_init__(self) -> None:
        shape = self.sea_grid.shape
        self.row_area = patches.cell_area_km2(shape)
        self.area = self.row_area[self.sea // shape[1]]
        self.lat = -90 + (self.sea // shape[1] + 0.5) * 180 / shape[0]
        #: Which days of year have cells too close to their mean for a category: the last few.
        self.small: dict[int, np.ndarray] = {}


def _ocean(thr_set: cells.Thresholds, through: date) -> _Ocean:
    # The sea mask is the thresholds': every input is checked against it when it is read.
    sea_grid = np.isfinite(thr_set.day(through)[1])
    sea = np.flatnonzero(sea_grid)
    places, without_state = [], []
    for place_id, (lon, lat) in read_places().items():
        found = nearest_sea(sea_grid, lon, lat, PLACE_REACH_KM)
        if found is None:
            without_state.append(place_id)
        else:
            cell, km = found
            places.append(Place(place_id, cell, round(km, 3), int(np.searchsorted(sea, cell))))
    return _Ocean(sea_grid, sea, places, without_state, _Thresholds(thr_set, sea))


def _scan_day(
    ocean: _Ocean,
    params: method_params.Params,
    scan: resume.Scan,
    i: int,
    day: date,
    flag: np.ndarray,
    inp: cells.Inputs,
    recent: deque,
) -> tuple[np.ndarray, np.ndarray]:
    """Take ``scan`` over one more day; returns its state on the sea cells and its track numbers
    on every cell."""
    sea, shape, width = ocean.sea, ocean.sea_grid.shape, ocean.sea_grid.shape[1]
    gap = params.min_gap_degc
    sst = inp.sst(day).ravel()[sea]
    err = _error(inp, day).ravel()[sea]
    mean, p90 = ocean.thr.day(day)
    state = cells.state_grid(flag, sst, mean, p90, np.ones(sea.size, dtype=bool), gap)
    doy = hm.day_of_year(day)
    small = _kept(ocean.small, doy, lambda: hm.category(p90 + 100, mean, p90, gap) == 0)
    own = np.where((state >= 1) & (state <= 4), state, 0).astype(np.uint8)
    # A gap day has no category of its own: it keeps the day before's.
    carried = np.where((state == cells.STATE_GAP_DAY) & ~small, scan.before, 0)
    scan.before = np.where(carried > 0, carried, own).astype(np.uint8)
    scan.high = np.where(flag, np.maximum(scan.high, own), 0).astype(np.uint8)
    scan.since = np.where(flag, np.where(scan.since < 0, i, scan.since), -1).astype(np.int32)

    mask = np.zeros(ocean.sea_grid.size, dtype=bool)
    mask[sea] = scan.before >= params.event_min_category
    mask = mask.reshape(shape)
    if params.event_opening:
        mask = measure.opened(mask) & ocean.sea_grid
    areas = patches.label(mask, params.connectivity)
    born_after = len(scan.tracker.tracks)
    numbers = scan.tracker.step(day, areas).ravel()

    idx = np.flatnonzero(numbers)
    at = np.searchsorted(sea, idx)
    uniq, of = np.unique(numbers[idx], return_inverse=True)
    weight = ocean.row_area[idx // width]
    size = np.bincount(of, weight, uniq.size)
    anomaly = _means(of, weight, (sst - mean)[at].astype(np.float64), uniq.size)
    threshold = _means(of, weight, (p90 - mean)[at].astype(np.float64), uniq.size)
    error = _means(of, weight, err[at].astype(np.float64), uniq.size)
    counts = np.bincount(of * 8 + state[at], minlength=8 * uniq.size).reshape(uniq.size, 8)
    up = counts[:, 1:5].cumsum(axis=1)
    median = np.where(up[:, -1], 1 + np.argmax(up >= ((up[:, -1:] + 1) // 2), axis=1), 0)

    for k, no in enumerate(uniq.tolist()):
        track = scan.tracks.setdefault(no, resume.Track())
        if anomaly[k] > track.peak_anomaly:
            track.peak_anomaly, track.peak_on = float(anomaly[k]), day
            track.severity = int(median[k]) or None
        if size[k] >= params.min_peak_area_km2 and size[k] > track.largest:
            members = idx[of == k]
            track.largest = float(size[k])
            track.shape = patches.centre_and_box(*np.divmod(members, width), shape)
    # ``uniq`` is in order, so the tracks born today are its last.
    first_new = int(np.searchsorted(uniq, born_after, side="right"))
    born = of >= first_new
    _lead_in(
        [scan.tracks[no] for no in uniq[first_new:].tolist()],
        of[born] - first_new,
        at[born],
        recent,
        ocean.area,
        params.show_from,
    )

    recent.append((day, sst, mean, p90, err))
    for p in ocean.places:
        no = int(numbers[p.cell])
        if no:
            scan.place_hits.setdefault((no, p.place_id), [day, day])[1] = day
    if day >= params.show_from:
        scan.day_rows.append((day, uniq, anomaly, threshold, size, error))
        for no, count in zip(uniq.tolist(), np.bincount(of, minlength=uniq.size).tolist()):
            scan.cell_days[no] = scan.cell_days.get(no, 0) + count
    return state, numbers


def _day_file(
    ocean: _Ocean,
    params: method_params.Params,
    flag: np.ndarray,
    state: np.ndarray,
    numbers: np.ndarray,
    near: list[dict],
) -> tuple[bytes, dict]:
    """A stored day's file and what is kept of it."""
    shape = ocean.sea_grid.shape
    in_band = (ocean.lat > params.share_south) & (ocean.lat < params.share_north)
    flagged = flag & in_band
    grid = np.zeros(ocean.sea_grid.size, dtype=np.uint8)
    grid[ocean.sea] = state
    out = io.BytesIO()
    np.savez_compressed(
        out,
        state=grid.reshape(shape),
        track=numbers.reshape(shape).astype(np.int32),
        inputs=np.array(_sha(_json(near))),
    )
    content = out.getvalue()
    return content, {
        "sha256": _sha(content),
        "state_sha": _sha(grid.tobytes()),
        "size_bytes": len(content),
        "area_km2": float(ocean.area[flagged].sum()),
        "share_percent": float(100 * ocean.area[flagged].sum() / ocean.area[in_band].sum()),
    }


class _Building:
    """The run being written: its day files in ``.building`` and their rows."""

    def __init__(
        self,
        folder: Path,
        previous: _Published,
        params: method_params.Params,
        baseline: str,
        days: list[date],
        lines: dict[date, dict],
    ) -> None:
        self.previous, self.days, self.lines = previous, days, lines
        self.name = f"heatwave-{params.method_version}-{baseline}"
        self.inputs = _inputs(lines, days)
        self.folder = folder / "runs" / ".building"
        shutil.rmtree(self.folder, ignore_errors=True)
        (self.folder / "days").mkdir(parents=True)
        self.states: dict[str, dict] = {}
        self.rows: list[dict] = []

    def near(self, i: int) -> list[dict]:
        """The inputs that can change day ``i``."""
        return self.inputs[max(0, i - REACH_DAYS) : i + REACH_DAYS + 1]

    def add(self, i: int, held: dict, content: bytes | None) -> None:
        """Put a stored day into the run. ``content`` is None for a file that is the published
        one."""
        name = self.days[i].isoformat()
        near = self.near(i)
        self.states[name] = {"sha256": held["sha256"], "state_sha": held["state_sha"]}
        target = self.folder / "days" / f"{name}.npz"
        if self.previous.manifest["days"].get(name, {}).get("sha256") == held["sha256"]:
            target.hardlink_to(self.previous.folder / "days" / f"{name}.npz")
        else:
            _write(target, content)
        self.rows.append(
            {
                "day": self.days[i],
                "product_state": _product_state(near),
                "file_name": f"{self.name}-{name}.npz",
                "sha256": held["sha256"],
                "size_bytes": held["size_bytes"],
                "retrieved_at": _retrieved(
                    self.lines, [date.fromisoformat(n["day"]) for n in near]
                ),
                "area_km2": held["area_km2"],
                "share_percent": held["share_percent"],
            }
        )


def detect(
    root: Path,
    baseline: str,
    params: method_params.Params,
    *,
    through: date | None = None,
    rebuild: bool = False,
    full: bool = False,
    lag_days: int = resume.LAG_DAYS,
) -> dict:
    """Detect from ``params.detect_from`` through ``through`` and publish. ``written`` in the
    returned summary is the database rows inserted, changed or deleted, ``mode`` whether the days
    before the stored state were taken from it or computed again, and ``why``."""
    unset = [
        name for name, value in asdict(params).items() if value is None and name != "event_opening"
    ]
    if unset:
        raise Refused(f"parameters not set: {', '.join(unset)}")
    if params.area_category != "median" or params.event_opening not in (None, 3):
        raise Refused("only the median category and an opening of 3 or none are built")
    folder = root / "detection" / params.method_version / baseline
    previous = _Published(folder)
    through = through or newest_listed(root, params.detect_from)
    held = previous.manifest["through"]
    if held and through.isoformat() < held and not rebuild:
        raise Refused(f"{held} is published, after {through}; --rebuild takes days away")

    days = cells.day_list(params.detect_from, through)
    lines = clim._manifest(root, days)
    thr_set = cells.thresholds(root, baseline)
    # The index of the day whose state this run keeps for the next; too early a day keeps none.
    keep = len(days) - 1 - max(lag_days, resume.WINDOW_DAYS)
    if keep < (params.show_from - params.detect_from).days:
        keep = -1
    ocean = _ocean(thr_set, through)
    key = {
        "code": resume.code_key(),
        "method_version": params.method_version,
        "params": _record(params),
        "threshold_set": [thr_set.folder.name, _sha(_json(thr_set.files))],
        "places": resume.places_record(ocean.places, ocean.without_state),
    }
    if full or rebuild:
        found = f"--{'full' if full else 'rebuild'} was given"
    else:
        found = _stored(previous, params, key, days, lines, keep)
    if isinstance(found, str):
        scan, done, why = resume.Scan.empty(params, ocean.sea.size), -1, found
        mode, flags_from, read_from = "full", 0, 0
    else:
        scan, done = found
        mode, why = "incremental", f"the stored state of {days[done]} fits"
        flags_from = max(0, done + 1 - resume.WINDOW_DAYS)
        read_from = max(0, min(flags_from, done + 1 - params.lead_in_days))
    measure.say(f"{baseline}: {mode} run, {why}; computing {len(days) - 1 - done} day(s)")

    inp = cells.inputs(root, days[read_from:])
    if not np.array_equal(inp.sea, ocean.sea_grid):
        raise clim.InputError({"ocean mask differs from the thresholds'": [days[read_from]]})
    # A run reads and checks only the files it computes from: the others are those of the state.
    lines = lines | inp.lines
    window = cells.Inputs(root, days[flags_from:], inp.sea, inp.lines)
    flags = cells.packed_flags(window, thr_set, block=BLOCK)

    building = _Building(folder, previous, params, baseline, days, lines)
    tracker, tracks = scan.tracker, scan.tracks
    shares_with: dict = {}
    codes: dict[str, int] = {}
    for i in range(done + 1):
        if days[i] >= params.show_from:
            building.add(i, scan.days[days[i].isoformat()], None)
    # The numbering up to the stored state is the published run's, so its events share with the
    # tracks of those days what the tracks themselves hold.
    for no, event_id in previous.tracks.items() if done >= 0 else ():
        if scan.cell_days.get(no):
            shares_with[no, codes.setdefault(event_id, len(codes) + 1)] = scan.cell_days[no]
    recent: deque = deque(maxlen=params.lead_in_days)
    for day in days[max(0, done + 1 - params.lead_in_days) : done + 1]:
        mean, p90 = ocean.thr.day(day)
        sst = inp.sst(day).ravel()[ocean.sea]
        recent.append((day, sst, mean, p90, _error(inp, day).ravel()[ocean.sea]))

    kept = None
    if done >= 0 and keep == done:
        kept = resume.dump(scan, key | {"day": days[keep].isoformat()}, params.show_from)
    for i in range(done + 1, len(days)):
        day, flag = days[i], flags[i - flags_from]
        state, numbers = _scan_day(ocean, params, scan, i, day, flag, inp, recent)
        if day >= params.show_from:
            name = day.isoformat()
            content, scan.days[name] = _day_file(
                ocean, params, flag, state, numbers, building.near(i)
            )
            building.add(i, scan.days[name], content)
            if name in previous.manifest["days"]:
                _shared(shares_with, numbers.astype(np.int64), previous.event_grid(name, codes))
        if i == keep:
            kept = resume.dump(scan, key | {"day": day.isoformat()}, params.show_from)
        if (i + 1) % 100 == 0 or i + 1 == len(days):
            measure.say(f"{baseline}: day {i + 1}/{len(days)}, {len(tracker.tracks)} tracks")

    if not rebuild:
        _guard(previous, building.inputs, building.states, params)

    stored = sorted(
        (tracker.tracks[no].started, no)
        for no, track in tracks.items()
        if track.shape is not None and tracker.tracks[no].last >= params.show_from
    )
    ids = _match(stored, shares_with, codes, previous)
    taken = publish.event_ids() | set(previous.tracks.values()) | set(ids.values())
    ids |= _new_ids(baseline, taken, [(s, no) for s, no in stored if no not in ids])

    events = _events(
        params, baseline, lines, thr_set, tracker, tracks, ids, stored, scan.day_rows, through,
        folder,
    )  # fmt: skip
    for row in building.rows:
        row["events_open"] = sum(
            e["started_on"] <= row["day"] <= tracker.tracks[e["no"]].last for e in events
        )

    manifest = {
        "baseline": baseline,
        "params": _record(params),
        "threshold_set": thr_set.folder.name,
        "through": through.isoformat(),
        "inputs": building.inputs,
        "days": building.states,
        "places_without_state": ocean.without_state,
    }
    documents = {
        "manifest.json": _json(manifest),
        "tracks.json": _json({str(no): ids[no] for _, no in stored}),
    }
    _name_run(folder, building.folder, documents, kept)

    # A stored state lies at least a window before the newest day, so a day was computed: ``state``
    # is the newest day's.
    newest = [_place_row(p, days, scan.since, scan.high, state) for p in ocean.places]
    written = publish.publish(
        publish.Run(
            method_version=params.method_version,
            baseline=baseline,
            through=through,
            lines={d: lines[d] for d in days if d >= params.show_from},
            days=building.rows,
            events=events,
            event_places=[
                (ids[no], place_id, first, last)
                for (no, place_id), (first, last) in scan.place_hits.items()
                if no in ids
            ],
            places=newest,
            counterparts=_counterparts(root, params, baseline, _Published(folder), full or rebuild),
            bbox=f"-180,{params.share_south:g},180,{params.share_north:g}",
        )
    )

    shown = through - timedelta(days=params.final_lag_days)
    return {
        "baseline": baseline,
        "mode": mode,
        "why": why,
        "computed_days": len(days) - 1 - done,
        "through": through.isoformat(),
        "written": written,
        "days": len(building.rows),
        "share_percent": next(
            (r["share_percent"] for r in building.rows if r["day"] == shown), None
        ),
        "share_day": shown.isoformat(),
        "events": len(events),
        "events_open": sum(e["ended_on"] is None for e in events),
        "places": len(ocean.places),
        "places_in_heatwave": sum(r["started_on"] is not None for r in newest),
        "places_on_land": {p.place_id: p.offset_km for p in ocean.places if p.offset_km},
        "places_without_state": ocean.without_state,
    }


def _name_run(folder: Path, staging: Path, documents: dict[str, bytes], kept: bytes | None) -> None:
    """Rename the run into place under its checksum and name it in ``current.json``."""
    for name, content in documents.items():
        _write(staging / name, content)
    if kept is not None:
        _write(staging / resume.FILE, kept)
    digest = _sha(b"".join(documents.values()))[:12]
    target = folder / "runs" / digest
    if target.exists():
        if kept is not None:
            _write(target / resume.FILE, kept)
        shutil.rmtree(staging)
    else:
        staging.rename(target)
    _write(folder / "current.json", _json({"run": digest}))
    # Only the published run's state is ever read.
    for other in (folder / "runs").glob(f"*/{resume.FILE}"):
        if other.parent != target:
            other.unlink()


def _product_state(lines: Sequence[dict]) -> str:
    return "final" if all(line["state"] == "final" for line in lines) else "preliminary"


def _retrieved(lines: dict[date, dict], days: Sequence[date]) -> datetime:
    """The newest of the inputs' own times: nothing is retrieved to build a derived file."""
    return max(datetime.fromisoformat(lines[d]["retrieved_at"]) for d in days)


def _lead_in(
    born: list[resume.Track],
    of: np.ndarray,
    at: np.ndarray,
    recent: deque,
    area: np.ndarray,
    show_from: date,
) -> None:
    """The days before each new track, over its first cells, from ``show_from`` on. ``of`` is the
    place in ``born`` of the track of each cell of ``at``."""
    if not born:
        return
    weight = area[at]
    shown = [held for held in recent if held[0] >= show_from]
    # One tuple of days for every track born today, and one block of values cut into a row a track.
    days = tuple(held[0] for held in shown)
    values = np.empty((len(born), len(shown), 3), dtype=np.float64)
    for d, (day, sst, mean, p90, err) in enumerate(shown):
        values[:, d, 0] = _means(of, weight, (sst - mean)[at].astype(np.float64), len(born))
        values[:, d, 1] = _means(of, weight, (p90 - mean)[at].astype(np.float64), len(born))
        values[:, d, 2] = _means(of, weight, err[at].astype(np.float64), len(born))
    for k, track in enumerate(born):
        track.lead = resume.Lead(days, values[k].copy())


def _match(
    stored: list[tuple[date, int]], shares_with: dict, codes: dict, previous: _Published
) -> dict[int, str]:
    """The id each track keeps from the published run: the most shared cell-days first, then the
    earlier start, then the smaller id."""
    names = {code: event_id for event_id, code in codes.items()}
    qualifying = {no for _, no in stored}
    pairs = sorted(
        (-count, names[code].split("-")[2], names[code], no)
        for (no, code), count in shares_with.items()
        if no in qualifying
    )
    out: dict[int, str] = {}
    used: set[str] = set()
    for _, _, event_id, no in pairs:
        if no not in out and event_id not in used:
            out[no] = event_id
            used.add(event_id)
    return out


def _events(
    params, baseline, lines, thr_set, tracker, tracks, ids, stored, day_rows, through, folder
) -> list[dict]:
    """Each stored event's row, day rows and evidence, its evidence file written."""
    own: dict[int, list] = {no: [] for _, no in stored}
    for day, uniq, anomaly, threshold, size, error in day_rows:
        for k, no in enumerate(uniq.tolist()):
            if no in own:
                own[no].append(
                    (day, float(anomaly[k]), float(threshold[k]), float(size[k]), error[k])
                )
    closed = through - timedelta(days=params.final_lag_days)
    out = []
    for started, no in stored:
        track, held = tracker.tracks[no], tracks[no]
        first = max(started - timedelta(days=params.lead_in_days), params.detect_from)
        days = [
            {
                "day": day,
                "anomaly": anomaly,
                "threshold": threshold,
                "in_event": False,
                "area_km2": None,
                "err_mean": err,
            }
            for day, anomaly, threshold, err in held.lead
        ]
        days += [
            {
                "day": day,
                "anomaly": anomaly,
                "threshold": threshold,
                "in_event": True,
                "area_km2": size,
                "err_mean": _optional(err),
            }
            for day, anomaly, threshold, size, err in own[no]
        ]
        lon, lat, min_lon, min_lat, max_lon, max_lat = held.shape
        row = {
            "kind": KIND,
            "region_id": None,
            "other_region_ids": None,
            "started_on": started,
            "ended_on": track.last if track.last <= closed else None,
            "severity_level": held.severity,
            "status": "detected",
            "peak_anomaly": held.peak_anomaly,
            "peak_on": held.peak_on,
            "area_km2": held.largest,
            "lon": lon,
            "lat": lat,
            "min_lon": min_lon,
            "min_lat": min_lat,
            "max_lon": max_lon,
            "max_lat": max_lat,
            "merged_into": ids.get(track.merged_into),
            "split_from": ids.get(track.split_from),
        }
        used = [lines[d] for d in cells.day_list(first, track.last)]
        content = _json(
            row
            | {
                "event_id": ids[no],
                "baseline": baseline,
                "method_version": params.method_version,
                "params": _record(params),
                "threshold_set": thr_set.folder.name,
                "days": days,
                "inputs": [
                    {k: line[k] for k in ("day", "file", "sha256", "state")} for line in used
                ],
            }
        )
        name = f"{ids[no]}.{_sha(content)[:12]}.json"
        if not (folder / "events" / name).is_file():
            _write(folder / "events" / name, content)
        evidence = {
            "file_name": name,
            "sha256": _sha(content),
            "size_bytes": len(content),
            "product_state": _product_state(used),
            "retrieved_at": _retrieved(lines, cells.day_list(first, track.last)),
            "period_start": first,
            "period_end": track.last,
            "bbox": f"{min_lon:g},{min_lat:g},{max_lon:g},{max_lat:g}",
        }
        out.append(row | {"no": no, "event_id": ids[no], "days": days, "evidence": evidence})
    return out


def _place_row(
    place: Place, days: list, since: np.ndarray, high: np.ndarray, state: np.ndarray
) -> dict:
    """The place's cell on the newest day, and the spell it is in then. ``state`` is that day's on
    the sea cells."""
    start = int(since[place.at])
    today = int(state[place.at]) if start >= 0 else 0
    return {
        "place_id": place.place_id,
        "as_of": days[-1],
        "started_on": days[start] if start >= 0 else None,
        "days": len(days) - start if start >= 0 else 0,
        "category": today if 1 <= today <= 4 else None,
        "highest_category": int(high[place.at]) or None,
        "offset_km": place.offset_km,
    }


def check(root: Path, baseline: str, params: method_params.Params) -> dict:
    """The invariants of what is published; writes nothing. ``failures`` names each broken one."""
    folder = root / "detection" / params.method_version / baseline
    published = _Published(folder)
    if published.folder is None:
        raise Refused(f"{baseline} is not published")
    held = publish.read(params.method_version, baseline)
    failures: list[str] = []
    thr = cells.thresholds(root, baseline)
    sea = np.isfinite(thr.day(params.show_from)[1])
    shape = sea.shape
    row_area = patches.cell_area_km2(shape)
    area = np.broadcast_to(row_area[:, None], shape)
    lat = -90 + (np.arange(shape[0]) + 0.5) * 180 / shape[0]
    band = sea & ((lat > params.share_south) & (lat < params.share_north))[:, None]

    if sorted(published.manifest["days"]) != [d.isoformat() for d in sorted(held["days"])]:
        failures.append("the detected days are not those of the published run")
    numbers = {event_id: no for no, event_id in published.tracks.items()}
    for event_id, event in held["events"].items():
        if event["status"] == "retracted":
            continue
        days = held["event_days"].get(event_id, [])
        if event_id not in numbers:
            failures.append(f"{event_id}: no track in the published run")
        if any(d["day"] < params.show_from for d in days):
            failures.append(f"{event_id}: a day row before {params.show_from}")
        if any(d["in_event"] != (d["day"] >= event["started_on"]) for d in days):
            failures.append(f"{event_id}: a day on the wrong side of its start")
        ended = event["ended_on"]
        if ended and ended > date.fromisoformat(published.manifest["through"]) - timedelta(
            days=params.final_lag_days
        ):
            failures.append(f"{event_id}: ended on a day that can still change")
        file = folder / "events" / event["file_name"]
        if not file.is_file() or _sha(file.read_bytes()) != event["sha256"]:
            failures.append(f"{event_id}: its evidence file is absent or not its checksum")

    alive = [
        (e["started_on"], max(d["day"] for d in held["event_days"][event_id]))
        for event_id, e in held["events"].items()
        if e["status"] != "retracted" and held["event_days"].get(event_id)
    ]
    for day, row in sorted(held["days"].items()):
        path = published.folder / "days" / f"{day}.npz"
        if not path.is_file() or _sha(path.read_bytes()) != row["sha256"]:
            failures.append(f"{day}: the state grid is absent or not its checksum")
            continue
        state = published.grid(day.isoformat(), "state")
        km2 = float(area[(state > 0) & band].sum())
        if not 0 <= row["share_percent"] <= 100:
            failures.append(f"{day}: share outside 0 to 100")
        if state[~sea].any():
            failures.append(f"{day}: a heatwave on land")
        if not np.isclose(row["area_km2"], km2) or not np.isclose(
            row["share_percent"], 100 * km2 / area[band].sum()
        ):
            failures.append(f"{day}: area or share is not that of its grid")
        count = sum(first <= day <= last for first, last in alive)
        if row["events_open"] != count:
            failures.append(f"{day}: {row['events_open']} events open, {count} by the rows")

    through = published.manifest["through"]
    latest = (
        published.grid(through, "state").ravel() if through in published.manifest["days"] else None
    )
    positions = read_places() if held["places"] else {}
    for row in held["places"]:
        place = positions.get(row["place_id"])
        found = place and nearest_sea(sea, *place, PLACE_REACH_KM)
        if not found:
            failures.append(f"place {row['place_id']}: has a state and no sea cell")
        elif latest is not None and (latest[found[0]] > 0) != (row["started_on"] is not None):
            failures.append(f"place {row['place_id']}: state differs from the newest grid")
    return {
        "baseline": baseline,
        "days": len(held["days"]),
        "events": len(held["events"]),
        "places": len(held["places"]),
        "failures": failures,
    }


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper heatwave-detect")
    p.add_argument("--baseline", required=True, choices=tuple(clim.BASELINES))
    p.add_argument("--through", type=date.fromisoformat, help="the newest listed day when left out")
    p.add_argument("--rebuild", action="store_true", help="publish changes to old days")
    p.add_argument("--full", action="store_true", help="compute every day, not from stored state")
    p.add_argument("--check", action="store_true", help="check what is published; write nothing")
    ns = p.parse_args(list(argv))
    ns.command = "heatwave-detect"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    root = oisst.data_dir()
    params = method_params.CURRENT
    summary: dict = {}

    def work(through: date) -> int:
        summary.update(
            detect(
                root,
                args.baseline,
                params,
                through=through,
                rebuild=args.rebuild,
                full=args.full,
            )
        )
        obs.mode(summary["mode"], summary["why"])
        return summary["written"]

    try:
        if args.check:
            found = check(root, args.baseline, params)
            print(json.dumps(found))
            return 1 if found["failures"] else 0
        through = args.through or newest_listed(root, params.detect_from)
        job = runs.Job(name=JOB, dataset_id=oisst.DATASET_ID, work=work, max_attempts=1)
        if runs.run(job, [through]) is None:
            log.error("%s is held by another process", JOB)
            return 2
    except Refused as exc:
        log.error("%s", exc)
        return 2
    except (clim.InputError, RuntimeError, ValueError) as exc:
        log.error("%s", exc)
        return 1
    except Exception as exc:
        log.error("%s: %s", JOB, type(exc).__name__)
        return 1
    print(json.dumps(summary))
    return 0
