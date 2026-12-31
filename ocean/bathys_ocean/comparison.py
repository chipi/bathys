"""The comparison record (RFC-023) and the command ``comparison-record``: what Pulse and the two
figures show of 1982 to 2019, built once from the raw daily files. No product's history reaches
back there.

``{data}/comparison/{rev}/`` holds ``data.json`` (the daily temperature of the band, the
Mediterranean and the Coral Sea box, the daily anomaly off Peru and the daily share of the ocean in
a marine heatwave against 1982 to 2011), ``frames-{year}.bin.gz`` (the weekly map frames of 1997
and 1998), ``manifest.json`` and ``files.json`` (the SHA-256 of the others). ``current.json`` names
the revision and its evidence record.

The revision is the digest of the manifest: every input file's SHA-256, the method versions, the
threshold set and the areas. The values are worked out by the code the figures and Pulse use.
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import logging
from dataclasses import asdict, dataclass
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Callable, Sequence

import numpy as np

from . import (
    cells,
    climatology,
    dayfile,
    interactive_build as built,
    named_areas,
    oisst,
    pulse_build,
    runs,
    series,
)

ID = "comparison"
#: How a fact that comes from the record names it.
SOURCE = "comparison record, 1982 to 2019"
JOB = "oisst.comparison"
FIRST = built.FIRST_DAY
LAST = date(2019, 12, 31)
#: The share of a day depends on the days around it, so LAST's year is judged with these too.
READ_TO = date(2020, 1, 30)
#: The years of the weekly map frames.
EDITION = (1997, 1998)
TEMPERATURES = ("ocean", "med", "coral")
#: The range each series must lie in, in degrees, the share in per cent.
RANGES = {
    "ocean": (10, 30),
    "med": (10, 32),
    "coral": (15, 35),
    "peru": (-10, 10),
    "share": (0, 100),
}

Read = Callable[[Path, str], np.ndarray]


class CheckFailed(ValueError):
    """A record that must not be published or read."""


class Moved(LookupError):
    """The record was built under another method than the one that would read it."""


@dataclass(frozen=True)
class Record:
    rev: str
    data: dict
    folder: Path

    def series(self, name: str) -> dict[date, float]:
        """A series of the record by day: a temperature, ``peru`` or ``share``."""
        values = self.data["share"] if name == "share" else self.data["series"][name]
        return {date.fromisoformat(d): v for d, v in zip(self.data["dates"], values)}


def folder(root: Path) -> Path:
    return root / ID


def _frames_map() -> built.Map:
    shown = built.FIGURES["el-nino-peru"].map
    return built.Map(shown.west, shown.south, shown.east, shown.north, (EDITION,))


def method(thr: cells.Thresholds) -> dict:
    """What a value of the record depends on besides its files."""
    return {
        "version": built.METHOD_VERSION,
        "heatwaves": climatology.METHOD_VERSION,
        "thresholds": thr.evidence_name,
        "baseline": pulse_build.BASELINE,
        "areas": named_areas.definitions((*TEMPERATURES, "peru")),
        "map": asdict(_frames_map())
        | {
            "smoothing-cells": built.SMOOTHING,
            "cells-per-source-cell": built.FINE,
            "cool-edges": list(built.COOL_EDGES),
            "warm-edges": list(built.WARM_EDGES),
        },
    }


def _manifest(held: Sequence[built.Input], thr: cells.Thresholds) -> bytes:
    record_of = {
        "product": ID,
        "method": method(thr),
        "inputs": [
            {"day": i.day.isoformat(), "file": i.path.name, "sha256": i.sha256, "state": i.state}
            for i in held
        ],
    }
    return (json.dumps(record_of, indent=1) + "\n").encode("utf-8")


def _inputs(root: Path) -> list[built.Input]:
    held = built.inputs(root, READ_TO, 1)
    if [i.day for i in held] != cells.day_list(FIRST, READ_TO):
        raise CheckFailed(f"the days are not all held from {FIRST} to {READ_TO}")
    early = [i.day for i in held if i.state != "final"]
    if early:
        raise CheckFailed(f"{len(early)} day(s) are preliminary, the first {early[0]}")
    return held


def _values(root: Path, held: list[built.Input], thr: cells.Thresholds, read: Read) -> tuple:
    """``(data, frames)``."""
    span = [i for i in held if i.day <= LAST]
    newest = np.isfinite(read(span[-1].path, "sst"))
    sea = int((newest & named_areas.BAND.rows(built.LAT)[:, None]).sum())
    if sea != series.SEA_CELLS:
        raise CheckFailed(f"the band holds {sea} sea cells, not {series.SEA_CELLS}")

    found, _, _ = built.series_of(span, "sst", TEMPERATURES, read)
    peru, _, _ = built.series_of(span, "anom", ("peru",), read)
    box = _frames_map()
    weeks = [
        i
        for i in span
        if (i.day - built.FIRST_DAY).days % built.FIGURES["el-nino-peru"].step == 0
        and EDITION[0] <= i.day.year <= EDITION[1]
    ]
    _, frames, drawn = built.series_of(weeks, "anom", (), read, box)

    by_day = {i.day: i for i in held}
    shares: dict[str, float] = {}
    for year in range(FIRST.year, LAST.year + 1):
        shares |= pulse_build.year_shares(root, by_day, year, thr)

    dates = [i.day.isoformat() for i in span]
    data = {
        "id": ID,
        "first": dates[0],
        "last": dates[-1],
        "dates": dates,
        "series": found | peru,
        "share": [shares.get(day) for day in dates],
        "map": built.map_of(box, frames, drawn),
    }
    _check_values(data)
    return data, frames


def _check_values(data: dict) -> None:
    for name, values in (*data["series"].items(), ("share", data["share"])):
        if any(v is None for v in values):
            raise CheckFailed(f"{name} holds no value on some day")
        low, high = RANGES[name]
        outside = [v for v in values if not low <= v <= high]
        if outside:
            raise CheckFailed(f"{name} holds {outside[0]}, outside {low} to {high}")


def build(root: Path, out: Path, *, read: Read | None = None) -> built.Bundle:
    """The record from the files under ``root``, written under ``out``. Where the current one was
    built from the same inputs under the same method it is returned as it stands."""
    read = read or built.read_field
    held = _inputs(root)
    thr = cells.thresholds(root, pulse_build.BASELINE)
    manifest = _manifest(held, thr)
    rev = hashlib.sha256(manifest).hexdigest()[:16]
    span = [i for i in held if i.day <= LAST]
    made = built.Bundle(ID, rev, folder(out) / rev, manifest, span)
    if _current(out) == rev and (made.folder / "files.json").is_file():
        return made

    climatology.verify_inputs(root, [i.day for i in held])
    data, frames = _values(root, held, thr, read)
    made.folder.mkdir(parents=True, exist_ok=True)
    built.write_frames(made.folder, frames)
    body = json.dumps(data, separators=(",", ":"), allow_nan=False).encode("utf-8")
    dayfile._publish(made.folder, "data.json", body)
    dayfile._publish(made.folder, "manifest.json", manifest)
    files = {
        path.name: hashlib.sha256(path.read_bytes()).hexdigest()
        for path in sorted(made.folder.iterdir())
        if path.name != "files.json"
    }
    dayfile._publish(made.folder, "files.json", json.dumps(files).encode("utf-8"))
    return made


def _current(out: Path) -> str | None:
    try:
        return json.loads((folder(out) / "current.json").read_bytes())["rev"]
    except FileNotFoundError:
        return None


def load(root: Path) -> Record:
    """The current record, for a reader: each file as it was written, and the method this one."""
    rev = _current(root)
    if rev is None:
        raise LookupError("no comparison record; run comparison-record")
    held = folder(root) / rev
    for name, sha in json.loads((held / "files.json").read_bytes()).items():
        if hashlib.sha256((held / name).read_bytes()).hexdigest() != sha:
            raise CheckFailed(f"{name} of the record {rev} is not its checksum")
    said = json.loads((held / "manifest.json").read_bytes())["method"]
    # Through JSON, as the manifest holds it.
    wanted = json.loads(json.dumps(method(cells.thresholds(root, pulse_build.BASELINE))))
    differs = sorted(k for k in {*said, *wanted} if said.get(k) != wanted.get(k))
    if differs:
        raise Moved(f"the record {rev} is of another {', '.join(differs)}; run comparison-record")
    return Record(rev, json.loads((held / "data.json").read_bytes()), held)


@dataclass(frozen=True)
class Beside:
    """What a figure takes: the record's days before the product's history, then the product's."""

    rev: str
    product: str
    comparison: str
    series: dict[str, dict[date, float]]
    frames: dict[date, np.ndarray]
    #: Each series' mean by year, as the temperature holds them; ``None`` for a map.
    means: dict | None = None


