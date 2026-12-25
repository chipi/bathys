"""TEST DATA, no part of the site: the synthetic event of step 6 and the invented area of step 11 of
RFC-017, and what they stand on.

    python ocean/tests/synthetic.py insert|area|remove
"""

from __future__ import annotations

import sys
from datetime import date, datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.engine import Connection

from bathys_ocean.tables import (
    ocean_dataset,
    ocean_event,
    ocean_evidence,
    ocean_protected_area,
)

PROVIDER = "spike-test"
DATASET = "spike-test-synthetic"
EVENT_ID = "test-synthetic-heatwave"
REGION = "test-region"
AREA_ID = "test-area"
AREA_NAME = "TEST DATA: an invented area"
AREA_CATEGORY = "test-category"
# Drawn by hand in the open South Pacific, with a notch on the east side; no provider's outline.
AREA_RING = [
    [-130, -40],
    [-124, -41],
    [-120, -37],
    [-123, -36],
    [-121, -32],
    [-130, -32],
    [-130, -40],
]


def _record_evidence(conn: Connection, name: str, show: str) -> int:
    if conn.execute(select(ocean_dataset).where(ocean_dataset.c.dataset_id == DATASET)).first():
        conn.execute(
            ocean_dataset.update().where(ocean_dataset.c.dataset_id == DATASET).values(show=show)
        )
    else:
        conn.execute(
            ocean_dataset.insert().values(
                provider=PROVIDER,
                dataset_id=DATASET,
                title="TEST DATA of the spike",
                licence="none: test data",
                credit_text="TEST DATA: made up for a test, not an observation",
                show=show,
            )
        )
    evidence_id = conn.execute(
        ocean_evidence.insert()
        .values(
            kind="record",
            dataset_id=DATASET,
            dataset_version="test",
            file_name=f"{name}.test",
            source_url="https://example.org/test-data",
            retrieved_at=datetime(2000, 1, 1, tzinfo=timezone.utc),
            size_bytes=0,
            sha256="0" * 64,
        )
        .returning(ocean_evidence.c.id)
    ).scalar_one()
    return evidence_id


def insert(
    conn: Connection, *, event_id: str = EVENT_ID, show: str = "yes", **event: Any
) -> int:
    """Insert one event row with record evidence; returns the evidence id."""
    evidence_id = _record_evidence(conn, event_id, show)
    conn.execute(
        ocean_event.insert().values(
            **{
                "baseline": "1982-2011",
                "event_id": event_id,
                "kind": "marine_heatwave",
                "region_id": REGION,
                "started_on": date(2000, 7, 1),
                "status": "detected",
                "method_version": "test",
                "evidence_id": evidence_id,
                **event,
            }
        )
    )
    return evidence_id


def insert_area(conn: Connection, *, area_id: str = AREA_ID, show: str = "yes") -> int:
    """Insert the invented area with record evidence; returns the evidence id."""
    evidence_id = _record_evidence(conn, area_id, show)
    lons, lats = zip(*AREA_RING)
    conn.execute(
        ocean_protected_area.insert().values(
            id=area_id,
            name=AREA_NAME,
            iucn_category=AREA_CATEGORY,
            geometry={"type": "Polygon", "coordinates": [AREA_RING]},
            min_lon=min(lons),
            min_lat=min(lats),
            max_lon=max(lons),
            max_lat=max(lats),
            evidence_id=evidence_id,
        )
    )
    return evidence_id


def remove(conn: Connection) -> None:
    ours = select(ocean_evidence.c.id).where(ocean_evidence.c.dataset_id == DATASET)
    conn.execute(ocean_event.delete().where(ocean_event.c.evidence_id.in_(ours)))
    conn.execute(
        ocean_protected_area.delete().where(ocean_protected_area.c.evidence_id.in_(ours))
    )
    conn.execute(ocean_evidence.delete().where(ocean_evidence.c.dataset_id == DATASET))
    conn.execute(ocean_dataset.delete().where(ocean_dataset.c.dataset_id == DATASET))


if __name__ == "__main__":
    from podcast_scraper.db.engines import rw_engine

    action = {"insert": insert, "area": insert_area, "remove": remove}[sys.argv[1]]
    with rw_engine().begin() as connection:
        action(connection)
    print(f"synthetic test data: {sys.argv[1]} done")
