"""The thresholds of each baseline, built in two stages, and the command
``heatwave-climatology``.

Under ``$OCEAN_DATA_DIR/heatwave/{method_version}/{baseline}/``, on the grid of the raw files:

- ``unsmoothed/{doy:03d}.npz``: stage 1, ``mean`` and ``p90`` as float32 from the raw files, with
  ``inputs``, a digest of the SHA-256 of the files of the window. None for day 60.
- ``clim/{doy:03d}.npz``: stage 2, the same two after ``heatwave_method.fill_feb29`` and
  ``smooth``, all 366.
- ``manifest.json``: the method's numbers and every input's name, URL, size, SHA-256, product state
  and retrieval time, from the fetch's own manifest.

Each file is written whole or not at all, and a stopped stage 1 passes over the files already
written from the same inputs. Stage 2 reads no raw file, so another width or 29 February rule runs
it alone. It writes the rows of ``ocean_climatology``, file names relative to
``$OCEAN_DATA_DIR``, and one ``ocean_evidence`` row per baseline: kind ``observation``, file
``manifest.json``, with ``period_start``, ``period_end``, ``method_version`` and ``climatology``.
No raw file is deleted or rewritten.
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import logging
import os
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
_INPUT_FIELDS = ("day", "file", "url", "bytes", "sha256", "state", "retrieved_at")


class InputError(RuntimeError):
    """Inputs that are not as the fetch's manifest records them. ``days`` names them all."""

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


def _manifest(root: Path) -> dict[date, list[dict]]:
    """The fetch's lines by day, a final file before a preliminary one, the newest first."""
    out: dict[date, list[dict]] = {}
    text = (root / "raw" / "oisst" / "baseline-manifest.jsonl").read_text(encoding="utf-8")
    for row in reversed(text.splitlines()):
        try:
            line = json.loads(row)
            day = date.fromisoformat(line["day"])
        except (ValueError, KeyError, TypeError):
            continue  # a line cut short lists no day, so its day is refused as not listed
        out.setdefault(day, []).append(line)
    for lines in out.values():
        lines.sort(key=lambda line: line["state"] != "final")
    return out


def _raw_path(root: Path, day: date, name: str) -> Path:
    return root / "raw" / "oisst" / f"{day:%Y%m}" / name


def _sst(source: Path, content: bytes | None = None) -> np.ndarray:
    """The file's ``sst`` as it is packed: int16 hundredths, -999 on land."""
    import netCDF4

    with netCDF4.Dataset(str(source), memory=content) as ds:
        variable = ds.variables["sst"]
        variable.set_auto_maskandscale(False)
        packing = (
            variable.dtype == np.int16
            and variable.getncattr("_FillValue") == -999
            and np.isclose(variable.getncattr("scale_factor"), 0.01)
            and getattr(variable, "add_offset", 0) == 0
        )
        if not packing:
            raise ValueError(f"{source.name}: sst is not int16 hundredths with fill -999")
        return np.asarray(variable[0, 0])


def verify_inputs(root: Path, days: Sequence[date]) -> list[dict]:
    """The manifest lines of ``days``, after checking that each file is there with that size and
    SHA-256 and that every file has the same ocean mask. Raises ``InputError``, naming every day
    that does not; a missing day is never skipped."""
    listed = _manifest(root)
    found: list[dict] = []
    problems: dict[str, list[date]] = {}
    sea: np.ndarray | None = None
    for count, day in enumerate(days, 1):
        if count % 1000 == 0:
            logger.info("job %s: verified %d of %d inputs", JOB, count, len(days))
        reason = "not listed in the manifest"
        for line in listed.get(day, []):
            path = _raw_path(root, day, line["file"])
            if not path.is_file():
                reason = "missing file"
                continue
            content = path.read_bytes()
            recorded = line["bytes"], line["sha256"]
            if (len(content), hashlib.sha256(content).hexdigest()) != recorded:
                reason = "size or SHA-256 do not match the manifest"
                continue
            try:
                mask = _sst(path, content) != -999
            except (OSError, RuntimeError, ValueError, KeyError, IndexError, AttributeError):
                reason = "unreadable file"
                continue
            if sea is None:
                sea = mask
            if not np.array_equal(mask, sea):
                reason = f"ocean mask differs from that of {found[0]['day']}"
                continue
            found.append(line)
            break
        else:
            problems.setdefault(reason, []).append(day)
    if problems:
        raise InputError(problems)
    return found


def _listed(root: Path, days: Sequence[date]) -> list[dict]:
    """The lines of ``days`` without their files, for the stage that reads no raw file."""
    listed = _manifest(root)
    unlisted = [day for day in days if day not in listed]
    if unlisted:
        raise InputError({"not listed in the manifest": unlisted})
    return [listed[day][0] for day in days]


def _inputs_key(baseline: str, doy: int, window: Sequence[date], sha: dict[date, str]) -> str:
    parts = [METHOD_VERSION, baseline, str(doy)] + [f"{day} {sha[day]}" for day in window]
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
        return _sst(_raw_path(root, day, lines[day]["file"]))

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