def frames(record: Record) -> dict[date, np.ndarray]:
    """The record's weekly map frames by day."""
    out: dict[date, np.ndarray] = {}
    rows, columns = record.data["map"]["rows"], record.data["map"]["columns"]
    for year, days in record.data["map"]["frames"].items():
        body = gzip.decompress((record.folder / f"frames-{year}.bin.gz").read_bytes())
        stack = np.frombuffer(body, np.uint8).reshape(len(days), rows, columns)
        out |= {date.fromisoformat(day): frame for day, frame in zip(days, stack)}
    return out


def beside(record: Record, known, names: Sequence[str], framed: bool = False) -> Beside:
    """``known`` (what a product holds) with the record's days before it, for the series
    ``names`` and, where ``framed``, the frames."""
    series_of = {name: record.series(name) | known.series[name] for name in names}
    held = frames(record) | getattr(known, "frames", {}) if framed else {}
    years = getattr(known, "years", None)
    return Beside(
        known.rev, known.product, record.rev, series_of, held, years["means"] if years else None
    )


def without(product: str) -> str:
    """The refusal where a product was built before the record was held."""
    return (
        f"{product} was built without the comparison record; run comparison-record, then {product}"
    )


def reading(root: Path) -> Record | None:
    """The record for a reader that can do without it: ``None`` where it is not held, or is not one
    ``load`` takes, so that what it would have said is left out rather than wrong."""
    try:
        return load(root)
    except (LookupError, OSError, ValueError) as exc:
        logging.getLogger(__name__).warning("the comparison record is not read: %s", exc)
        return None


