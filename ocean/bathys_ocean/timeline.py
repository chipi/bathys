"""Routes 8 (a place's timeline) and 17 (the release) of TA §contracts/route-table."""

from __future__ import annotations

import hashlib
from datetime import date, datetime
from typing import Any, Callable, Literal, TypeVar

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, model_serializer
from sqlalchemy import and_, select
from sqlalchemy.engine import Connection, RowMapping
from sqlalchemy.exc import InterfaceError, OperationalError

from .tables import (
    ocean_curated_record as record,
    ocean_curated_relation as relation,
    ocean_dataset as dataset,
    ocean_event as event,
    ocean_evidence as evidence,
    ocean_import,
)

# No route returns everything (D13): the newest entries are kept.
MAX_ENTRIES = 200
DAILY = "public, max-age=300, s-maxage=900"
NO_STORE = {"Cache-Control": "no-store"}

router = APIRouter()
T = TypeVar("T")


class Evidence(BaseModel):
    id: int
    kind: Literal["observation", "record"]
    dataset_id: str
    dataset_version: str
    dataset_doi: str | None
    credit_text: str
    licence: str
    variables: list[str]
    period_start: date | None
    period_end: date | None
    bbox: str | None
    provider_record_id: str | None
    file_name: str
    source_url: str
    product_state: str | None
    retrieved_at: datetime
    size_bytes: int
    sha256: str


class Entry(BaseModel):
    day: date
    # TA names "event" and "mission"; any other kind of record that relates to a place keeps its
    # own.
    kind: str
    ref_id: str
    evidence_id: int | None
    # Set only when the day stands for a whole year: the record carries years, not days (D91).
    precision: Literal["year"] | None = None

    @model_serializer(mode="wrap")
    def _without_empty_precision(self, handler: Any) -> dict[str, Any]:
        values: dict[str, Any] = handler(self)
        if values.get("precision") is None:
            values.pop("precision", None)
        return values


class Timeline(BaseModel):
    baseline: str
    state: Literal["current", "late", "unavailable"]
    entries: list[Entry]
    evidence: list[Evidence]


class KindCount(BaseModel):
    kind: str
    records: int


class Release(BaseModel):
    commit: str | None
    imported_at: datetime
    counts: list[KindCount]


def read(query: Callable[[Connection], T]) -> T:
    from podcast_scraper.db.engines import read_connection, read_with_retry

    def run(engine):  # type: ignore[no-untyped-def]
        with read_connection(engine) as conn:
            return query(conn)

    try:
        return read_with_retry(run)
    except (OperationalError, InterfaceError) as exc:
        raise HTTPException(503, "the database is not reachable", NO_STORE) from exc


def as_evidence(row: RowMapping) -> Evidence:
    """A row of ``ocean_evidence`` joined to its dataset's credit and licence."""
    values = {name: row[name] for name in Evidence.model_fields}
    values["variables"] = row["variables"].split(",") if row["variables"] else []
    return Evidence(**values)


def _curated_entries(conn: Connection, place_id: str) -> list[Entry]:
    stmt = (
        select(relation.c.from_kind, relation.c.from_id, relation.c.on, record.c.date_start)
        .join(
            record,
            and_(record.c.kind == relation.c.from_kind, record.c.id == relation.c.from_id),
        )
        .where(relation.c.to_kind == "place", relation.c.to_id == place_id)
    )
    found = {}
    for row in conn.execute(stmt).mappings():
        day = row["on"] or row["date_start"]
        # A timeline is dated lines, so a link with no day has none.
        if day is None:
            continue
        key = (day, row["from_kind"], row["from_id"])
        found[key] = Entry(
            day=day,
            kind=key[1],
            ref_id=key[2],
            evidence_id=None,
            precision=None if row["on"] else "year",
        )
    return list(found.values())


def _events(conn: Connection, place_id: str, baseline: str) -> tuple[list[Entry], list[Evidence]]:
    regions = select(relation.c.to_id).where(
        relation.c.from_kind == "place",
        relation.c.from_id == place_id,
        relation.c.to_kind == "region",
    )
    stmt = (
        select(
            event.c.event_id,
            event.c.started_on,
            evidence,
            dataset.c.credit_text,
            dataset.c.licence,
        )
        .join(evidence, evidence.c.id == event.c.evidence_id)
        # A dataset with no row, or one not cleared, is never returned (rights-never-inferred).
        .join(dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes"))
        .where(
            event.c.region_id.in_(regions),
            event.c.baseline.in_((baseline, "")),
            event.c.status != "retracted",
        )
    )
    entries: list[Entry] = []
    records: dict[int, Evidence] = {}
    for row in conn.execute(stmt).mappings():
        entries.append(
            Entry(
                day=row["started_on"], kind="event", ref_id=row["event_id"], evidence_id=row["id"]
            )
        )
        records[row["id"]] = as_evidence(row)
    return entries, list(records.values())


def answer(request: Request, body: BaseModel, cache: str = DAILY) -> Response:
    content = body.model_dump_json()
    etag = f'"{hashlib.sha256(content.encode("utf-8")).hexdigest()[:32]}"'
    headers = {"Cache-Control": cache, "ETag": etag}
    if etag in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=headers)
    return Response(content, media_type="application/json", headers=headers)


@router.get("/places/{place_id}/timeline", response_model=Timeline)
def place_timeline(
    request: Request, place_id: str, baseline: Literal["1982-2011", "1991-2020"] = "1982-2011"
) -> Response:
    def query(conn: Connection) -> Timeline | None:
        place = select(record.c.id).where(record.c.kind == "place", record.c.id == place_id)
        if conn.execute(place).first() is None:
            return None
        events, used = _events(conn, place_id, baseline)
        entries = sorted(
            _curated_entries(conn, place_id) + events, key=lambda e: (e.day, e.kind, e.ref_id)
        )[-MAX_ENTRIES:]
        shown = {e.evidence_id for e in entries}
        # "late" needs the run record of RFC-001, which does not exist yet.
        return Timeline(
            baseline=baseline,
            state="current",
            entries=entries,
            evidence=[item for item in used if item.id in shown],
        )

    body = read(query)
    if body is None:
        raise HTTPException(404, f"no place {place_id}", NO_STORE)
    return answer(request, body)


@router.get("/release", response_model=Release)
def release(response: Response) -> Any:
    stmt = (
        select(ocean_import.c.commit, ocean_import.c.imported_at, ocean_import.c.counts)
        .where(ocean_import.c.status == "succeeded")
        .order_by(ocean_import.c.id.desc())
        .limit(1)
    )
    row = read(lambda conn: conn.execute(stmt).mappings().first())
    if row is None:
        raise HTTPException(404, "no import has succeeded", NO_STORE)
    response.headers.update(NO_STORE)
    counts = row["counts"].get("records_by_kind", {})
    return Release(
        commit=row["commit"],
        imported_at=row["imported_at"],
        counts=[KindCount(kind=kind, records=n) for kind, n in counts.items()],
    )
