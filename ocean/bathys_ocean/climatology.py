"""The thresholds of each baseline, built in two stages, and the command
``heatwave-climatology``.

Under ``$OCEAN_DATA_DIR/heatwave/{method_version}/{baseline}/``, on the grid of the raw files:

- ``unsmoothed/{doy:03d}.npz``: stage 1, ``mean`` and ``p90`` as float32 from the raw files, with
  ``inputs``, the key of everything that decides them (``_inputs_key``). None for day 60.
- ``sets/w{width}-r{revision}-{digest}/``: one product of stage 2, never changed once it is there.
  ``clim/{doy:03d}.npz`` holds the same two values after ``heatwave_method.fill_feb29`` and
  ``smooth``, all 366; ``unsmoothed/`` the stage 1 files it is made of, as hard links;
  ``manifest.json`` the method's numbers, every file's SHA-256 and every input's name, URL, size,
  SHA-256, product state and retrieval time, from the manifest line that lists it.
- ``manifest.json``: a copy of the current set's.

A stopped stage 1 passes over the files already written under the same key. Stage 2 reads no raw
file, so another width or 29 February rule needs no new statistics unless it raises
``METHOD_REVISION``. It writes a set beside the others, reads it back against its checksums, and
only then switches: the rows of ``ocean_climatology`` in one transaction, with one
``ocean_evidence`` row per baseline (kind ``observation``, file ``manifest.json``, with
``period_start``, ``period_end``, ``method_version`` and ``climatology``), and then the baseline's
``manifest.json``.
The rows are what a reader of the database follows; file names in them are relative to
``$OCEAN_DATA_DIR``. No set and no raw file is deleted or rewritten; a set's damaged file is
written again.

A day's inputs are one line of the manifests of the baseline's fetch and of ``days-load``, the
same for both stages: a final file's before a preliminary one's, and of those the newest
retrieval, of equal times the last appended. No older line stands in for a bad one.
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import logging
import os
import shutil
import zipfile
import zlib
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Sequence

import numpy as np

from . import heatwave_method as hm, oisst, runs

logger = logging.getLogger(__name__)

JOB = "heatwave.climatology"
#: A draft until the method's ADR is accepted: an issued version is never rewritten (RFC-014).
METHOD_VERSION = "hobday2016-v1-draft"
BASELINES = {"1982-2011": (1982, 2011), "1991-2020": (1991, 2020)}
#: This job's choice for ``heatwave_method.smooth``, as the reference implementation.
SMOOTH_WIDTH = 31
#: Cells whose statistics are computed at once, which bounds the memory of one day of year.
CHUNK = 65536
#: Rows and columns of a daily file, cell centres from 89.875 S and 0.125 E.
GRID = (720, 1440)
_INPUT_FIELDS = ("day", "file", "url", "bytes", "sha256", "state", "retrieved_at")


class InputError(RuntimeError):
    """Inputs that are not as the manifests record them. ``days`` names them all."""

    def __init__(self, problems: dict[str, list[date]]) -> None:
        self.days = sorted(day for days in problems.values() for day in days)
        parts = []
        for reason, days in problems.items():
            named = ", ".join(d.isoformat() for d in days[:20])
            more = f" and {len(days) - 20} more" if len(days) > 20 else ""
            parts.append(f"{reason}: {named}{more}")
        super().__init__(f"{len(self.days)} input day(s) refused; " + "; ".join(parts))


def baseline_days(baseline: str) -> list[date]:
    """Every day of the baseline's years: all that its windows reach."""
    first, last = BASELINES[baseline]
    start = date(first, 1, 1)
    return [start + timedelta(days=k) for k in range((date(last, 12, 31) - start).days + 1)]


def method_dir(root: Path, baseline: str) -> Path:
    return root / "heatwave" / METHOD_VERSION / baseline


def _manifest(root: Path, days: Sequence[date]) -> dict[date, dict]:
    """The one line of each listed day that both stages use, from the manifests of the baseline's
    fetch and of ``days-load``: a final file's before a preliminary one's, and of those the newest
    retrieval, as the load picks it."""
    out: dict[date, dict] = {}
    for day in days:
        for state in ("final", "preliminary"):
            lines = oisst.manifest_lines(root, day, state)
            if lines:
                out[day] = lines[0]
                break
    return out


