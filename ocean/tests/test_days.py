"""Routes 26 and 27, on day files and rows made up for the test."""

from __future__ import annotations

import json
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

import pytest
from fastapi.testclient import TestClient
from synthetic import band_grid, daily_evidence, day_file

from bathys_ocean import dayfile, days, oisst
from bathys_ocean.tables import ocean_dataset, ocean_evidence, ocean_run

INDEX = "/api/app/ocean/days"
NEWEST = date(1999, 3, 10)
ONE = f"{INDEX}/{NEWEST}"
REV = "0123456789abcdef"
DAILY = "public, max-age=300, s-maxage=900"
UNAVAILABLE = {"state": "unavailable", "first_day": None, "last_day": None, "missing": []}


@pytest.fixture
def root(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path / "data"))
    return tmp_path / "data"


@pytest.fixture
def conn(database: None, root: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Any]:
    from podcast_scraper.db.engines import rw_engine

    monkeypatch.setattr(days, "_today", lambda: NEWEST + timedelta(days=1))
    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as c:
        for table in (ocean_evidence, ocean_dataset, ocean_run):
            c.execute(table.delete())
        yield c


def folder(root: Path, day: date) -> Path:
    return dayfile.day_dir(dayfile.maps_dir(root), day)


def pointed(root: Path, day: date, evidence_id: int, rev: str = REV) -> None:
    """A day's ``current.json`` and the file it names; no route here reads the file's bytes."""
    folder(root, day).mkdir(parents=True, exist_ok=True)
    (folder(root, day) / f"{rev}.bin.gz").write_bytes(b"not read")
    pointer = {"rev": rev, "evidence_id": evidence_id}
    (folder(root, day) / "current.json").write_text(json.dumps(pointer))


def held(conn: Any, root: Path, day: date, state: str = "final", show: str = "yes") -> int:
    evidence_id = daily_evidence(conn, day, state, show=show)
    pointed(root, day, evidence_id)
    return evidence_id


def ran(conn: Any, day: date, job: str = "oisst.daily", status: str = "succeeded") -> None:
    at = datetime(day.year, day.month, day.day, 12, tzinfo=timezone.utc)
    conn.execute(
        ocean_run.insert().values(
            job=job,
            scheduled_for=at,
            attempt=1,
            started_at=at,
            finished_at=at,
            status=status,
            source_period=day.isoformat(),
        )
    )


def before(days_back: int) -> date:
    return NEWEST - timedelta(days=days_back)


def test_the_index_names_the_first_the_last_and_the_days_missing_between(
    conn: Any, root: Path, http: TestClient
) -> None:
    for back in (5, 4, 1, 0):
        held(conn, root, before(back))
    ran(conn, NEWEST)

    response = http.get(INDEX, params={"from": str(before(30)), "to": str(before(-30))})

    assert response.json() == {
        "state": "current",
        "first_day": str(before(5)),
        "last_day": str(NEWEST),
        "missing": [str(before(3)), str(before(2))],
    }
    assert response.headers["cache-control"] == DAILY


def test_without_a_window_the_index_is_the_366_days_to_the_newest_held(
    conn: Any, root: Path, http: TestClient
) -> None:
    for back in (366, 365, 0):
        held(conn, root, before(back))

    body = http.get(INDEX).json()

    assert (body["first_day"], body["last_day"]) == (str(before(365)), str(NEWEST))
    assert len(body["missing"]) == 364


def test_a_window_is_at_most_366_days_and_one_end_gives_the_other(
    conn: Any, root: Path, http: TestClient
) -> None:
    for back in (366, 365, 0):
        held(conn, root, before(back))

    widest = http.get(INDEX, params={"from": str(before(365)), "to": str(NEWEST)})
    wider = http.get(INDEX, params={"from": str(before(366)), "to": str(NEWEST)})
    onwards = http.get(INDEX, params={"from": str(before(366))}).json()
    up_to = http.get(INDEX, params={"to": str(before(1))}).json()

    assert widest.status_code == 200
    assert (wider.status_code, wider.headers["cache-control"]) == (422, "no-store")
    assert (onwards["first_day"], onwards["last_day"]) == (str(before(366)), str(before(365)))
    assert (up_to["first_day"], up_to["last_day"]) == (str(before(366)), str(before(365)))


