"""Route 14 through the platform's real app, on one invented area."""

from __future__ import annotations

import os
from typing import Iterator

import pytest
import synthetic
from fastapi.testclient import TestClient

from bathys_ocean import areas, geometry

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

AT = "/api/app/ocean/protected-areas/at"
INSIDE = {"lat": -37, "lon": -126}
OUTSIDE = {"lat": -37, "lon": -100}


@pytest.fixture
def clean(database: None) -> Iterator[None]:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as c:
        synthetic.remove(c)
    yield
    with rw_engine().begin() as c:
        synthetic.remove(c)


def insert_area(**kwargs: str) -> int:
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().begin() as c:
        return synthetic.insert_area(c, **kwargs)


def names(http: TestClient, **point: float) -> list[str]:
    answer = http.get(AT, params=point)
    assert answer.status_code == 200
    return [a["name"] for a in answer.json()["areas"]]


def test_a_point_inside_gets_name_and_category_and_no_geometry(
    clean: None, http: TestClient
) -> None:
    evidence_id = insert_area()
    answer = http.get(AT, params=INSIDE)

    assert answer.status_code == 200
    body = answer.json()
    assert set(body) == {"state", "areas", "evidence"}
    assert body["state"] == "current"
    assert body["areas"] == [
        {
            "id": synthetic.AREA_ID,
            "name": synthetic.AREA_NAME,
            "iucn_category": synthetic.AREA_CATEGORY,
            "evidence_id": evidence_id,
        }
    ]
    assert [e["id"] for e in body["evidence"]] == [evidence_id]
    assert [e["short_name"] for e in body["evidence"]] == ["TEST DATA"] * 1
    assert "coordinates" not in answer.text
    assert answer.headers["cache-control"] == areas.MONTHLY
    again = http.get(AT, params=INSIDE, headers={"If-None-Match": answer.headers["etag"]})
    assert (again.status_code, again.content) == (304, b"")


def test_a_point_outside_gets_an_empty_list(clean: None, http: TestClient) -> None:
    insert_area()
    for point in (OUTSIDE, {"lat": -33, "lon": -120.5}):  # the second is inside the bounds
        body = http.get(AT, params=point).json()
        assert body == {"state": "current", "areas": [], "evidence": []}


@pytest.mark.parametrize(
    "lat,lon",
    [(-36, -130), (-32, -125), (-36.5, -121.5), (-41, -124), (-32, -121)],
    ids=["west edge", "north edge", "slanted edge", "vertex", "corner of the bounds"],
)
def test_a_point_on_the_outline_is_inside(
    clean: None, http: TestClient, lat: float, lon: float
) -> None:
    insert_area()
    assert names(http, lat=lat, lon=lon) == [synthetic.AREA_NAME]


def test_an_area_of_uncleared_terms_is_never_returned(clean: None, http: TestClient) -> None:
    empty = {"state": "unavailable", "areas": [], "evidence": []}
    assert http.get(AT, params=INSIDE).json() == empty
    insert_area(show="to_verify")
    assert http.get(AT, params=INSIDE).json() == empty


def test_the_list_is_capped(clean: None, http: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    insert_area(area_id="test-b")
    insert_area(area_id="test-a")
    monkeypatch.setattr(areas, "MAX_AREAS", 1)
    assert [a["id"] for a in http.get(AT, params=INSIDE).json()["areas"]] == ["test-a"]


@pytest.mark.parametrize(
    "query", ["", "?lat=0", "?lat=91&lon=0", "?lat=0&lon=181", "?lat=nan&lon=0"]
)
def test_a_malformed_point_is_422(database: None, http: TestClient, query: str) -> None:
    assert http.get(AT + query).status_code == 422


def square(west: float, south: float, east: float, north: float) -> list[list[float]]:
    return [[west, south], [east, south], [east, north], [west, north], [west, south]]


def test_a_hole_is_outside_and_its_edge_inside() -> None:
    holed = {"type": "Polygon", "coordinates": [square(0, 0, 10, 10), square(4, 4, 6, 6)]}
    assert geometry.contains(holed, 2, 2)
    assert not geometry.contains(holed, 5, 5)
    assert geometry.contains(holed, 4, 5)


def test_a_polygon_cut_at_the_180th_meridian() -> None:
    cut = {
        "type": "MultiPolygon",
        "coordinates": [[square(170, -10, 180, 0)], [square(-180, -10, -170, 0)]],
    }
    for lon in (175, 180, -180, -175):
        assert geometry.contains(cut, lon, -5)
    assert not geometry.contains(cut, 0, -5)


def test_a_line_is_refused() -> None:
    with pytest.raises(ValueError):
        geometry.contains({"type": "LineString", "coordinates": [[0, 0], [1, 1]]}, 0, 0)