def _raw_path(root: Path, day: date, line: dict) -> Path:
    """Where the line's file is: beside another of its name, or under its own."""
    folder = root / "raw" / "oisst" / f"{day:%Y%m}"
    own, beside = oisst.places(folder, line["file"], line["sha256"])
    return beside if beside.is_file() else own


Unfit = oisst.Unfit


def read_sst(source: Path, day: date, content: bytes | None = None) -> np.ndarray:
    """The file's ``sst`` as it is packed, int16 hundredths with -999 on land, after checking
    that the file is of ``day``, on ``GRID`` and so packed."""
    import netCDF4

    with netCDF4.Dataset(str(source), memory=content) as ds:
        time = ds.variables["time"]
        stamps = netCDF4.num2date(time[:], time.units)
        if [(s.year, s.month, s.day) for s in stamps] != [(day.year, day.month, day.day)]:
            raise Unfit("file of another day")
        for name, size, start in zip(("lat", "lon"), GRID, (-89.875, 0.125)):
            found = np.asarray(ds.variables[name][:])
            if found.shape != (size,) or not np.allclose(found, start + 0.25 * np.arange(size)):
                raise Unfit("not the expected grid")
        variable = ds.variables["sst"]
        variable.set_auto_maskandscale(False)
        packing = (
            variable.dtype == np.int16
            and variable.getncattr("_FillValue") == -999
            and np.isclose(variable.getncattr("scale_factor"), 0.01)
            and getattr(variable, "add_offset", 0) == 0
        )
        if not packing:
            raise Unfit("sst is not int16 hundredths with fill -999")
        return np.asarray(variable[0, 0])


def verify_inputs(root: Path, days: Sequence[date]) -> list[dict]:
    """The manifest lines of ``days``, after checking that each file is there with that size and
    SHA-256, is of its day and grid, and has the same ocean mask as the others. Raises
    ``InputError``, naming every day that does not; a missing day is never skipped."""
    listed = _manifest(root, days)
    found: list[dict] = []
    problems: dict[str, list[date]] = {}
    sea: np.ndarray | None = None
    for count, day in enumerate(days, 1):
        if count % 1000 == 0:
            logger.info("job %s: verified %d of %d inputs", JOB, count, len(days))

        def refuse(reason: str) -> None:
            problems.setdefault(reason, []).append(day)

        if day not in listed:
            refuse("not listed in the manifest")
            continue
        line = listed[day]
        path = _raw_path(root, day, line)
        if not path.is_file():
            refuse("missing file")
            continue
        content = path.read_bytes()
        recorded = line["bytes"], line["sha256"]
        if (len(content), hashlib.sha256(content).hexdigest()) != recorded:
            refuse("size or SHA-256 do not match the manifest")
            continue
        try:
            mask = read_sst(path, day, content) != -999
        except Unfit as unfit:
            refuse(str(unfit))
            continue
        except (OSError, RuntimeError, ValueError, KeyError, IndexError, AttributeError):
            refuse("unreadable file")
            continue
        if sea is None:
            sea = mask
        if not np.array_equal(mask, sea):
            refuse(f"ocean mask differs from that of {found[0]['day']}")
            continue
        found.append(line)
    if problems:
        raise InputError(problems)
    return found


def _listed(root: Path, days: Sequence[date]) -> list[dict]:
    """The lines of ``days`` without their files, for the stage that reads no raw file."""
    listed = _manifest(root, days)
    unlisted = [day for day in days if day not in listed]
    if unlisted:
        raise InputError({"not listed in the manifest": unlisted})
    return [listed[day] for day in days]


def method_record() -> dict:
    """What decides the values of a stage 1 file besides its inputs and years."""
    return {
        "method_version": METHOD_VERSION,
        "method_revision": hm.METHOD_REVISION,
        "window_days": 2 * hm.WINDOW_HALF + 1,
        "percentile": hm.PERCENTILE,
        "interpolation": hm.INTERPOLATION,
        "feb29": hm.FEB29_RULE,
        "baseline_edges": hm.EDGE_RULE,
    }


def _inputs_key(baseline: str, doy: int, window: Sequence[date], sha: dict[date, str]) -> str:
    first, last = BASELINES[baseline]
    parts = [json.dumps(method_record(), sort_keys=True), baseline, f"{first}-{last}", str(doy)]
    parts += [f"{day} {sha[day]}" for day in window]
    return hashlib.sha256("\n".join(parts).encode("utf-8")).hexdigest()