@pytest.mark.parametrize("show", ["to_verify", "conditional", "no"])
def test_a_day_of_an_uncleared_dataset_is_on_neither_route(
    conn: Any, root: Path, http: TestClient, show: str
) -> None:
    held(conn, root, NEWEST, show=show)

    index = http.get(INDEX)
    one = http.get(ONE)

    assert (index.status_code, index.json()) == (200, UNAVAILABLE)
    assert (one.status_code, one.headers["cache-control"]) == (404, "no-store")


def test_an_uncleared_day_is_neither_listed_nor_the_newest(
    conn: Any, root: Path, http: TestClient
) -> None:
    held(conn, root, before(1))
    other = conn.execute(
        ocean_evidence.insert()
        .values(
            dataset_id="test-uncleared",
            dataset_version="test",
            obs_date=NEWEST,
            file_name="test-uncleared.nc",
            source_url="https://example.org/test-data/test-uncleared.nc",
            retrieved_at=datetime(2000, 1, 1, tzinfo=timezone.utc),
            size_bytes=0,
            sha256="0" * 64,
        )
        .returning(ocean_evidence.c.id)
    ).scalar_one()
    pointed(root, NEWEST, other)
    ran(conn, NEWEST)

    body = http.get(INDEX).json()

    assert (body["first_day"], body["last_day"]) == (str(before(1)), str(before(1)))
    assert http.get(ONE).status_code == 404
    assert http.get(f"{INDEX}/{before(1)}").json()["state"] == "current"


@pytest.mark.parametrize(
    "days_on, run_on, state", [(11, 11, "current"), (12, 12, "late"), (9, 0, "late")]
)
def test_the_state_follows_the_clock_and_the_runs(
    conn: Any,
    root: Path,
    http: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    days_on: int,
    run_on: int,
    state: str,
) -> None:
    held(conn, root, NEWEST)
    ran(conn, NEWEST + timedelta(days=run_on))
    monkeypatch.setattr(days, "_today", lambda: NEWEST + timedelta(days=days_on))

    assert http.get(INDEX).json()["state"] == state
    assert http.get(ONE).json()["state"] == state


def states(http: TestClient) -> set[str]:
    return {http.get(INDEX).json()["state"], http.get(ONE).json()["state"]}


@pytest.mark.parametrize("writer", ["oisst.daily", "dayfile.write"])
def test_either_writer_of_day_files_keeps_them_current(
    conn: Any, root: Path, http: TestClient, writer: str
) -> None:
    held(conn, root, NEWEST)
    other = "dayfile.write" if writer == "oisst.daily" else "oisst.daily"
    ran(conn, NEWEST, job=other, status="failed")
    ran(conn, NEWEST, job=writer)

    assert states(http) == {"current"}


def test_days_are_late_when_both_writers_fail_however_well_another_job_does(
    conn: Any, root: Path, http: TestClient
) -> None:
    held(conn, root, NEWEST)
    ran(conn, NEWEST, job="oisst.daily", status="failed")
    ran(conn, NEWEST, job="dayfile.write", status="failed")
    ran(conn, NEWEST, job="oisst.aggregate")

    assert states(http) == {"late"}