def write_thresholds(root: Path, baseline: str, width: int = SMOOTH_WIDTH) -> list[dict]:
    """The files of stage 2 for one baseline, from stage 1's; returns the values of its rows of
    ``ocean_climatology`` but for the time and the evidence."""
    lines = _listed(root, baseline_days(baseline))
    sha = {date.fromisoformat(line["day"]): line["sha256"] for line in lines}
    folder = method_dir(root, baseline)
    doys = [doy for doy in range(1, hm.DAYS_OF_YEAR + 1) if doy != hm.FEB29]
    cells: np.ndarray | None = None
    stale = []
    for at, doy in enumerate(doys):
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

    rows = []
    for doy in range(1, hm.DAYS_OF_YEAR + 1):
        path = folder / "clim" / f"{doy:03d}.npz"
        content = _npz(
            mean=_on_grid(mean[doy - 1], cells, shape), p90=_on_grid(p90[doy - 1], cells, shape)
        )
        if not path.is_file() or path.read_bytes() != content:
            _write(path, content)
        unsmoothed = None if doy == hm.FEB29 else folder / "unsmoothed" / f"{doy:03d}.npz"
        rows.append(
            {
                "doy": doy,
                "percentile": hm.PERCENTILE,
                "file_name": path.relative_to(root).as_posix(),
                "sha256": hashlib.sha256(content).hexdigest(),
                "unsmoothed_file_name": unsmoothed and unsmoothed.relative_to(root).as_posix(),
                "unsmoothed_sha256": unsmoothed
                and hashlib.sha256(unsmoothed.read_bytes()).hexdigest(),
            }
        )
    document = {
        "method_version": METHOD_VERSION,
        "climatology": baseline,
        "window_days": 2 * hm.WINDOW_HALF + 1,
        "percentile": hm.PERCENTILE,
        "smooth_width": width,
        "inputs": [{name: line[name] for name in _INPUT_FIELDS} for line in lines],
    }
    _write(folder / "manifest.json", (json.dumps(document, indent=1) + "\n").encode("utf-8"))
    return rows


def build_thresholds(root: Path, baseline: str, width: int = SMOOTH_WIDTH) -> int:
    """Stage 2 of one baseline: files, evidence and rows; returns the rows written, 0 when the
    files and rows are already as they would be."""
    from podcast_scraper.db.engines import rw_engine
    from sqlalchemy import func, select
    from sqlalchemy.dialects.postgresql import insert

    from .tables import ocean_climatology, ocean_evidence

    rows = write_thresholds(root, baseline, width)
    manifest = method_dir(root, baseline) / "manifest.json"
    content = manifest.read_bytes()
    inputs = json.loads(content)["inputs"]
    digest = hashlib.sha256(content).hexdigest()
    first, last = BASELINES[baseline]
    preliminary = any(line["state"] != "final" for line in inputs)
    t = ocean_climatology.c
    ours = (t.method_version == METHOD_VERSION) & (t.baseline == baseline)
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
        if [dict(row._mapping) for row in held] == rows:
            return 0
        conn.execute(ocean_climatology.delete().where(ours))
        conn.execute(
            ocean_climatology.insert().values(built_at=func.now()),
            [{"method_version": METHOD_VERSION, "baseline": baseline, **v} for v in rows],
        )
    return len(rows)


def check(root: Path, baseline: str) -> dict:
    """The invariants of a built baseline over the whole grid; builds nothing.

    ``missing`` counts the values absent on an ocean cell in all files of both stages: any is a
    fault. ``p90_below_mean`` counts the cells and days of year with the threshold under the mean,
    which samples can produce: where fewer than one in ten lie above a floor, as beside sea ice.
    ``exceedance`` is, over the ocean cells, the distribution of the share of each cell's baseline
    days (29 February left out) above its unsmoothed threshold."""
    days = baseline_days(baseline)
    lines = {date.fromisoformat(line["day"]): line for line in verify_inputs(root, days)}
    folder = method_dir(root, baseline)
    of_doy: dict[int, list[date]] = {}
    for day in days:
        of_doy.setdefault(hm.day_of_year(day), []).append(day)
    first = _sst(_raw_path(root, days[0], lines[days[0]]["file"]))
    cells = np.flatnonzero(first != -999)
    above = np.zeros(cells.size, dtype=np.int32)
    counted = missing = below = 0
    shortfall = 0.0
    for doy in range(1, hm.DAYS_OF_YEAR + 1):
        stages = ["clim"] if doy == hm.FEB29 else ["unsmoothed", "clim"]
        for stage in stages:
            arrays = _held(folder / stage / f"{doy:03d}.npz")
            if arrays is None:
                raise RuntimeError(f"{stage}/{doy:03d}.npz of {baseline} is not built")
            mean, p90 = (values.flat[cells] for values in arrays)
            missing += int(np.isnan(mean).sum() + np.isnan(p90).sum())
            below += int((p90 < mean).sum())
            shortfall = max(shortfall, float(np.nan_to_num(mean - p90).max()))
            if stage != "unsmoothed":
                continue
            for day in of_doy.get(doy, []):
                sst = _sst(_raw_path(root, day, lines[day]["file"])).ravel()[cells]
                above += hm.exceeds(sst / 100.0, p90)
                counted += 1
    share = above / counted
    points = {"min": 0.0, "p01": 0.01, "p10": 0.1, "median": 0.5, "p90": 0.9, "p99": 0.99}
    points["max"] = 1.0
    exceedance = {name: float(np.quantile(share, q)) for name, q in points.items()}
    exceedance["mean"] = float(share.mean())
    return {
        "baseline": baseline,
        "ocean_cells": int(cells.size),
        "days_counted": counted,
        "missing": missing,
        "p90_below_mean": below,
        "largest_shortfall": shortfall,
        "exceedance": exceedance,
    }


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
            return 1 if any(result["missing"] for result in found) else 0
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
