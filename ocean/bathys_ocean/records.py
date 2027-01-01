"""The records the platform stores as items (ADR-033): for each new period of a source, sentences
computed from the numbers held. ``records.yaml`` says which, ``record_forms`` how a figure is
found.

A record is written once. The first run on a source writes its newest period only: what was known
long before is not told as new."""

from __future__ import annotations

import argparse
import functools
import json
import logging
from collections.abc import Collection, Mapping, Sequence
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

import yaml
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.engine import Connection

from .record_forms import Figure, FORMS
from .tables import ocean_dataset, ocean_record as table

RULES = Path(__file__).with_name("records.yaml")


@dataclass(frozen=True)
class Rule:
    source: str
    type: str
    dataset: str
    form: str
    series: str
    title: str
    say: Mapping[str, str]
    credit: str


@functools.cache
def rules() -> dict[str, Rule]:
    said = yaml.safe_load(RULES.read_text(encoding="utf-8"))["records"]
    return {source: Rule(source=source, **entry) for source, entry in said.items()}


def told(rule: Rule, figure: Figure) -> tuple[str, str]:
    """The title and the text of a figure's record."""
    sentence = rule.say[figure.say].format(**figure.words)
    return rule.title.format(**figure.words), f"{sentence}\n\n{rule.credit}"


def natural_id(rule: Rule, period: str) -> str:
    return f"item:{rule.type}:{rule.source}:{period}"


def untold(figures: Sequence[Figure], known: Collection[str], newest: str) -> list[Figure]:
    """Those to tell: on a first run what is newest, then what is as new as the newest told.
    ``newest`` is the latest ``since`` told; a figure without one is always to be told once."""
    if not newest:
        newest = max((f.since for f in figures), default="")
    return [f for f in figures if f.period not in known and (not f.since or f.since >= newest)]


def write(conn: Connection, rule: Rule, now: datetime) -> list[str]:
    """The records of the periods that have none, oldest first; their titles."""
    known = set(conn.scalars(select(table.c.period).where(table.c.source == rule.source)))
    figures = FORMS[rule.form](conn, rule.series, known)
    newest = max((f.since for f in figures if f.period in known), default="")
    new = untold(figures, known, newest)
    dataset = conn.execute(
        select(ocean_dataset.c.landing_url, ocean_dataset.c.doi).where(
            ocean_dataset.c.dataset_id == rule.dataset
        )
    ).first()
    if new and dataset is None:
        raise LookupError(f"{rule.source}: the dataset {rule.dataset} is not held")
    titles = []
    for figure in new:
        title, text = told(rule, figure)
        conn.execute(
            insert(table)
            .values(
                natural_id=natural_id(rule, figure.period),
                content_type=rule.type,
                source=rule.source,
                period=figure.period,
                period_start=figure.first,
                period_end=figure.last,
                title=title,
                text=text,
                figures=dict(figure.figures),
                url=dataset.landing_url or f"https://doi.org/{dataset.doi}",
                published_at=now,
            )
            .on_conflict_do_nothing()
        )
        titles.append(title)
    return titles


def stored(conn: Connection, source: str) -> list[Mapping]:
    """A source's records in the order they were written."""
    query = select(table).where(table.c.source == source)
    return list(conn.execute(query.order_by(table.c.first_seen_at, table.c.period)).mappings())


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper records-write")
    p.add_argument("--source", required=True, choices=tuple(rules()))
    ns = p.parse_args(list(argv))
    ns.command = "records-write"
    return ns


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    from podcast_scraper.db.engines import rw_engine

    try:
        with rw_engine().begin() as conn:
            titles = write(conn, rules()[args.source], datetime.now(timezone.utc))
    except LookupError as exc:
        log.error("records-write: %s", exc)
        return 1
    print(json.dumps({"source": args.source, "written": titles}))
    return 0