def test_a_backfill_of_old_days_does_not_make_an_old_newest_day_current(
    conn: Any, root: Path, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    held(conn, root, NEWEST)
    monkeypatch.setattr(days, "_today", lambda: NEWEST + timedelta(days=12))
    ran(conn, NEWEST + timedelta(days=12))
    ran(conn, NEWEST + timedelta(days=12), job="dayfile.write")

    assert states(http) == {"late"}


@pytest.mark.parametrize("error", [PermissionError(13, "denied"), OSError(5, "input/output")])
@pytest.mark.parametrize("url", [INDEX, ONE])
def test_a_pointer_that_cannot_be_read_is_a_503(
    conn: Any,
    root: Path,
    http: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    url: str,
    error: OSError,
) -> None:
    held(conn, root, NEWEST)

    def fails(_root: Path, _day: date) -> None:
        raise error

    monkeypatch.setattr(dayfile, "current", fails)

    response = http.get(url)

    assert (response.status_code, response.headers["cache-control"]) == (503, "no-store")


def test_a_folder_where_the_pointer_should_be_is_a_503(
    conn: Any, root: Path, http: TestClient
) -> None:
    held(conn, root, NEWEST)
    path = folder(root, NEWEST) / "current.json"
    path.unlink()
    path.mkdir()

    for url in (INDEX, ONE):
        response = http.get(url)
        assert (response.status_code, response.headers["cache-control"]) == (503, "no-store")


def test_a_file_where_a_days_folder_should_be_is_not_held(
    conn: Any, root: Path, http: TestClient
) -> None:
    held(conn, root, before(1))
    (folder(root, before(1)).parent / str(NEWEST)).write_bytes(b"not a folder")

    assert http.get(INDEX).json()["last_day"] == str(before(1))
    assert http.get(ONE).status_code == 404


def test_a_past_day_and_a_past_window_are_never_late(
    conn: Any, root: Path, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    held(conn, root, before(100))
    held(conn, root, NEWEST)
    monkeypatch.setattr(days, "_today", lambda: NEWEST + timedelta(days=30))

    past = http.get(INDEX, params={"to": str(before(50))}).json()

    assert (past["state"], past["last_day"]) == ("current", str(before(100)))
    assert http.get(f"{INDEX}/{before(100)}").json()["state"] == "current"
    assert http.get(INDEX).json()["state"] == "late"
    assert http.get(ONE).json()["state"] == "late"


def test_with_nothing_held_the_index_is_unavailable(
    conn: Any, root: Path, http: TestClient
) -> None:
    daily_evidence(conn, NEWEST)

    assert http.get(INDEX).json() == UNAVAILABLE
    assert http.get(ONE).status_code == 404


def test_one_day_gives_the_revision_the_file_route_serves_and_its_evidence(
    conn: Any, root: Path, http: TestClient
) -> None:
    evidence_id = daily_evidence(conn, NEWEST, "preliminary")
    path = day_file(root, NEWEST, band_grid({(360, 0): 20.0}), evidence_id)
    ran(conn, NEWEST)
    rev = path.name.removesuffix(".bin.gz")

    response = http.get(ONE)
    body = response.json()

    assert {k: v for k, v in body.items() if k != "evidence"} == {
        "day": str(NEWEST),
        "rev": rev,
        "evidence_id": evidence_id,
        "product_state": "preliminary",
        "state": "current",
    }
    (record,) = body["evidence"]
    assert (record["id"], record["dataset_id"]) == (evidence_id, oisst.DATASET_ID)
    assert record["credit_text"] == "TEST DATA: made up for a test, not an observation"
    assert record["short_name"] == "TEST DATA"
    assert response.headers["cache-control"] == DAILY
    file = http.get(f"/api/app/ocean/day-files/{NEWEST}", params={"rev": body["rev"]})
    assert (file.status_code, file.content[:4]) == (200, b"BSST")


def test_the_pair_is_the_files_even_when_the_database_holds_newer_evidence(
    conn: Any, root: Path, http: TestClient
) -> None:
    written = held(conn, root, NEWEST, "preliminary")
    newer = daily_evidence(conn, NEWEST, "final")

    body = http.get(ONE).json()

    assert newer > written
    assert (body["rev"], body["evidence_id"], body["product_state"]) == (
        REV,
        written,
        "preliminary",
    )
    assert [e["id"] for e in body["evidence"]] == [written]


def test_the_pair_comes_from_one_read_of_the_pointer(
    conn: Any, root: Path, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    first = held(conn, root, NEWEST, "preliminary")
    second = daily_evidence(conn, NEWEST, "final")
    (folder(root, NEWEST) / f"{'f' * 16}.bin.gz").write_bytes(b"not read")
    pointers = iter([{"rev": REV, "evidence_id": first}])
    rewritten = {"rev": "f" * 16, "evidence_id": second}
    monkeypatch.setattr(dayfile, "current", lambda _root, _day: next(pointers, rewritten))

    body = http.get(ONE).json()

    assert (body["rev"], body["evidence_id"]) == (REV, first)


@pytest.mark.parametrize(
    "pointer",
    [
        None,
        "{",
        "[]",
        '{"rev": "0123456789abcdef"}',
        '{"rev": "../../current.x", "evidence_id": 1}',
        '{"rev": "ffffffffffffffff", "evidence_id": 1}',
        '{"rev": "0123456789abcdef", "evidence_id": "1"}',
    ],
)
def test_a_day_without_a_usable_pointer_is_not_held(
    conn: Any, root: Path, http: TestClient, pointer: str | None
) -> None:
    held(conn, root, before(1))
    held(conn, root, NEWEST)
    path = folder(root, NEWEST) / "current.json"
    path.unlink()
    if pointer is not None:
        path.write_text(pointer)
    (folder(root, NEWEST).parent / "not-a-day").mkdir()

    assert http.get(INDEX).json()["last_day"] == str(before(1))
    one = http.get(ONE)
    assert (one.status_code, one.headers["cache-control"]) == (404, "no-store")


def test_a_pointer_to_another_days_evidence_is_not_held(
    conn: Any, root: Path, http: TestClient
) -> None:
    pointed(root, NEWEST, daily_evidence(conn, before(1)))

    assert http.get(INDEX).json() == UNAVAILABLE
    assert http.get(ONE).status_code == 404


@pytest.mark.parametrize("url", [INDEX, ONE])
def test_the_routes_answer_304(conn: Any, root: Path, http: TestClient, url: str) -> None:
    held(conn, root, NEWEST)

    first = http.get(url)
    again = http.get(url, headers={"If-None-Match": first.headers["etag"]})

    assert first.headers["cache-control"] == DAILY
    assert (again.status_code, again.content) == (304, b"")


@pytest.mark.parametrize(
    "url",
    [
        INDEX + "?from=soon",
        INDEX + "?from=1999-03-02&to=1999-03-01",
        INDEX + "/soon",
        INDEX + "/1999-02-30",
    ],
)
def test_a_bad_parameter_is_422(conn: Any, http: TestClient, url: str) -> None:
    assert http.get(url).status_code == 422


@pytest.mark.parametrize("query", ["?to=0001-01-01", "?from=9999-12-31"])
def test_the_ends_of_the_calendar_are_no_error(
    conn: Any, root: Path, http: TestClient, query: str
) -> None:
    held(conn, root, NEWEST)

    assert http.get(INDEX + query).status_code == 200


@pytest.mark.parametrize("url", [INDEX, ONE])
def test_the_routes_say_503_when_the_database_is_unreachable(
    root: Path, http: TestClient, monkeypatch: pytest.MonkeyPatch, url: str
) -> None:
    from sqlalchemy.exc import OperationalError

    def unreachable(run: Any) -> None:
        raise OperationalError("select", {}, Exception("down"))

    pointed(root, NEWEST, 1)
    monkeypatch.setattr("podcast_scraper.db.engines.read_with_retry", unreachable)

    response = http.get(url)

    assert (response.status_code, response.headers["cache-control"]) == (503, "no-store")


def test_the_index_says_503_when_the_day_files_cannot_be_listed(
    conn: Any, root: Path, http: TestClient
) -> None:
    dayfile.maps_dir(root).mkdir(parents=True)
    (dayfile.maps_dir(root) / "day").write_bytes(b"a file where the folder should be")

    response = http.get(INDEX)

    assert (response.status_code, response.headers["cache-control"]) == (503, "no-store")


@pytest.mark.parametrize("back, reads", [(0, 8), (7, 8), (8, 374), (300, 374), (380, 400)])
def test_the_newest_day_is_found_without_reading_a_whole_window(
    conn: Any, root: Path, monkeypatch: pytest.MonkeyPatch, back: int, reads: int
) -> None:
    all_days = [before(n) for n in range(399, -1, -1)]
    for day in all_days:
        folder(root, day).mkdir(parents=True)
    held(conn, root, before(back))
    held(conn, root, before(399))
    read: list[date] = []
    pointer = days._pointer
    monkeypatch.setattr(days, "_pointer", lambda r, d: read.append(d) or pointer(r, d))

    found = days._newest(conn, dayfile.maps_dir(), all_days)

    assert (found, len(read)) == (before(back), reads)
