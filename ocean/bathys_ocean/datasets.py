"""The operator command ``dataset-show``: only it changes what a dataset's ``show`` says
(RFC-014). And ``datasets-export``, the snapshot of TA §contracts/dataset-snapshot."""

from __future__ import annotations

import argparse
import json
import logging
import os
import tempfile
from datetime import timezone
from pathlib import Path
from typing import Sequence

from sqlalchemy import func, select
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


_ALWAYS = ("provider", "dataset_id", "title", "show")


def snapshot(conn: Connection) -> list[dict]:
    """One entry per dataset, ordered by ``provider`` and ``dataset_id``: ``provider``,
    ``dataset_id``, ``title``, ``short_name``, ``licence``, ``licence_url``, ``credit_text``,
    ``landing_url``, ``cadence``, ``show``, ``show_basis``, ``show_decided_on`` and
    ``retrieved_at``, the UTC day of the newest retrieval among its evidence or ``None``. Every
    dataset is listed with its ``show``: the export carries no value. One whose ``show`` is not
    ``yes`` has only ``provider``, ``dataset_id``, ``title`` and ``show``; its other fields are
    null."""
    from .tables import ocean_dataset as dataset, ocean_evidence as evidence

    fields = (
        dataset.c.provider,
        dataset.c.dataset_id,
        dataset.c.title,
        dataset.c.short_name,
        dataset.c.licence,
        dataset.c.licence_url,
        dataset.c.credit_text,
        dataset.c.landing_url,
        dataset.c.cadence,
        dataset.c.show,
        dataset.c.show_basis,
    )
    newest = (
        select(func.max(evidence.c.retrieved_at))
        .where(evidence.c.dataset_id == dataset.c.dataset_id)
        .scalar_subquery()
    )
    entries = []
    for row in conn.execute(select(*fields, newest.label("retrieved_at"))).mappings():
        at = row["retrieved_at"]
        entry = {
            **row,
            # No column records when ``dataset-show`` was run.
            "show_decided_on": None,
            "retrieved_at": at.astimezone(timezone.utc).date().isoformat() if at else None,
        }
        if row["show"] != "yes":
            # The basis is the operator's own free text, and the site build reads this file.
            entry = {key: value if key in _ALWAYS else None for key, value in entry.items()}
        entries.append(entry)
    return sorted(entries, key=lambda e: (e["provider"], e["dataset_id"]))


def write_snapshot(conn: Connection, out: Path) -> int:
    """Write ``snapshot`` to ``out`` as JSON, the same bytes for the same rows; returns the number
    of datasets."""
    entries = snapshot(conn)
    text = json.dumps(entries, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    handle, temp = tempfile.mkstemp(prefix=".tmp-", dir=out.parent)
    try:
        with os.fdopen(handle, "wb") as file:
            file.write(text.encode("utf-8"))
        # mkstemp is private to the writer; a site build may run as another user.
        os.chmod(temp, 0o644)
        os.replace(temp, out)
    finally:
        Path(temp).unlink(missing_ok=True)
    return len(entries)


def parse_export(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper datasets-export")
    p.add_argument("--out", required=True, type=Path)
    ns = p.parse_args(list(argv))
    ns.command = "datasets-export"
    return ns


def run_export_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    from podcast_scraper.db.engines import rw_engine

    try:
        with rw_engine().connect() as conn:
            count = write_snapshot(conn, args.out)
    except Exception as exc:
        # The message may carry the database's address.
        log.error("datasets-export: %s", type(exc).__name__)
        return 1
    print(json.dumps({"datasets": count, "out": str(args.out)}))
    return 0
