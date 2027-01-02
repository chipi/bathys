"""The rows of one detection run, written in one transaction. Only what differs is written, so a
run that finds what is already there writes nothing.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime

from sqlalchemy import and_, select
from sqlalchemy.engine import Connection

from . import oisst
from .tables import (
    ocean_detection_day as detection,
    ocean_event as event,
    ocean_event_day as event_day,
    ocean_event_place as event_place,
    ocean_evidence as evidence,
    ocean_place_heatwave as place_state,
)

_CHUNK = 5000
#: Events whose days are synced at once.
_EVENT_BLOCK = 500


@dataclass(frozen=True)
class Run:
    method_version: str
    baseline: str
    through: date
    #: The manifest line of each day an event's day row can name.
    lines: dict[date, dict]
    days: list[dict]
    events: list[dict]
    #: ``(event_id, place_id, first_day, last_day)``.
    event_places: list[tuple]
    places: list[dict]
    #: ``event_id -> counterpart_id``, of both baselines.
    counterparts: dict[str, str | None]
    bbox: str


def event_ids() -> set[str]:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        return set(conn.execute(select(event.c.event_id)).scalars())


def _sync(conn: Connection, table, wanted: dict, held: dict, *, delete: bool = True) -> int:
    """Make the rows ``held`` of ``table``, by primary key, into ``wanted``; the rows written."""
    keys = [column.name for column in table.primary_key]

    def match(key: tuple):
        return and_(*(table.c[name] == value for name, value in zip(keys, key)))

    new = [row for key, row in wanted.items() if key not in held]
    changed = [
        (key, row)
        for key, row in wanted.items()
        if key in held and any(held[key][name] != value for name, value in row.items())
    ]
    gone = [key for key in held if key not in wanted] if delete else []
    for key in gone:
        conn.execute(table.delete().where(match(key)))
    for start in range(0, len(new), _CHUNK):
        conn.execute(table.insert(), new[start : start + _CHUNK])
    for key, row in changed:
        conn.execute(table.update().where(match(key)).values(**row))
    return len(new) + len(changed) + len(gone)


def _held(conn: Connection, table, *where) -> dict:
    keys = [column.name for column in table.primary_key]
    stmt = select(table).where(*where)
    return {tuple(row[k] for k in keys): dict(row) for row in conn.execute(stmt).mappings()}


class _Evidence:
    """Evidence rows by file name and checksum: found, else added. None is ever changed."""

    def __init__(self, conn: Connection, run: Run) -> None:
        self.conn = conn
        self.added = 0
        e = evidence.c
        of_run = and_(
            e.method_version == run.method_version,
            e.climatology == run.baseline,
            e.obs_date.is_(None),
        )
        of_days = e.obs_date.between(min(run.lines, default=run.through), run.through)
        stmt = select(e.id, e.file_name, e.sha256).where(of_run | of_days)
        self.ids = {(r.file_name, r.sha256): r.id for r in conn.execute(stmt)}

    def of(self, file_name: str, sha256: str, **values) -> int:
        key = file_name, sha256
        if key not in self.ids:
            self.ids[key] = self.conn.execute(
                evidence.insert()
                .values(
                    kind="observation",
                    dataset_id=oisst.DATASET_ID,
                    dataset_version=oisst.VERSION,
                    dataset_doi=oisst.DATASET_DOI,
                    file_name=file_name,
                    sha256=sha256,
                    **values,
                )
                .returning(evidence.c.id)
            ).scalar_one()
            self.added += 1
        return self.ids[key]

    def raw(self, day: date, line: dict) -> int:
        return self.of(
            line["file"],
            line["sha256"],
            variables=oisst.VARIABLES,
            obs_date=day,
            source_url=line["url"],
            product_state=line["state"],
            retrieved_at=datetime.fromisoformat(line["retrieved_at"]),
            size_bytes=line["bytes"],
        )


def publish(run: Run) -> int:
    """Write ``run``; returns the rows inserted, changed or deleted."""
    from podcast_scraper.db.engines import rw_engine

    of_run = {"method_version": run.method_version, "baseline": run.baseline}
    derived = {
        "variables": "sst",
        "source_url": oisst.BASE_URL,
        "method_version": run.method_version,
        "climatology": run.baseline,
    }
    written = 0
    with rw_engine().begin() as conn:
        records = _Evidence(conn, run)

        days = {}
        for row in run.days:
            day = row["day"]
            evidence_id = records.of(
                row["file_name"],
                row["sha256"],
                product_state=row["product_state"],
                retrieved_at=row["retrieved_at"],
                size_bytes=row["size_bytes"],
                period_start=day,
                period_end=day,
                bbox=run.bbox,
                **derived,
            )
            days[run.method_version, run.baseline, day] = (
                of_run
                | {
                    name: value
                    for name, value in row.items()
                    if name not in ("size_bytes", "retrieved_at")
                }
                | {"evidence_id": evidence_id}
            )
        written += _sync(
            conn,
            detection,
            days,
            _held(
                conn,
                detection,
                detection.c.method_version == run.method_version,
                detection.c.baseline == run.baseline,
            ),
        )

        ours = and_(event.c.method_version == run.method_version, event.c.baseline == run.baseline)
        held_events = _held(conn, event, ours)
        # Each day's evidence id is found (or added) here, in the order it always was, so a new
        # evidence row gets the id it always got; the rows are made a block at a time below.
        events, day_evidence = {}, []
        for item in run.events:
            values = dict(item["evidence"])
            evidence_id = records.of(values.pop("file_name"), values.pop("sha256"),
                                     **values, **derived)  # fmt: skip
            events[run.baseline, item["event_id"]] = (
                of_run
                | {
                    name: value
                    for name, value in item.items()
                    if name not in ("no", "days", "evidence")
                }
                | {
                    "evidence_id": evidence_id,
                    "counterpart_id": run.counterparts.get(item["event_id"]),
                }
            )
            day_evidence.append(
                [records.raw(row["day"], run.lines[row["day"]]) for row in item["days"]]
            )
        written += _sync(conn, event, events, held_events, delete=False)
        for key, row in held_events.items():
            if key not in events and row["status"] != "retracted":
                conn.execute(
                    event.update()
                    .where(event.c.event_id == row["event_id"])
                    .values(status="retracted", counterpart_id=None)
                )
                written += 1

        # A retracted event keeps the days and places it last had.
        kept = [item["event_id"] for item in run.events]
        # A block of events at a time: a row's key holds its event, so the blocks cover the rows of
        # the events kept as one sync did, without every day of every event held twice at once.
        for start in range(0, len(run.events), _EVENT_BLOCK):
            block = run.events[start : start + _EVENT_BLOCK]
            wanted = {
                (item["event_id"], row["day"]): row
                | {"event_id": item["event_id"], "evidence_id": evidence_id}
                for item, ids in zip(block, day_evidence[start : start + _EVENT_BLOCK])
                for row, evidence_id in zip(item["days"], ids)
            }
            of_block = [item["event_id"] for item in block]
            written += _sync(
                conn, event_day, wanted, _held(conn, event_day, event_day.c.event_id.in_(of_block))
            )
        places_of_events = {
            (event_id, place_id): {
                "event_id": event_id,
                "place_id": place_id,
                "first_day": first,
                "last_day": last,
            }
            for event_id, place_id, first, last in run.event_places
        }
        written += _sync(
            conn,
            event_place,
            places_of_events,
            _held(conn, event_place, event_place.c.event_id.in_(kept)),
        )

        newest = next(row for row in run.days if row["day"] == run.through)
        of_newest = records.ids[newest["file_name"], newest["sha256"]]
        states = {
            (row["place_id"], run.baseline, run.method_version): of_run
            | row
            | {"evidence_id": of_newest}
            for row in run.places
        }
        written += _sync(
            conn,
            place_state,
            states,
            _held(
                conn,
                place_state,
                place_state.c.method_version == run.method_version,
                place_state.c.baseline == run.baseline,
            ),
        )

        others = select(event.c.event_id, event.c.counterpart_id).where(
            event.c.method_version == run.method_version,
            event.c.baseline != run.baseline,
            event.c.status != "retracted",
        )
        for row in conn.execute(others).all():
            found = run.counterparts.get(row.event_id)
            if run.counterparts and found != row.counterpart_id:
                conn.execute(
                    event.update()
                    .where(event.c.event_id == row.event_id)
                    .values(counterpart_id=found)
                )
                written += 1
        written += records.added
    return written


def read(method_version: str, baseline: str) -> dict:
    """What the database holds of a baseline, for ``--check``."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect() as conn:
        days = _held(
            conn,
            detection,
            detection.c.method_version == method_version,
            detection.c.baseline == baseline,
        )
        stmt = (
            select(event, evidence.c.file_name, evidence.c.sha256)
            .join(evidence, evidence.c.id == event.c.evidence_id)
            .where(event.c.method_version == method_version, event.c.baseline == baseline)
        )
        events = {row["event_id"]: dict(row) for row in conn.execute(stmt).mappings()}
        rows = select(event_day.c.event_id, event_day.c.day, event_day.c.in_event).where(
            event_day.c.event_id.in_(list(events))
        )
        event_days: dict[str, list] = {}
        for row in conn.execute(rows).mappings():
            event_days.setdefault(row["event_id"], []).append(dict(row))
        places = _held(
            conn,
            place_state,
            place_state.c.method_version == method_version,
            place_state.c.baseline == baseline,
        )
    return {
        "days": {key[2]: row for key, row in days.items()},
        "events": events,
        "event_days": event_days,
        "places": list(places.values()),
    }