def check(root: Path) -> dict:
    """The current record as ``load`` takes it, and the days whose listed files are no longer the
    ones it was built from."""
    record = load(root)
    said = json.loads((record.folder / "manifest.json").read_bytes())["inputs"]
    now = {i.day.isoformat(): i.sha256 for i in built.inputs(root, READ_TO, 1)}
    changed = [i["day"] for i in said if now.get(i["day"]) != i["sha256"]]
    return {"rev": record.rev, "changed": changed}


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper comparison-record")
    p.add_argument("--check", action="store_true", help="check the record that is held")
    ns = p.parse_args(list(argv))
    ns.command = "comparison-record"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    from podcast_scraper.db.engines import rw_engine

    root = oisst.data_dir()
    failures = (LookupError, ValueError, OSError, climatology.InputError)
    if args.check:
        try:
            found = check(root)
        except failures as exc:
            log.error("comparison-record: %s", exc)
            return 1
        print(json.dumps(found))
        return 1 if found["changed"] else 0

    def work(_: date) -> int:
        made = build(root, root)
        with rw_engine().begin() as conn:
            evidence_id = built.record(conn, made)
        built.point(root, made, evidence_id)
        built.prune(folder(root), made.rev)
        print(json.dumps({"rev": made.rev, "days": len(made.held)}))
        return len(made.held)

    job = runs.Job(name=JOB, dataset_id=oisst.DATASET_ID, work=work, max_attempts=1)
    try:
        ran = runs.run(job, [datetime.now(timezone.utc).date()])
    except failures as exc:
        log.error("comparison-record: %s", exc)
        return 1
    if ran is None:
        log.info("comparison-record: another process is running it")
    return 0
