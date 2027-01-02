"""``detection-prune``: the heatwave runs nothing reads any longer, let go.

Each run whose output changed is kept under ``runs/{digest}/`` beside the ones before it, and only
the run ``current.json`` names is ever read (the routes, ``places-today``, the next run). A week
adds one run for each baseline, about 0.27 GB together. This keeps, for each baseline, the published
run and the newest one before it, which a rollback of the data needs, and lets the others go. The
folder a run is being built in (a name with a leading dot) is never touched.

It lives outside the modules of ``resume.code_key``: it decides nothing the state holds, so a change
to it forces no full run.
"""

from __future__ import annotations

import argparse
import json
import logging
import shutil
from collections.abc import Sequence
from pathlib import Path

from . import climatology, oisst

#: The runs kept for each baseline: the published one and the newest before it.
KEEP = 2


def old_runs(folder: Path) -> list[Path]:
    """The run folders of one baseline that go: all but the published one and the newest other."""
    current = folder / "current.json"
    runs = folder / "runs"
    if not (current.is_file() and runs.is_dir()):
        return []
    published = runs / json.loads(current.read_bytes())["run"]
    if not published.is_dir():
        return []
    others = sorted(
        (p for p in runs.iterdir() if p.is_dir() and not p.name.startswith(".") and p != published),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )
    return others[KEEP - 1 :]


def prune(root: Path, *, dry_run: bool = False) -> dict:
    removed, size = [], 0
    for baseline in climatology.BASELINES:
        folder = root / "detection" / climatology.METHOD_VERSION / baseline
        for run in old_runs(folder):
            size += sum(f.stat().st_size for f in run.rglob("*") if f.is_file())
            removed.append(f"{baseline}/{run.name}")
            if not dry_run:
                shutil.rmtree(run)
    return {"removed": removed, "bytes": size}


def parse(argv: Sequence[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(prog="podcast_scraper detection-prune")
    parser.add_argument("--dry-run", action="store_true", help="say what would go, remove nothing")
    ns = parser.parse_args(list(argv))
    ns.command = "detection-prune"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    done = prune(oisst.data_dir(), dry_run=args.dry_run)
    log.info(
        "detection-prune: %s %d runs, %.2f GB",
        "would remove" if args.dry_run else "removed",
        len(done["removed"]),
        done["bytes"] / 1e9,
    )
    print(json.dumps(done))
    return 0
