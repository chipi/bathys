"""The thresholds of each baseline, built in two stages, and the command
``heatwave-climatology``. Not built: these are its signatures.

Under ``$OCEAN_DATA_DIR/heatwave/{method_version}/{baseline}/``, on the whole 720 by 1440 grid:

- ``unsmoothed/{doy:03d}.npz``: stage 1, ``mean`` and ``p90`` as float32 from the raw files. None
  for day 60.
- ``clim/{doy:03d}.npz``: stage 2, the same two after ``heatwave_method.fill_feb29`` and
  ``smooth``, all 366.
- ``manifest.json``: every input's name, URL, size, SHA-256, product state and retrieval time, from
  the fetch's own manifest.

Each file is written whole or not at all, and a stopped stage 1 passes over the files already
written. Stage 2 is cheap: another width or 29 February rule runs it alone. It writes the rows of
``ocean_climatology``, file names relative to ``$OCEAN_DATA_DIR``, and one ``ocean_evidence`` row
per baseline: kind ``observation``, file ``manifest.json``, with ``period_start``, ``period_end``,
``method_version`` and ``climatology``. No raw file is deleted or rewritten.
"""

from __future__ import annotations

import argparse
import logging
from datetime import date
from pathlib import Path
from typing import Sequence

JOB = "heatwave.climatology"
#: A draft until the method's ADR is accepted: an issued version is never rewritten (RFC-014).
METHOD_VERSION = "hobday2016-v1-draft"
BASELINES = {"1982-2011": (1982, 2011), "1991-2020": (1991, 2020)}
#: This job's choice for ``heatwave_method.smooth``, as the reference implementation.
SMOOTH_WIDTH = 31


def verify_inputs(root: Path, days: Sequence[date]) -> list[dict]:
    """The manifest lines of ``days``, after checking that each file is there with that size and
    SHA-256 and that every file has the same ocean mask. Raises on the first that does not; a
    missing day is never skipped."""
    raise NotImplementedError


def build_unsmoothed(root: Path, baselines: Sequence[str] = tuple(BASELINES)) -> int:
    """Stage 1, both baselines in one pass over the raw files; returns the files written."""
    raise NotImplementedError


def build_thresholds(root: Path, baseline: str, width: int = SMOOTH_WIDTH) -> int:
    """Stage 2 of one baseline: files, evidence and rows; returns the rows written, 0 when the
    files and rows are already as they would be."""
    raise NotImplementedError


def check(root: Path, baseline: str, cells: int = 20) -> float:
    """Recompute the unsmoothed values of ``cells`` ocean cells from the raw files and return the
    largest difference from the stored ones."""
    raise NotImplementedError


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper heatwave-climatology")
    p.add_argument("--baseline", choices=tuple(BASELINES), help="both when left out")
    p.add_argument("--check", action="store_true", help="recompute some cells and compare")
    ns = p.parse_args(list(argv))
    ns.command = "heatwave-climatology"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    log.error("heatwave-climatology is not built yet")
    return 1
