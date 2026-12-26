"""What routes 5 and 8 take from detection, on rows made up for the test."""

from __future__ import annotations

import os
from datetime import date, datetime, timedelta, timezone

import pytest
import synthetic
import test_event_list as listed
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.engine import Connection
from test_event_list import detected_day, event, NEWEST, ran, VERSION

from bathys_ocean import events, tables

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

conn = listed.conn

PLACE = "test-place"
EVENT = "/api/app/ocean/events/mhw-a"
TIMELINE = f"/api/app/ocean/places/{PLACE}/timeline"
DAYS = [date(2019, 12, 30), date(2019, 12, 31), date(2020, 1, 1), date(2020, 1, 2)]


def place(conn: Connection, place_id: str = PLACE) -> None:
    now = datetime(2021, 1, 1, tzinfo=timezone.utc)
    import_id = conn.execute(
        tables.ocean_import.insert()
        .values(imported_at=now, status="succeeded", counts={})
        .returning(tables.ocean_import.c.id)
    ).scalar_one()
    conn.execute(
        tables.ocean_curated_record.insert().values(
            kind="place", id=place_id, subkind="seamount", record_hash="x", import_id=import_id
        )
    )


def thresholds(conn: Connection, baseline: str = "1982-2011") -> int:
    """A made-up threshold set of the method, on the dataset row an event has already made."""
    evidence_id = conn.execute(
        tables.ocean_evidence.insert()
        .values(
            dataset_id=synthetic.oisst.DATASET_ID,
            dataset_version="test",
            file_name="manifest.json",
            source_url="https://example.org/test-data",
            retrieved_at=datetime(2000, 1, 1, tzinfo=timezone.utc),
            size_bytes=0,
            sha256=baseline,
            method_version=VERSION,
            climatology=baseline,
        )
        .returning(tables.ocean_evidence.c.id)
    ).scalar_one()
    conn.execute(
        tables.ocean_climatology.insert().values(
            method_version=VERSION,
            baseline=baseline,
            doy=1,
            percentile=90,
            file_name="test.npz",
            sha256="0" * 64,
            built_at=datetime(2000, 1, 1, tzinfo=timezone.utc),
            evidence_id=evidence_id,
        )
    )
    return evidence_id


def test_an_event_has_its_days_from_2020(conn: Connection, http: TestClient) -> None:
    evidence_id = event(conn, "mhw-a", days=DAYS, started_on=DAYS[3])
    thresholds_id = thresholds(conn)

    body = http.get(EVENT).json()

    assert body["days"] == [
        {
            "day": "2020-01-01",
            "anomaly": 2.0,
            "threshold": 1.5,
            "err": 0.2,
            "in_event": False,
            "evidence_id": evidence_id,
        },
        {
            "day": "2020-01-02",
            "anomaly": 2.0,
            "threshold": 1.5,
            "err": 0.2,
            "in_event": True,
            "evidence_id": evidence_id,
        },
    ]
    assert (body["since"], body["as_of"]) == ("2020-01-02", "2020-01-02")
    assert (body["region_name"], body["verification"], body["corrections"]) == (None, [], [])
    assert body["climatology_evidence_id"] == thresholds_id
    assert [e["id"] for e in body["evidence"]] == [evidence_id, thresholds_id]


def test_an_event_that_began_in_2019_keeps_its_start(conn: Connection, http: TestClient) -> None:
    event(conn, "mhw-a", days=DAYS, started_on=DAYS[0], ended_on=DAYS[3])

    body = http.get(EVENT).json()

    assert (body["since"], body["day_count"]) == ("2019-12-30", 4)
    assert [d["day"] for d in body["days"]] == ["2020-01-01", "2020-01-02"]
    assert body["climatology_evidence_id"] is None


def test_an_event_with_no_day_row_has_an_empty_line(conn: Connection, http: TestClient) -> None:
    event(conn, "mhw-a", days=DAYS[:1])

    body = http.get(EVENT).json()

    assert (body["days"], body["as_of"]) == ([], None)


def test_the_events_place_is_found_by_detection_first(conn: Connection, http: TestClient) -> None:
    event(conn, "mhw-a", region_id=synthetic.REGION)
    conn.execute(
        tables.ocean_curated_relation.insert().values(
            from_kind="place",
            from_id="by-region",
            relation="in_region",
            to_kind="region",
            to_id=synthetic.REGION,
        )
    )
    synthetic.insert_event_place(conn, "mhw-a", "z-found", DAYS[0], DAYS[0])

    assert http.get(EVENT).json()["place_id"] == "z-found"


def test_the_state_follows_the_detection(
    conn: Connection, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    event(conn, "mhw-a")
    detected_day(conn)
    ran(conn, NEWEST)
    place(conn)
    synthetic.insert_event_place(conn, "mhw-a", PLACE, DAYS[0], DAYS[0])

    def states() -> set[str]:
        return {http.get(EVENT).json()["state"], http.get(TIMELINE).json()["state"]}

    assert states() == {"current"}
    monkeypatch.setattr(events, "_today", lambda: NEWEST + timedelta(days=4))
    assert states() == {"late"}


@pytest.mark.parametrize("show", ["to_verify", "conditional", "no"])
def test_an_uncleared_event_has_no_page_and_no_line(
    conn: Connection, http: TestClient, show: str
) -> None:
    event(conn, "mhw-a", days=DAYS, show=show)
    place(conn)
    synthetic.insert_event_place(conn, "mhw-a", PLACE, DAYS[0], DAYS[3])

    body = http.get(TIMELINE).json()

    assert http.get(EVENT).status_code == 404
    assert (body["entries"], body["evidence"]) == ([], [])


def test_a_timeline_lists_an_event_found_at_the_place(conn: Connection, http: TestClient) -> None:
    evidence_id = event(conn, "mhw-a")
    event(conn, "mhw-gone", status="retracted")
    event(conn, "mhw-elsewhere")
    event(conn, "mhw-other-baseline", baseline="1991-2020")
    place(conn)
    for event_id in ("mhw-a", "mhw-gone", "mhw-other-baseline"):
        synthetic.insert_event_place(conn, event_id, PLACE, START_DAY, START_DAY)
    synthetic.insert_event_place(conn, "mhw-elsewhere", "another-place", START_DAY, START_DAY)

    body = http.get(TIMELINE).json()

    assert body["entries"] == [
        {"day": "2021-03-01", "kind": "event", "ref_id": "mhw-a", "evidence_id": evidence_id}
    ]
    assert [e["id"] for e in body["evidence"]] == [evidence_id]
    assert conn.execute(select(tables.ocean_event)).first() is not None


START_DAY = date(2021, 3, 1)


def test_an_open_event_is_counted_to_its_last_day_in_the_event(
    conn: Connection, http: TestClient
) -> None:
    detected_day(conn)
    event(conn, "mhw-a", days=[date(2021, 3, 1), date(2021, 3, 9)])

    body = http.get(EVENT).json()

    assert (body["until"], body["day_count"], body["as_of"]) == (None, 9, "2021-03-09")
