"""What the data products share (RFC-023): a bundle named by the digest of its inputs and method,
recorded with its evidence, the pointer moved last, and read only where it is of the reader's files
and method."""

from __future__ import annotations

import argparse
import hashlib
import json
import logging
from dataclasses import dataclass
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Callable, Sequence

from . import dayfile, interactive_build as built, oisst, runs


class CheckFailed(ValueError):
    """A bundle that must not be published."""


@dataclass(frozen=True)
class Published:
    rev: str
    folder: Path
    manifest: bytes
    data: dict

    def said(self) -> dict:
        return json.loads(self.manifest)


def current(out: Path, product: str) -> Published | None:
    """The bundle that ``current.json`` names, or nothing."""
    try:
        rev = json.loads((out / product / "current.json").read_bytes())["rev"]
    except FileNotFoundError:
        return None
    folder = out / product / rev
    return Published(
        rev,
        folder,
        (folder / "manifest.json").read_bytes(),
        json.loads((folder / "data.json").read_bytes()),
    )


def files_key(held: dict[date, built.Input], days: Sequence[date]) -> str:
    """The digest of the daily files of ``days``."""
    lines = "".join(f"{day.isoformat()} {held[day].sha256}\n" for day in days)
    return hashlib.sha256(lines.encode("utf-8")).hexdigest()


def method_of(method: dict) -> dict:
    """A method record as a manifest holds it."""
    return json.loads(json.dumps(method))


def of_files(out: Path, product: str, method: dict, held: Sequence[built.Input]) -> Published:
    """The current bundle, for a reader of ``held``: of this method and, from its own first day on,
    of these files."""
    found = current(out, product)
    again = f"run {product}"
    if found is None:
        raise LookupError(f"no {product} bundle; {again}")
    said = found.said()
    if said["method"] != method_of(method):
        raise LookupError(f"the {product} bundle is of another method; {again}")
    of = {line["day"]: line["sha256"] for line in said["inputs"]}
    first = min(of)
    other = [
        i.day for i in held if i.day.isoformat() >= first and of.get(i.day.isoformat()) != i.sha256
    ]
    if other:
        raise LookupError(f"the {product} bundle is not of the file of {other[0]}; {again}")
    return found


def write(
    out: Path,
    product: str,
    method: dict,
    held: Sequence[built.Input],
    data: dict,
    files: dict[str, bytes] | None = None,
    extra: dict | None = None,
) -> built.Bundle:
    """The bundle of ``held`` under its revision; nothing is named as current here. ``extra`` is
    what the manifest names besides the daily files."""
    record_of = {
        "product": product,
        "method": method,
        "inputs": [
            {"day": i.day.isoformat(), "file": i.path.name, "sha256": i.sha256, "state": i.state}
            for i in held
        ],
    } | (extra or {})
    manifest = (json.dumps(record_of, indent=1) + "\n").encode("utf-8")
    rev = hashlib.sha256(manifest).hexdigest()[:16]
    folder = out / product / rev
    folder.mkdir(parents=True, exist_ok=True)
    for name, body in (files or {}).items():
        dayfile._publish(folder, name, body)
    said = {"id": product} | data
    body = json.dumps(said, separators=(",", ":"), allow_nan=False).encode("utf-8")
    dayfile._publish(folder, "data.json", body)
    dayfile._publish(folder, "manifest.json", manifest)
    return built.Bundle(product, rev, folder, manifest, list(held))


def parser(command: str) -> Callable:
    def parse(argv: Sequence[str]) -> argparse.Namespace:
        ns = argparse.ArgumentParser(prog=f"podcast_scraper {command}").parse_args(list(argv))
        ns.command = command
        return ns

    return parse


def run(
    command: str,
    log: logging.Logger,
    build: Callable[[Path, date], built.Bundle],
    baseline: str | None = None,
    record: Callable | None = None,
    dataset_id: str = oisst.DATASET_ID,
) -> int:
    """One run of a product's command under its lock: built from the data directory through the
    day of the run, recorded and named as current."""
    from podcast_scraper.db.engines import rw_engine

    root = oisst.data_dir()
    out = built.bundles_dir(root)

    def work(day: date) -> int:
        made = build(root, day)
        with rw_engine().begin() as conn:
            if record is None:
                evidence_id = built.record(conn, made, baseline)
            else:
                evidence_id = record(conn, made)
        built.point(out, made, evidence_id)
        built.prune(out / made.id, made.rev)
        log.info("%s: %s, %d days", command, made.rev, len(made.held))
        return len(made.held)

    once = runs.Job(name=command, dataset_id=dataset_id, work=work, max_attempts=1)
    try:
        ran = runs.run(once, [datetime.now(timezone.utc).date()])
    except (LookupError, ValueError, OSError) as exc:
        log.error("%s: %s", command, exc)
        return 1
    if ran is None:
        log.info("%s: another process is running it", command)
    return 0
