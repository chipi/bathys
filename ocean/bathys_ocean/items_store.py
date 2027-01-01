"""The command ``items-store``: the platform's own ingest over our sources, the way news comes in
(ADR-033). It goes through the platform's service entry, which asks for no audio tool."""

from __future__ import annotations

import argparse
import logging
import os
from pathlib import Path
from typing import Sequence

from . import item_types, records


def parse(argv: Sequence[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(prog="podcast_scraper items-store")
    p.add_argument("--corpus-root", required=True, type=Path)
    ns = p.parse_args(list(argv))
    ns.command = "items-store"
    return ns


def entries() -> list[dict]:
    """The platform's list of sources, one for each source that writes records. Nobody but an
    operator sees an item of a source in review."""
    return [
        {
            "url": item_types.address(rule.source),
            "content_type": rule.type,
            "transport": item_types.TRANSPORT,
            "audience": "review",
        }
        for rule in records.rules().values()
    ]


def run_cli(args: argparse.Namespace, log: logging.Logger) -> int:
    from podcast_scraper import service
    from podcast_scraper.config import Config
    from podcast_scraper.db.audience import sync_at_run_start
    from podcast_scraper.rss.feeds_spec import RssFeedEntry

    # Else the platform logs a row it could not write and goes on, and the item is never stored.
    os.environ["PODCAST_CORPUS_WRITE_STRICT"] = "1"
    args.corpus_root.mkdir(parents=True, exist_ok=True)
    feeds = [RssFeedEntry(**entry) for entry in entries()]
    sync_at_run_start(feeds)
    done = service.run(
        Config(
            rss_urls=feeds,
            output_dir=str(args.corpus_root),
            generate_metadata=True,
            generate_summaries=False,
            multi_feed_strict=True,
        )
    )
    if not done.success:
        log.error("items-store: %s", done.error)
    return int(not done.success)
