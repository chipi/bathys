"""TEST DATA, no part of the site: one synthetic event of step 6 of RFC-017 and what it stands on.

    python ocean/tests/synthetic.py insert|remove
"""

from __future__ import annotations

import sys
from datetime import date, datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.engine import Connection

from bathys_ocean.tables import ocean_dataset, ocean_event, ocean_evidence

PROVIDER = "spike-test"
DATASET = "spike-test-synthetic"
EVENT_ID = "test-synthetic-heatwave"
REGION = "test-region"


def insert(
    conn: Connection, *, event_id: str = EVENT_ID, show: str = "yes", **event: Any
) -> int:
    """Insert one event row with record evidence; returns the evidence id."""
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
                credit_text="TEST DATA: a synthetic event, not an observation",
                show=show,
            )
        )
    evidence_id = conn.execute(
        ocean_evidence.insert()
        .values(
            kind="record",
            dataset_id=DATASET,
            dataset_version="test",
            file_name=f"{event_id}.test",
            source_url="https://example.org/test-data",
            retrieved_at=datetime(2000, 1, 1, tzinfo=timezone.utc),
            size_bytes=0,
            sha256="0" * 64,
        )
        .returning(ocean_evidence.c.id)
    ).scalar_one()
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


def remove(conn: Connection) -> None:
    ours = select(ocean_evidence.c.id).where(ocean_evidence.c.dataset_id == DATASET)
    conn.execute(ocean_event.delete().where(ocean_event.c.evidence_id.in_(ours)))
    conn.execute(ocean_evidence.delete().where(ocean_evidence.c.dataset_id == DATASET))
    conn.execute(ocean_dataset.delete().where(ocean_dataset.c.dataset_id == DATASET))


if __name__ == "__main__":
    from podcast_scraper.db.engines import rw_engine

    action = {"insert": insert, "remove": remove}[sys.argv[1]]
    with rw_engine().begin() as connection:
        action(connection)
    print(f"synthetic test data: {sys.argv[1]} done")
