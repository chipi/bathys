"""Routes 8 (a place's timeline) and 17 (the release) of TA §contracts/route-table."""

from __future__ import annotations

from datetime import date, datetime
from typing import Any, Literal

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, model_serializer
from sqlalchemy import and_, or_, select
from sqlalchemy.engine import Connection

# Other modules and tests import these from here.
from .common import (  # noqa: F401
    answer,
    as_evidence,
    DAILY,
    Evidence,
    NO_STORE,
    read,
)
from .events import detected_state, last_days_in_event
from .tables import (
    ocean_curated_record as record,
    ocean_curated_relation as relation,
    ocean_dataset as dataset,
    ocean_event as event,
    ocean_event_place as event_place,
    ocean_evidence as evidence,
    ocean_import,
)

# No route returns everything (D13): the newest entries are kept.
MAX_ENTRIES = 200

router = APIRouter()


class Entry(BaseModel):
    day: date
    # TA names "event" and "mission"; any other kind of record that relates to a place keeps its
    # own.
    kind: str
    ref_id: str
    evidence_id: int | None
    # A heatwave's course, as its area's event row has it; no other line has these fields.
    severity_level: int | None = None
    day_count: int | None = None
    # Null while it is still on.
    until: date | None = None
    peak_anomaly: float | None = None
    # The first day the area was over this place; null where only its region ties the two.
    reached_on: date | None = None
    # Set only when the day stands for a whole year: the record carries years, not days (D91).
    precision: Literal["year"] | None = None

    @model_serializer(mode="wrap")
    def _only_what_was_set(self, handler: Any) -> dict[str, Any]:
        return {k: v for k, v in handler(self).items() if k in self.model_fields_set}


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
            **({} if row["on"] else {"precision": "year"}),
        )
    return list(found.values())


def _events(conn: Connection, place_id: str, baseline: str) -> tuple[list[Entry], list[Evidence]]:
    regions = select(relation.c.to_id).where(
        relation.c.from_kind == "place",
        relation.c.from_id == place_id,
        relation.c.to_kind == "region",
    )
    found = select(event_place.c.event_id).where(event_place.c.place_id == place_id)
    stmt = (
        select(
            event.c.event_id,
            event.c.kind.label("event_kind"),
            event.c.started_on,
            event.c.ended_on,
            event.c.severity_level,
            event.c.peak_anomaly,
            event_place.c.first_day,
            evidence,
            dataset.c.short_name,
            dataset.c.credit_text,
            dataset.c.licence,
        )
        .join(evidence, evidence.c.id == event.c.evidence_id)
        .outerjoin(
            event_place,
            and_(event_place.c.event_id == event.c.event_id, event_place.c.place_id == place_id),
        )
        # A dataset with no row, or one not cleared, is never returned (rights-never-inferred).
        .join(dataset, and_(dataset.c.dataset_id == evidence.c.dataset_id, dataset.c.show == "yes"))
        .where(
            or_(event.c.region_id.in_(regions), event.c.event_id.in_(found)),
            event.c.baseline.in_((baseline, "")),
            event.c.status != "retracted",
        )
    )
    entries: list[Entry] = []
    records: dict[int, Evidence] = {}
    rows = conn.execute(stmt).mappings().all()
    open_ids = [row["event_id"] for row in rows if row["ended_on"] is None]
    last_days = last_days_in_event(conn, open_ids)
    for row in rows:
        course = {}
        if row["event_kind"] == "marine_heatwave":
            last = row["ended_on"] or last_days.get(row["event_id"])
            course = {
                "severity_level": row["severity_level"],
                "day_count": None if last is None else (last - row["started_on"]).days + 1,
                "until": row["ended_on"],
                "peak_anomaly": row["peak_anomaly"],
                "reached_on": row["first_day"],
            }
        entries.append(
            Entry(
                day=row["started_on"],
                kind="event",
                ref_id=row["event_id"],
                evidence_id=row["id"],
                **course,
            )
        )
        records[row["id"]] = as_evidence(row)
    return entries, list(records.values())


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
        return Timeline(
            baseline=baseline,
            state=detected_state(conn, baseline),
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
