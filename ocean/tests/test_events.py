"""Route 5 through the platform's real app, on test data only."""

from __future__ import annotations

import os
from datetime import date
from typing import Iterator

import pytest
import synthetic
from fastapi.testclient import TestClient

from bathys_ocean.tables import ocean_curated_relation

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

EVENT = f"/api/app/ocean/events/{synthetic.EVENT_ID}"


@pytest.fixture
def clean(database: None) -> Iterator[None]:
    from podcast_scraper.db.engines import rw_engine

    def wipe() -> None:
        with rw_engine().begin() as c:
            synthetic.remove(c)
            c.execute(ocean_curated_relation.delete())

    wipe()
    yield
    wipe()


def insert(**kwargs: object) -> int:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as c:
        return synthetic.insert(c, **kwargs)


def test_one_event_with_its_evidence(clean: None, http: TestClient) -> None:
    from podcast_scraper.db.engines import rw_engine

    evidence_id = insert(ended_on=date(2000, 7, 5), lon=-125.0, lat=-35.0, peak_anomaly=2.5)
    with rw_engine().begin() as c:
        c.execute(
            ocean_curated_relation.insert().values(
                from_kind="place",
                from_id="test-place",
                relation="in_region",
                to_kind="region",
                to_id=synthetic.REGION,
            )
        )
    answer = http.get(EVENT)

    assert answer.status_code == 200
    body = answer.json()
    assert (body["id"], body["baseline"], body["state"]) == (
        synthetic.EVENT_ID,
        "1982-2011",
        "current",
    )
    assert (body["since"], body["until"], body["day_count"]) == ("2000-07-01", "2000-07-05", 5)
    assert (body["region_id"], body["place_id"]) == (synthetic.REGION, "test-place")
    assert (body["lon"], body["lat"], body["peak_anomaly"]) == (-125.0, -35.0, 2.5)
    assert body["evidence_id"] == evidence_id
    [record] = body["evidence"]
    assert record["id"] == evidence_id and record["credit_text"].startswith("TEST DATA")
    assert record["short_name"] == "TEST DATA"
    assert answer.headers["cache-control"] == "public, max-age=300, s-maxage=900"
    again = http.get(EVENT, headers={"If-None-Match": answer.headers["etag"]})
    assert again.status_code == 304


def test_the_id_decides_the_baseline_and_a_retraction_is_shown(
    clean: None, http: TestClient
) -> None:
    insert(baseline="1991-2020", status="retracted")
    body = http.get(EVENT).json()

    assert (body["baseline"], body["status"]) == ("1991-2020", "retracted")
    assert (body["until"], body["day_count"], body["place_id"]) == (None, None, None)
    assert http.get(EVENT + "?baseline=1971-2000").status_code == 422


def test_unknown_and_uncleared_events_are_not_found(clean: None, http: TestClient) -> None:
    insert(show="to_verify")
    for address in (EVENT, "/api/app/ocean/events/nowhere"):
        answer = http.get(address)
        assert (answer.status_code, answer.headers["cache-control"]) == (404, "no-store")