def _npz(**arrays: np.ndarray) -> bytes:
    out = io.BytesIO()
    np.savez_compressed(out, **arrays)
    return out.getvalue()


def _write(path: Path, content: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_name(f".{path.name}.tmp")
    partial.write_bytes(content)
    os.replace(partial, path)


def _held(path: Path, key: str | None = None) -> tuple[np.ndarray, np.ndarray] | None:
    """``(mean, p90)`` of a file that reads whole and, with ``key``, was built from those
    inputs; else ``None``."""
    try:
        with np.load(path) as arrays:
            if key is not None and str(arrays["inputs"]) != key:
                return None
            return arrays["mean"], arrays["p90"]
    except (OSError, ValueError, KeyError, EOFError, zipfile.BadZipFile, zlib.error):
        return None


def _on_grid(values: np.ndarray, cells: np.ndarray, shape: tuple[int, ...]) -> np.ndarray:
    out = np.full(shape, np.nan, dtype=np.float32)
    out.flat[cells] = values
    return out


def build_unsmoothed(
    root: Path,
    baselines: Sequence[str] | None = None,
    *,
    doys: Sequence[int] | None = None,
    out: Path | None = None,
) -> int:
    """Stage 1, the baselines in one pass over the raw files; returns the files written.

    Every input of the baselines is verified first, whatever ``doys`` asks for. ``doys`` limits
    the days of year and ``out`` puts the files under another directory than ``root``."""
    baselines = tuple(BASELINES) if baselines is None else tuple(baselines)
    out = out or root
    days = sorted({day for baseline in baselines for day in baseline_days(baseline)})
    lines = {date.fromisoformat(line["day"]): line for line in verify_inputs(root, days)}
    sha = {day: line["sha256"] for day, line in lines.items()}

    def read(day: date) -> np.ndarray:
        return read_sst(_raw_path(root, day, lines[day]), day)

    first = read(days[0])
    shape, cells = first.shape, np.flatnonzero(first != -999)
    # One day of year's window shares all but one day a year with the next, so it is kept.
    held: dict[date, np.ndarray] = {}
    written = 0
    for doy in doys or range(1, hm.DAYS_OF_YEAR + 1):
        if doy == hm.FEB29:
            continue
        todo = []
        for baseline in baselines:
            window = hm.window_days(doy, *BASELINES[baseline])
            key = _inputs_key(baseline, doy, window, sha)
            path = method_dir(out, baseline) / "unsmoothed" / f"{doy:03d}.npz"
            if _held(path, key) is None:
                todo.append((window, key, path))
        if not todo:
            continue
        needed = sorted({day for window, _, _ in todo for day in window})
        held = {day: held[day] if day in held else read(day).ravel()[cells] for day in needed}
        stack = np.stack([held[day] for day in needed])
        row = {day: i for i, day in enumerate(needed)}
        for window, key, path in todo:
            rows = [row[day] for day in window]
            mean = np.empty(cells.size, dtype=np.float32)
            p90 = np.empty(cells.size, dtype=np.float32)
            for start in range(0, cells.size, CHUNK):
                block = slice(start, start + CHUNK)
                mean[block], p90[block] = hm.climatology(stack[rows, block] / 100.0)
            _write(
                path,
                _npz(
                    mean=_on_grid(mean, cells, shape),
                    p90=_on_grid(p90, cells, shape),
                    inputs=np.array(key),
                ),
            )
            written += 1
        logger.info("job %s: day of year %d done, %d files written", JOB, doy, written)
    return written


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _link(source: Path, target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    os.link(source, target)


def _smoothed(
    root: Path, baseline: str, width: int, lines: Sequence[dict]
) -> tuple[np.ndarray, np.ndarray, np.ndarray, tuple[int, ...]]:
    """``(mean, p90, cells, shape)`` of the 366 final curves on the ocean cells, from stage 1."""
    sha = {date.fromisoformat(line["day"]): line["sha256"] for line in lines}
    folder = method_dir(root, baseline)
    cells: np.ndarray | None = None
    stale = []
    for doy in range(1, hm.DAYS_OF_YEAR + 1):
        if doy == hm.FEB29:
            continue
        window = hm.window_days(doy, *BASELINES[baseline])
        arrays = _held(
            folder / "unsmoothed" / f"{doy:03d}.npz", _inputs_key(baseline, doy, window, sha)
        )
        if arrays is None:
            stale.append(doy)
            continue
        if cells is None:
            shape = arrays[0].shape
            cells = np.flatnonzero(np.isfinite(arrays[1]))
            mean = np.full((hm.DAYS_OF_YEAR, cells.size), np.nan, dtype=np.float32)
            p90 = mean.copy()
        mean[doy - 1], p90[doy - 1] = arrays[0].flat[cells], arrays[1].flat[cells]
    if stale:
        raise RuntimeError(
            f"stage 1 of {baseline} lacks {len(stale)} days of year built from these inputs, "
            f"the first {stale[0]}"
        )
    assert cells is not None

    for curve in (mean, p90):
        filled = hm.fill_feb29(curve)
        for start in range(0, cells.size, CHUNK):
            curve[:, start : start + CHUNK] = hm.smooth(filled[:, start : start + CHUNK], width)
    return mean, p90, cells, shape


def _write_set(root: Path, baseline: str, width: int) -> tuple[str, list[dict]]:
    """Stage 2's set, written aside, read back and renamed into place; returns its name and the
    values of its rows of ``ocean_climatology`` but for the time and the evidence. Changes
    nothing that a row or the baseline's manifest names."""
    lines = _listed(root, baseline_days(baseline))
    mean, p90, cells, shape = _smoothed(root, baseline, width, lines)
    folder = method_dir(root, baseline)
    staging = folder / "sets" / ".building"
    shutil.rmtree(staging, ignore_errors=True)

    files: dict[str, str] = {}
    for doy in range(1, hm.DAYS_OF_YEAR + 1):
        name = f"clim/{doy:03d}.npz"
        content = _npz(
            mean=_on_grid(mean[doy - 1], cells, shape), p90=_on_grid(p90[doy - 1], cells, shape)
        )
        _write(staging / name, content)
        files[name] = hashlib.sha256(content).hexdigest()
        if doy != hm.FEB29:
            name = f"unsmoothed/{doy:03d}.npz"
            _link(folder / name, staging / name)
            files[name] = _sha256(staging / name)
    broken = [name for name, sha in files.items() if _sha256(staging / name) != sha]
    if broken:
        raise RuntimeError(f"{len(broken)} files of {baseline} do not read back, {broken[0]} first")

    document = method_record() | {
        "climatology": baseline,
        "smooth_width": width,
        "files": files,
        "inputs": [{name: line[name] for name in _INPUT_FIELDS} for line in lines],
    }
    digest = hashlib.sha256(json.dumps(document, sort_keys=True).encode("utf-8")).hexdigest()
    set_name = f"w{width}-r{hm.METHOD_REVISION}-{digest[:12]}"
    document["set"] = set_name
    _write(staging / "manifest.json", (json.dumps(document, indent=1) + "\n").encode("utf-8"))

    target = folder / "sets" / set_name
    if target.exists():
        for name in [*files, "manifest.json"]:
            made, held = staging / name, target / name
            if not held.is_file() or held.read_bytes() != made.read_bytes():
                held.parent.mkdir(parents=True, exist_ok=True)
                os.replace(made, held)
        shutil.rmtree(staging)
    else:
        os.rename(staging, target)

    def named(name: str) -> str:
        return (target / name).relative_to(root).as_posix()

    rows = []
    for doy in range(1, hm.DAYS_OF_YEAR + 1):
        clim, unsmoothed = f"clim/{doy:03d}.npz", f"unsmoothed/{doy:03d}.npz"
        rows.append(
            {
                "doy": doy,
                "percentile": hm.PERCENTILE,
                "file_name": named(clim),
                "sha256": files[clim],
                "unsmoothed_file_name": None if doy == hm.FEB29 else named(unsmoothed),
                "unsmoothed_sha256": files.get(unsmoothed),
            }
        )
    return set_name, rows


def _publish(root: Path, baseline: str, set_name: str) -> None:
    folder = method_dir(root, baseline)
    content = (folder / "sets" / set_name / "manifest.json").read_bytes()
    current = folder / "manifest.json"
    if not current.is_file() or current.read_bytes() != content:
        _write(current, content)


def write_thresholds(root: Path, baseline: str, width: int = SMOOTH_WIDTH) -> list[dict]:
    """The files of stage 2 for one baseline and the switch of its ``manifest.json``, without the
    database; returns the values of its rows of ``ocean_climatology`` but for the time and the
    evidence."""
    set_name, rows = _write_set(root, baseline, width)
    _publish(root, baseline, set_name)
    return rows


def build_thresholds(root: Path, baseline: str, width: int = SMOOTH_WIDTH) -> int:
    """Stage 2 of one baseline: files, evidence, rows and then the baseline's manifest; returns
    the rows written, 0 when the rows are already as they would be."""
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import func, select
    from sqlalchemy.dialects.postgresql import insert

    from .tables import ocean_climatology, ocean_evidence

    set_name, rows = _write_set(root, baseline, width)
    manifest = method_dir(root, baseline) / "sets" / set_name / "manifest.json"
    content = manifest.read_bytes()
    inputs = json.loads(content)["inputs"]
    digest = hashlib.sha256(content).hexdigest()
    first, last = BASELINES[baseline]
    preliminary = any(line["state"] != "final" for line in inputs)
    t = ocean_climatology.c
    ours = (t.method_version == METHOD_VERSION) & (t.baseline == baseline)
    written = 0
    with rw_engine().begin() as conn:
        conn.execute(
            insert(ocean_evidence)
            .values(
                kind="observation",
                dataset_id=oisst.DATASET_ID,
                dataset_version="v02r01",
                dataset_doi=oisst.DATASET_DOI,
                variables="sst",
                file_name=manifest.name,
                source_url=oisst.BASE_URL,
                product_state="preliminary" if preliminary else "final",
                # The newest of the inputs' own times: nothing was retrieved to build this.
                retrieved_at=max(datetime.fromisoformat(line["retrieved_at"]) for line in inputs),
                size_bytes=len(content),
                sha256=digest,
                period_start=date(first, 1, 1),
                period_end=date(last, 12, 31),
                method_version=METHOD_VERSION,
                climatology=baseline,
            )
            .on_conflict_do_nothing(constraint="ocean_evidence_file_sha")
        )
        evidence_id = conn.execute(
            select(ocean_evidence.c.id)
            .where(ocean_evidence.c.file_name == manifest.name)
            .where(ocean_evidence.c.sha256 == digest)
        ).scalar_one()
        for values in rows:
            values["evidence_id"] = evidence_id
        names = tuple(rows[0])
        held = conn.execute(select(*(t[n] for n in names)).where(ours).order_by(t.doy))
        if [dict(row._mapping) for row in held] != rows:
            conn.execute(ocean_climatology.delete().where(ours))
            conn.execute(
                ocean_climatology.insert().values(built_at=func.now()),
                [{"method_version": METHOD_VERSION, "baseline": baseline, **v} for v in rows],
            )
            written = len(rows)
    _publish(root, baseline, set_name)
    return written


def check(root: Path, baseline: str) -> dict:
    """The invariants of a built baseline over the whole grid; builds nothing.

    ``failures`` names each file that is not to be trusted: a stage 1 file not built from the
    inputs and method of now, in ``unsmoothed/`` or in the current set, and a file of the set that
    is absent or does not match the checksum the set's manifest records. Such a file is left out
    of the figures below. ``missing`` counts the values absent on an ocean cell: any is a fault.
    ``p90_below_mean`` counts the cells and days of year with the threshold under the mean, which
    samples can produce: where fewer than one in ten lie above a floor, as beside sea ice.
    ``exceedance`` is, over the ocean cells, the distribution of the share of each cell's baseline
    days (29 February left out) above its unsmoothed threshold, ``None`` with no day counted."""
    days = baseline_days(baseline)
    lines = {date.fromisoformat(line["day"]): line for line in verify_inputs(root, days)}
    sha = {day: line["sha256"] for day, line in lines.items()}
    folder = method_dir(root, baseline)
    current = folder / "manifest.json"
    if not current.is_file():
        raise RuntimeError(f"{baseline} is not built")
    document = json.loads(current.read_bytes())
    made = folder / "sets" / document["set"]
    of_doy: dict[int, list[date]] = {}
    for day in days:
        of_doy.setdefault(hm.day_of_year(day), []).append(day)
    first = read_sst(_raw_path(root, days[0], lines[days[0]]), days[0])
    cells = np.flatnonzero(first != -999)
    above = np.zeros(cells.size, dtype=np.int32)
    counted = missing = below = 0
    shortfall = 0.0
    failures: list[str] = []
    for doy in range(1, hm.DAYS_OF_YEAR + 1):
        stages = ["clim"] if doy == hm.FEB29 else ["unsmoothed", "clim"]
        key = None
        if doy != hm.FEB29:
            key = _inputs_key(baseline, doy, hm.window_days(doy, *BASELINES[baseline]), sha)
            if _held(folder / "unsmoothed" / f"{doy:03d}.npz", key) is None:
                failures.append(f"unsmoothed/{doy:03d}.npz: stale or unreadable")
        for stage in stages:
            name = f"{stage}/{doy:03d}.npz"
            path = made / name
            if not path.is_file() or _sha256(path) != document["files"].get(name):
                failures.append(f"{made.name}/{name}: absent or not its checksum")
                continue
            arrays = _held(path, key if stage == "unsmoothed" else None)
            if arrays is None:
                failures.append(f"{made.name}/{name}: stale or unreadable")
                continue
            mean, p90 = (values.flat[cells] for values in arrays)
            missing += int(np.isnan(mean).sum() + np.isnan(p90).sum())
            below += int((p90 < mean).sum())
            shortfall = max(shortfall, float(np.nan_to_num(mean - p90).max()))
            if stage != "unsmoothed":
                continue
            for day in of_doy.get(doy, []):
                sst = read_sst(_raw_path(root, day, lines[day]), day).ravel()[cells]
                above += hm.exceeds(sst / 100.0, p90)
                counted += 1
    exceedance = None
    if counted:
        share = above / counted
        points = {"min": 0.0, "p01": 0.01, "p10": 0.1, "median": 0.5, "p90": 0.9, "p99": 0.99}
        points["max"] = 1.0
        exceedance = {name: float(np.quantile(share, q)) for name, q in points.items()}
        exceedance["mean"] = float(share.mean())
    return {
        "baseline": baseline,
        "ocean_cells": int(cells.size),
        "days_counted": counted,
        "failures": failures,
        "missing": missing,
        "p90_below_mean": below,
        "largest_shortfall": shortfall,
        "exceedance": exceedance,
    }


def small_gaps(folder: Path, below: float) -> dict[int, dict[str, int]]:
    """For each day of year with a file in ``folder`` (a set's ``clim``, or an ``unsmoothed``),
    how many ocean cells have ``p90 - mean`` under ``below``, and of those how many have none
    above zero, which ``heatwave_method.category`` holds at 1. Reports; changes no rule."""
    out = {}
    for path in sorted(folder.glob("[0-9][0-9][0-9].npz")):
        with np.load(path) as arrays:
            gap = arrays["p90"].astype(np.float64) - arrays["mean"]
        gap = gap[np.isfinite(gap)]
        out[int(path.stem)] = {
            "ocean_cells": int(gap.size),
            "below": int((gap < below).sum()),
            "not_positive": int((gap <= 0).sum()),
        }
    return out


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper heatwave-climatology")
    p.add_argument("--baseline", choices=tuple(BASELINES), help="both when left out")
    p.add_argument("--check", action="store_true", help="check what is built; build nothing")
    ns = p.parse_args(list(argv))
    ns.command = "heatwave-climatology"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    root = oisst.data_dir()
    baselines = [args.baseline] if args.baseline else list(BASELINES)

    def work(_: date) -> int:
        build_unsmoothed(root, baselines)
        return sum(build_thresholds(root, baseline) for baseline in baselines)

    try:
        if args.check:
            found = [check(root, baseline) for baseline in baselines]
            for result in found:
                print(json.dumps(result))
            return 1 if any(result["missing"] or result["failures"] for result in found) else 0
        job = runs.Job(name=JOB, dataset_id=oisst.DATASET_ID, work=work, max_attempts=1)
        newest = date(max(BASELINES[baseline][1] for baseline in baselines), 12, 31)
        done = runs.run(job, [newest])
    except RuntimeError as exc:  # InputError among them: its message names the days
        log.error("%s", exc)
        return 1
    except Exception as exc:
        log.error("%s: %s", JOB, type(exc).__name__)
        return 1
    if done is None:
        log.error("%s is held by another process", JOB)
        return 1
    print(json.dumps({"baselines": baselines, "rows": done[1]}))
    return 0
