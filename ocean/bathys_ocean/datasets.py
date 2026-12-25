"""The operator command ``dataset-show``: only it changes what a dataset's ``show`` says
(RFC-014). And ``datasets-export``, the snapshot of TA §contracts/dataset-snapshot, not built."""

from __future__ import annotations

import argparse
import logging
from pathlib import Path
from typing import Sequence

from sqlalchemy.engine import Connection


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper dataset-show")
    p.add_argument("--dataset", required=True)
    p.add_argument("--show", required=True, choices=("yes", "conditional", "no", "to_verify"))
    p.add_argument("--basis", required=True, help="where the terms were read")
    ns = p.parse_args(list(argv))
    ns.command = "dataset-show"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    from podcast_scraper.db.engines import rw_engine

    from .tables import ocean_dataset

    with rw_engine().begin() as conn:
        changed = conn.execute(
            ocean_dataset.update()
            .where(ocean_dataset.c.dataset_id == args.dataset)
            .values(show=args.show, show_basis=args.basis)
        ).rowcount
    if not changed:
        log.error("no dataset %s", args.dataset)
        return 1
    print(f"{args.dataset}: show={args.show}")
    return 0


def snapshot(conn: Connection) -> list[dict]:
    """One entry per dataset, ordered by ``provider`` and ``dataset_id``: ``provider``,
    ``dataset_id``, ``title``, ``licence``, ``licence_url``, ``credit_text``, ``show``,
    ``cadence``, ``landing_url`` and ``retrieved_at``, the day of the newest retrieval among its
    evidence or ``None``. Every dataset is listed with its ``show``: the export carries no value."""
    raise NotImplementedError


def write_snapshot(conn: Connection, out: Path) -> int:
    """Write ``snapshot`` to ``out`` as JSON, the same bytes for the same rows; returns the number
    of datasets."""
    raise NotImplementedError


def parse_export(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper datasets-export")
    p.add_argument("--out", required=True, type=Path)
    ns = p.parse_args(list(argv))
    ns.command = "datasets-export"
    return ns


def run_export_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    log.error("datasets-export is not built yet")
    return 1
