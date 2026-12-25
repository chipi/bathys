"""The operator command ``dataset-show``: only it changes what a dataset's ``show`` says
(RFC-014)."""

from __future__ import annotations

import argparse
import logging
from typing import Sequence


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
