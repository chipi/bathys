"""Heatwave detection and what it publishes: the command ``heatwave-detect`` (RFC-014).

Under ``$OCEAN_DATA_DIR/detection/{method_version}/{baseline}/``:

- ``runs/{digest}/days/{day}.npz``: ``state`` uint8 (0 none, 1 to 4 the category, 5 a gap day,
  6 above the threshold with no category), ``track`` int32 (the strong area's number, 0 none) and
  ``inputs``, the key of the raw files that can change the day.
- ``runs/{digest}/tracks.json`` (each event's track number) and ``manifest.json``.
- ``events/{event_id}.{digest}.json``: an event's own evidence.
- ``current.json``: the run that is published.

A run computes everything again from ``detect_from``. Its files are written aside, renamed into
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
from collections import deque
from dataclasses import asdict, dataclass, field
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
    oisst,
    patches,
    publish,
    runs,
    tracking,
)

JOB = "heatwave.detect"
KIND = "marine_heatwave"
PLACE_REACH_KM = 30.0
#: The days on each side of a day whose values can change its flag.
REACH_DAYS = hm.MIN_DAYS + hm.MAX_GAP - 1
#: Cells whose spells are computed at once: a memory bound.
BLOCK = 16384
_GLOBE = "-180,-90,180,90"


class Refused(RuntimeError):
    """What a run will not do as asked."""


@dataclass
class Place:
    place_id: str
    cell: int
    offset_km: float
    at: int  # among the sea cells


@dataclass
class _Track:
    """What is kept of a track besides what the tracker keeps."""

    peak_anomaly: float = -np.inf
    peak_on: date | None = None
    severity: int | None = None
    largest: float = 0.0
    shape: tuple | None = None
    lead: list = field(default_factory=list)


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


class _Thresholds:
    """Each day of year's mean and threshold on the sea cells, read from disk once."""

    def __init__(self, thr: cells.Thresholds, sea: np.ndarray) -> None:
        self._thr = thr
        self._sea = sea
        self._held: dict[int, tuple[np.ndarray, np.ndarray]] = {}

    def day(self, day: date) -> tuple[np.ndarray, np.ndarray]:
        doy = hm.day_of_year(day)
        if doy not in self._held:
            mean, p90 = self._thr.day(day)
            self._held[doy] = mean.ravel()[self._sea], p90.ravel()[self._sea]
        return self._held[doy]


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

    def grid(self, day: str, name: str) -> np.ndarray:
        with np.load(self.folder / "days" / f"{day}.npz") as arrays:
            return arrays[name]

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


def _counterparts(
    root: Path, params: method_params.Params, baseline: str, mine: _Published
) -> dict:
    """``event_id -> counterpart_id`` for both baselines' published events: the other's that
    shares the most cell-days, of equal ones the smallest id. Empty until both are published."""
    other_name = next(name for name in clim.BASELINES if name != baseline)
    other = _Published(root / "detection" / params.method_version / other_name)
    if other.folder is None:
        return {}
    codes: dict[str, int] = {}
    pairs: dict = {}
    for day in sorted(set(mine.manifest["days"]) & set(other.manifest["days"])):
        _shared(pairs, mine.event_grid(day, codes), other.event_grid(day, codes))
    ids = {code: event_id for event_id, code in codes.items()}
    out = dict.fromkeys([*mine.tracks.values(), *other.tracks.values()])
    best: dict[str, tuple] = {}
    for (a, b), count in pairs.items():
        for event_id, found in ((ids[a], ids[b]), (ids[b], ids[a])):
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


