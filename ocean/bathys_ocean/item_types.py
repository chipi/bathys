"""The content types Bathys adds to the platform, and the transport that lists their items
(ADR-033): ``ocean_measurement``, a figure of the sea in a period, and ``ocean_event``, something
Bathys found in the measurements. Several sources share a type.

An item's text is a record's (``records``), computed from numbers this extension holds. Its type
runs none of the platform's stages: no model reads or writes a word of it."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from podcast_scraper.content_types import (
    ContentType,
    ItemContext,
    SourceItem,
    StageProfile,
    TRANSCRIPT,
    Transport,
    WRITTEN,
)

from . import records

MEASUREMENT = "ocean_measurement"
EVENT = "ocean_event"
TRANSPORT = "ocean_records"
#: A source's address in the platform's list of sources; nothing is ever requested from it.
ADDRESS = "https://bathys.invalid/sources/{source}"


def address(source: str) -> str:
    return ADDRESS.format(source=source)


def _utc(at: datetime) -> str:
    return at.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def list_items(source: Any, cursor: str | None) -> tuple[list[SourceItem], str | None]:
    """The source's records after ``cursor``, in the order they were written."""
    from podcast_scraper.db.engines import rw_engine

    url = str(getattr(source, "url", "") or "")
    name = next((s for s in records.rules() if address(s) == url), None)
    if name is None:
        raise ValueError(f"{TRANSPORT}: no source has the address {url}")
    with rw_engine().connect() as conn:
        rows = records.stored(conn, name)
    items, newest = [], cursor
    for row in rows:
        # In UTC: the connection gives the time in a zone of its own, and the cursor is compared as
        # text.
        seen = row["first_seen_at"].astimezone(timezone.utc)
        key = f"{seen:%Y-%m-%dT%H:%M:%S.%f}Z|{row['period']}"
        if cursor and key <= cursor:
            continue
        items.append(
            SourceItem(
                item_id=f"{row['source']}:{row['period']}",
                metadata={
                    "title": row["title"],
                    "published_at": _utc(row["published_at"]),
                    **{
                        name: f"{row[name].isoformat()}T00:00:00Z"
                        for name in ("period_start", "period_end")
                        if row[name]
                    },
                    "source": row["source"],
                    "period": row["period"],
                    "figures": row["figures"],
                },
                text=row["text"],
                url=row["url"],
                cursor=key,
            )
        )
        newest = key if newest is None or key > newest else newest
    return items, newest


def _shape(name: str):
    def shape_metadata(doc: dict[str, Any], item: ItemContext) -> dict[str, Any]:
        own = {key: item.fields.get(key) for key in ("source", "period", "figures")}
        return {"content_type": name, **doc, name: own}

    return shape_metadata


def _type(name: str) -> ContentType:
    return ContentType(
        name=name,
        id_scheme="item",
        # The empty set: left out, it would mean every stage of a podcast.
        stage_profile=StageProfile(name=name, stages=frozenset()),
        default_transport=TRANSPORT,
        card_kind="release",
        source_kind="report",
        text_shape=WRITTEN,
        document_kinds=(TRANSCRIPT,),
        keeps_versions=False,
        shape_metadata=_shape(name),
    )


TYPES = (_type(MEASUREMENT), _type(EVENT))
TRANSPORTS = (Transport(name=TRANSPORT, list_items=list_items, max_items=lambda source: 50),)