def detect(
    root: Path,
    baseline: str,
    params: method_params.Params,
    *,
    through: date | None = None,
    rebuild: bool = False,
) -> dict:
    """Detect from ``params.detect_from`` through ``through`` and publish. ``written`` in the
    returned summary is the database rows inserted, changed or deleted."""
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
    inp = cells.inputs(root, days)
    thr_set = cells.thresholds(root, baseline)
    flags = cells.flags(inp, thr_set, block=BLOCK)

    shape = inp.sea.shape
    width = shape[1]
    sea = np.flatnonzero(inp.sea)
    everywhere = np.ones(sea.size, dtype=bool)
    thr = _Thresholds(thr_set, sea)
    row_area = patches.cell_area_km2(shape)
    area = row_area[sea // width]
    lat = -90 + (sea // width + 0.5) * 180 / shape[0]
    in_band = (lat > params.share_south) & (lat < params.share_north)
    band_km2 = area[in_band].sum()

    places, no_state = [], []
    for place_id, (lon, plat) in read_places().items():
        found = nearest_sea(inp.sea, lon, plat, PLACE_REACH_KM)
        if found is None:
            no_state.append(place_id)
        else:
            cell, km = found
            places.append(Place(place_id, cell, round(km, 3), int(np.searchsorted(sea, cell))))
    place_state = np.zeros((len(days), len(places)), dtype=np.uint8)
    place_hits: dict[tuple[int, str], list[date]] = {}

    inputs = [{key: inp.lines[d][key] for key in ("day", "file", "sha256", "state")} for d in days]
    staging = folder / "runs" / ".building"
    shutil.rmtree(staging, ignore_errors=True)
    states: dict[str, dict] = {}
    detection_days: list[dict] = []
    tracker = tracking.Tracker(params)
    tracks: dict[int, _Track] = {}
    recent: deque = deque(maxlen=params.lead_in_days)
    day_rows: list[tuple] = []
    shares_with: dict = {}
    codes: dict[str, int] = {}
    before = np.zeros(sea.size, dtype=np.uint8)
    gap = params.min_gap_degc
    small: dict[int, np.ndarray] = {}

    for i, day in enumerate(days):
        sst = inp.sst(day).ravel()[sea]
        err = _error(inp, day).ravel()[sea]
        mean, p90 = thr.day(day)
        state = cells.state_grid(flags[i], sst, mean, p90, everywhere, gap)
        doy = hm.day_of_year(day)
        if doy not in small:
            small[doy] = hm.category(p90 + 100, mean, p90, gap) == 0
        own = np.where((state >= 1) & (state <= 4), state, 0).astype(np.uint8)
        # A gap day has no category of its own: it keeps the day before's.
        carried = np.where((state == cells.STATE_GAP_DAY) & ~small[doy], before, 0)
        before = np.where(carried > 0, carried, own).astype(np.uint8)

        mask = np.zeros(inp.sea.size, dtype=bool)
        mask[sea] = before >= params.event_min_category
        mask = mask.reshape(shape)
        if params.event_opening:
            mask = measure.opened(mask) & inp.sea
        areas = patches.label(mask, params.connectivity)
        born_after = len(tracker.tracks)
        numbers = tracker.step(day, areas).ravel()

        idx = np.flatnonzero(numbers)
        at = np.searchsorted(sea, idx)
        uniq, of = np.unique(numbers[idx], return_inverse=True)
        weight = row_area[idx // width]
        size = np.bincount(of, weight, uniq.size)
        anomaly = _means(of, weight, (sst - mean)[at].astype(np.float64), uniq.size)
        threshold = _means(of, weight, (p90 - mean)[at].astype(np.float64), uniq.size)
        error = _means(of, weight, err[at].astype(np.float64), uniq.size)
        counts = np.bincount(of * 8 + state[at], minlength=8 * uniq.size).reshape(uniq.size, 8)
        up = counts[:, 1:5].cumsum(axis=1)
        median = np.where(up[:, -1], 1 + np.argmax(up >= ((up[:, -1:] + 1) // 2), axis=1), 0)

        for k, no in enumerate(uniq.tolist()):
            track = tracks.setdefault(no, _Track())
            if anomaly[k] > track.peak_anomaly:
                track.peak_anomaly, track.peak_on = float(anomaly[k]), day
                track.severity = int(median[k]) or None
            if size[k] >= params.min_peak_area_km2 and size[k] > track.largest:
                members = idx[of == k]
                track.largest = float(size[k])
                track.shape = patches.centre_and_box(*np.divmod(members, width), shape)
            if no > born_after:
                _lead_in(track, at[of == k], recent, area, params.show_from)

        if day >= params.show_from:
            day_rows.append((day, uniq, anomaly, threshold, size, error))
        recent.append((day, sst, mean, p90, err))

        place_state[i] = state[[p.at for p in places]]
        for p in places:
            no = int(numbers[p.cell])
            if no:
                hit = place_hits.setdefault((no, p.place_id), [day, day])
                hit[1] = day

        if day < params.show_from:
            continue
        flagged = flags[i] & in_band
        near = inputs[max(0, i - REACH_DAYS) : i + REACH_DAYS + 1]
        key = _sha(_json(near))
        grid = np.zeros(inp.sea.size, dtype=np.uint8)
        grid[sea] = state
        out = io.BytesIO()
        np.savez_compressed(
            out,
            state=grid.reshape(shape),
            track=numbers.reshape(shape).astype(np.int32),
            inputs=np.array(key),
        )
        content = out.getvalue()
        name = day.isoformat()
        states[name] = {"sha256": _sha(content), "state_sha": _sha(grid.tobytes())}
        target = staging / "days" / f"{name}.npz"
        if previous.manifest["days"].get(name, {}).get("sha256") == states[name]["sha256"]:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.hardlink_to(previous.folder / "days" / f"{name}.npz")
        else:
            _write(target, content)
        detection_days.append(
            {
                "day": day,
                "product_state": _product_state(near),
                "file_name": f"heatwave-{params.method_version}-{baseline}-{name}.npz",
                "sha256": states[name]["sha256"],
                "size_bytes": len(content),
                "retrieved_at": _retrieved(inp, [date.fromisoformat(n["day"]) for n in near]),
                "area_km2": float(area[flagged].sum()),
                "share_percent": float(100 * area[flagged].sum() / band_km2),
            }
        )
        if name in previous.manifest["days"]:
            _shared(shares_with, numbers.astype(np.int64), previous.event_grid(name, codes))
        if (i + 1) % 100 == 0 or i + 1 == len(days):
            measure.say(f"{baseline}: day {i + 1}/{len(days)}, {len(tracker.tracks)} tracks")

    if not rebuild:
        _guard(previous, inputs, states, params)

    stored = sorted(
        (tracker.tracks[no].started, no)
        for no, track in tracks.items()
        if track.shape is not None and tracker.tracks[no].last >= params.show_from
    )
    ids = _match(stored, shares_with, codes, previous)
    taken = publish.event_ids() | set(previous.tracks.values()) | set(ids.values())
    ids |= _new_ids(baseline, taken, [(s, no) for s, no in stored if no not in ids])

    events = _events(
        params, baseline, inp, thr_set, tracker, tracks, ids, stored, day_rows, through, folder
    )
    for row in detection_days:
        row["events_open"] = sum(
            e["started_on"] <= row["day"] <= tracker.tracks[e["no"]].last for e in events
        )

    manifest = {
        "baseline": baseline,
        "params": _record(params),
        "threshold_set": thr_set.folder.name,
        "through": through.isoformat(),
        "inputs": inputs,
        "days": states,
        "places_without_state": no_state,
    }
    documents = {
        "manifest.json": _json(manifest),
        "tracks.json": _json({str(no): ids[no] for _, no in stored}),
    }
    for name, content in documents.items():
        _write(staging / name, content)
    digest = _sha(b"".join(documents.values()))[:12]
    target = folder / "runs" / digest
    if target.exists():
        shutil.rmtree(staging)
    else:
        staging.rename(target)
    _write(folder / "current.json", _json({"run": digest}))

    newest = {p.place_id: _place_row(p, j, days, flags, place_state) for j, p in enumerate(places)}
    written = publish.publish(
        publish.Run(
            method_version=params.method_version,
            baseline=baseline,
            through=through,
            lines={d: inp.lines[d] for d in days if d >= params.show_from},
            days=detection_days,
            events=events,
            event_places=[
                (ids[no], place_id, first, last)
                for (no, place_id), (first, last) in place_hits.items()
                if no in ids
            ],
            places=list(newest.values()),
            counterparts=_counterparts(root, params, baseline, _Published(folder)),
            bbox=f"-180,{params.share_south:g},180,{params.share_north:g}",
        )
    )

    shown = through - timedelta(days=params.final_lag_days)
    return {
        "baseline": baseline,
        "through": through.isoformat(),
        "written": written,
        "days": len(detection_days),
        "share_percent": next(
            (r["share_percent"] for r in detection_days if r["day"] == shown), None
        ),
        "share_day": shown.isoformat(),
        "events": len(events),
        "events_open": sum(e["ended_on"] is None for e in events),
        "places": len(places),
        "places_in_heatwave": sum(r["started_on"] is not None for r in newest.values()),
        "places_on_land": {p.place_id: p.offset_km for p in places if p.offset_km},
        "places_without_state": no_state,
    }


def _product_state(lines: Sequence[dict]) -> str:
    return "final" if all(line["state"] == "final" for line in lines) else "preliminary"


def _retrieved(inp: cells.Inputs, days: Sequence[date]) -> datetime:
    """The newest of the inputs' own times: nothing is retrieved to build a derived file."""
    return max(datetime.fromisoformat(inp.lines[d]["retrieved_at"]) for d in days)


def _lead_in(
    track: _Track, at: np.ndarray, recent: deque, area: np.ndarray, show_from: date
) -> None:
    """The days before a new track, over its first cells, from ``show_from`` on."""
    weight = area[at]
    of = np.zeros(at.size, dtype=np.int64)
    for day, sst, mean, p90, err in recent:
        if day < show_from:
            continue
        track.lead.append(
            (
                day,
                float(_means(of, weight, (sst - mean)[at].astype(np.float64), 1)[0]),
                float(_means(of, weight, (p90 - mean)[at].astype(np.float64), 1)[0]),
                _optional(_means(of, weight, err[at].astype(np.float64), 1)[0]),
            )
        )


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
    params, baseline, inp, thr_set, tracker, tracks, ids, stored, day_rows, through, folder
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
        used = [inp.lines[d] for d in cells.day_list(first, track.last)]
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
            "retrieved_at": _retrieved(inp, cells.day_list(first, track.last)),
            "period_start": first,
            "period_end": track.last,
            "bbox": f"{min_lon:g},{min_lat:g},{max_lon:g},{max_lat:g}",
        }
        out.append(row | {"no": no, "event_id": ids[no], "days": days, "evidence": evidence})
    return out


def _place_row(place: Place, j: int, days: list, flags: np.ndarray, states: np.ndarray) -> dict:
    """The place's cell on the newest day, and the spell it is in then."""
    hot = flags[:, place.at]
    newest = len(days) - 1
    start = newest + 1
    while start > 0 and hot[start - 1]:
        start -= 1
    own = [int(s) for s in states[start:, j] if 1 <= s <= 4]
    today = int(states[newest, j]) if hot[newest] else 0
    return {
        "place_id": place.place_id,
        "as_of": days[newest],
        "started_on": days[start] if start <= newest else None,
        "days": newest + 1 - start,
        "category": today if 1 <= today <= 4 else None,
        "highest_category": max(own, default=None),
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
    p.add_argument("--check", action="store_true", help="check what is published; write nothing")
    ns = p.parse_args(list(argv))
    ns.command = "heatwave-detect"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    root = oisst.data_dir()
    params = method_params.CURRENT
    summary: dict = {}

    def work(through: date) -> int:
        summary.update(detect(root, args.baseline, params, through=through, rebuild=args.rebuild))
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
