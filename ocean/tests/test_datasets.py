"""The dataset export and route 21, on rows made up for the test."""

from __future__ import annotations

import json
import subprocess
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

import pytest
from fastapi.testclient import TestClient

from bathys_ocean import argo, datasets_routes, dayfile, feeds, oisst, records, slow_records, values
from bathys_ocean.tables import (
    ocean_climatology,
    ocean_dataset,
    ocean_event,
    ocean_evidence,
    ocean_observation,
    ocean_protected_area,
    ocean_run,
    ocean_series_value,
)

URL = "/api/app/ocean/datasets"
RAN = date(1999, 3, 10)


@pytest.fixture
def conn(database: None) -> Iterator[Any]:
    """An autocommitting connection on an emptied database: the routes and the command read
    through their own."""
    from podcast_scraper.db.engines import rw_engine

    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as c:
        for table in (
            ocean_event,
            ocean_observation,
            ocean_climatology,
            ocean_protected_area,
            ocean_evidence,
            ocean_dataset,
            ocean_run,
            ocean_series_value,
        ):
            c.execute(table.delete())
        yield c


def dataset(
    conn: Any, dataset_id: str, show: str = "yes", provider: str = "A", **more: Any
) -> None:
    conn.execute(
        ocean_dataset.insert().values(
            provider=provider,
            dataset_id=dataset_id,
            licence="test licence",
            credit_text="TEST DATA",
            show=show,
            **{"short_name": "TEST DATA", **more},
        )
    )


def evidence(conn: Any, dataset_id: str, retrieved: datetime, **period: Any) -> None:
    conn.execute(
        ocean_evidence.insert().values(
            dataset_id=dataset_id,
            dataset_version="test",
            file_name=f"{dataset_id}-{retrieved.isoformat()}-{period}.test",
            source_url="https://example.org/test-data",
            retrieved_at=retrieved,
            size_bytes=0,
            sha256="0" * 64,
            **period,
        )
    )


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


def at(day: int, hour: int = 8) -> datetime:
    return datetime(1999, 3, day, hour, tzinfo=timezone.utc)


def export(out: Path, *extra: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, "-m", "podcast_scraper.cli", "datasets-export", "--out", str(out), *extra],
        capture_output=True,
        text=True,
    )


@pytest.mark.parametrize("show", ["to_verify", "conditional", "no"])
def test_a_dataset_that_may_not_be_shown_is_absent(conn: Any, http: TestClient, show: str) -> None:
    dataset(conn, "cleared")
    dataset(conn, "held-back", show=show)
    evidence(conn, "cleared", at(1), obs_date=RAN)
    evidence(conn, "held-back", at(2), obs_date=RAN)

    body = http.get(URL).json()

    assert [d["dataset_id"] for d in body["datasets"]] == ["cleared"]


def test_the_newest_retrieval_and_the_end_of_the_period_held(conn: Any, http: TestClient) -> None:
    dataset(conn, "b", provider="B")
    dataset(conn, "a", provider="C")
    dataset(conn, "never-fetched")
    evidence(conn, "b", at(9), obs_date=date(1999, 3, 1))
    evidence(conn, "b", at(2), obs_date=date(1999, 3, 7))
    evidence(conn, "a", at(3), period_start=date(1990, 1, 1), period_end=date(1998, 12, 31))

    listed = http.get(URL).json()["datasets"]

    assert [(d["provider"], d["dataset_id"], d["period_end"]) for d in listed] == [
        ("B", "b", "1999-03-07"),
        ("C", "a", "1998-12-31"),
    ]
    assert datetime.fromisoformat(listed[0]["retrieved_at"]) == at(9)
    assert set(listed[0]) == {
        "provider",
        "dataset_id",
        "short_name",
        "retrieved_at",
        "period_end",
        "state",
        "newest_day",
        "status",
        "asks",
        "slow",
    }
    assert [d["short_name"] for d in listed] == ["TEST DATA", "TEST DATA"]


def one(http: TestClient) -> dict:
    return http.get(URL).json()["datasets"][0]


@pytest.mark.parametrize(
    "value_age, run_age, status",
    [
        (11, 8, "current"),
        (12, 8, "waiting"),
        (11, 9, "delayed"),
        # No run of ours: the delay is not the provider's, however old the value.
        (30, 9, "delayed"),
    ],
)
def test_a_daily_source_says_whose_the_delay_is(
    conn: Any,
    http: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    value_age: int,
    run_age: int,
    status: str,
) -> None:
    dataset(conn, oisst.DATASET_ID)
    evidence(conn, oisst.DATASET_ID, at(10), obs_date=RAN - timedelta(days=value_age))
    ran(conn, RAN - timedelta(days=run_age))
    monkeypatch.setattr(datasets_routes, "_today", lambda: RAN)

    listed = one(http)

    assert (listed["status"], listed["asks"]) == (status, "weekly")
    assert listed["newest_day"] == listed["period_end"]
    assert listed["slow"] is False


@pytest.mark.parametrize(
    "value_age, run_age, status",
    [
        (300, 95, "current"),
        (301, 95, "waiting"),
        (300, 96, "delayed"),
        (None, 0, "unavailable"),
    ],
)
def test_a_slower_source_is_judged_by_its_feed_s_allowance_and_pace(
    conn: Any,
    http: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    value_age: int | None,
    run_age: int,
    status: str,
) -> None:
    newest = date(1998, 5, 17)
    heat = slow_records.HEAT.dataset_id
    dataset(conn, heat)
    evidence(conn, heat, at(1), period_end=date(1998, 12, 31))
    if value_age is not None:
        values.replace(conn, "heat-700-quarter", {"1998.375": 1.0})
    today = newest + timedelta(days=value_age or 0)
    ran(conn, today - timedelta(days=run_age), job="sea-heat")
    monkeypatch.setattr(datasets_routes, "_today", lambda: today)

    listed = one(http)

    assert (listed["status"], listed["asks"]) == (status, "quarterly")
    # The day of the newest number, not the end of its year.
    assert listed["newest_day"] == (None if value_age is None else newest.isoformat())
    assert listed["slow"] is True
    assert (listed["period_end"], listed["state"]) == ("1998-12-31", "current")


def test_the_atlas_and_a_dataset_loaded_once_cannot_be_late(conn: Any, http: TestClient) -> None:
    dataset(conn, "noaa-woa23", provider="A")
    dataset(conn, "loaded-once", provider="B")
    evidence(conn, "noaa-woa23", at(1), period_end=date(1992, 12, 31))
    evidence(conn, "loaded-once", at(1))

    listed = http.get(URL).json()["datasets"]

    assert [(d["status"], d["asks"], d["newest_day"]) for d in listed] == [
        (None, "edition", "1992-12-31"),
        (None, None, None),
    ]


def test_a_dataset_allowed_more_than_sixty_days_is_slow() -> None:
    slow = {one.feed for one in datasets_routes.FED.values() if datasets_routes.slow(one)}

    assert slow == {"feed.deep-sea", "feed.sea-level", "feed.ocean-heat", "feed.acidity"}


def test_every_dataset_a_feed_asks_for_says_how_often() -> None:
    fed = datasets_routes.FED

    assert {one.feed for one in fed.values()} == set(feeds.FEEDS)
    for rule in records.rules().values():
        assert rule.dataset in fed
    assert {fed[i].feed: datasets_routes.asks(fed[i]) for i in fed} == {
        "feed.temperature": "weekly",
        "feed.floats": "twice-weekly",
        "feed.sea-ice": "weekly",
        "feed.reef-heat": "weekly",
        "feed.deep-sea": "weekly",
        "feed.sea-level": "weekly",
        "feed.ocean-heat": "quarterly",
        "feed.acidity": "weekly",
        "feed.atlas": "edition",
    }


@pytest.mark.parametrize("days_on, state", [(0, "current"), (8, "current"), (9, "late")])
def test_the_state_of_the_daily_source_follows_the_clock(
    conn: Any, http: TestClient, monkeypatch: pytest.MonkeyPatch, days_on: int, state: str
) -> None:
    dataset(conn, oisst.DATASET_ID)
    evidence(conn, oisst.DATASET_ID, at(10), obs_date=RAN)
    ran(conn, RAN)
    monkeypatch.setattr(datasets_routes, "_today", lambda: RAN + timedelta(days=days_on))

    assert http.get(URL).json()["datasets"][0]["state"] == state


def test_the_daily_source_is_late_when_no_load_of_it_succeeded(
    conn: Any, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    dataset(conn, oisst.DATASET_ID)
    evidence(conn, oisst.DATASET_ID, at(10), obs_date=RAN)
    ran(conn, RAN, status="failed")
    # Writing a day file asks the provider nothing.
    ran(conn, RAN, job="dayfile.write")
    monkeypatch.setattr(datasets_routes, "_today", lambda: RAN)

    assert http.get(URL).json()["datasets"][0]["state"] == "late"


def test_the_floats_are_judged_by_their_own_job(
    conn: Any, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    dataset(conn, argo.DATASET_ID)
    evidence(conn, argo.DATASET_ID, at(10), obs_date=RAN)
    ran(conn, RAN)
    monkeypatch.setattr(datasets_routes, "_today", lambda: RAN)

    assert http.get(URL).json()["datasets"][0]["state"] == "late"

    ran(conn, RAN, job=argo.JOB)

    assert http.get(URL).json()["datasets"][0]["state"] == "current"


def test_the_daily_source_is_unavailable_with_no_dated_value(conn: Any, http: TestClient) -> None:
    dataset(conn, oisst.DATASET_ID)
    evidence(conn, oisst.DATASET_ID, at(10))

    listed = http.get(URL).json()["datasets"]

    assert (listed[0]["state"], listed[0]["period_end"]) == ("unavailable", None)


def test_a_dataset_with_no_daily_job_is_not_judged_by_the_daily_rule(
    conn: Any, http: TestClient
) -> None:
    dataset(conn, "loaded-once")
    evidence(conn, "loaded-once", at(1))

    assert http.get(URL).json()["datasets"][0]["state"] == "current"


def test_the_route_is_cached_and_answers_304(conn: Any, http: TestClient) -> None:
    dataset(conn, "a")
    evidence(conn, "a", at(1), obs_date=RAN)

    first = http.get(URL)
    again = http.get(URL, headers={"If-None-Match": first.headers["etag"]})

    assert first.headers["cache-control"] == "public, max-age=300, s-maxage=900"
    assert (again.status_code, again.content) == (304, b"")


def test_the_route_says_503_when_the_database_is_unreachable(
    http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    from sqlalchemy.exc import OperationalError

    def unreachable(run: Any) -> None:
        raise OperationalError("select", {}, Exception("down"))

    monkeypatch.setattr("podcast_scraper.db.engines.read_with_retry", unreachable)

    response = http.get(URL)

    assert (response.status_code, response.headers["cache-control"]) == (503, "no-store")


def test_the_snapshot_lists_every_dataset_with_its_rights(conn: Any, tmp_path: Path) -> None:
    dataset(
        conn,
        "sea",
        provider="B",
        title="Sea",
        landing_url="https://example.org/sea",
        licence_url="https://example.org/licence",
        show_basis="BA-03",
        cadence="daily",
    )
    dataset(conn, "unread", show="to_verify", provider="A")
    evidence(conn, "sea", at(2))
    evidence(conn, "sea", datetime(1999, 3, 4, 23, 30, tzinfo=timezone(timedelta(hours=-2))))
    out = tmp_path / "datasets.json"

    done = export(out)

    assert done.returncode == 0, done.stderr
    assert json.loads(done.stdout.splitlines()[-1]) == {"datasets": 2, "out": str(out)}
    assert json.loads(out.read_text(encoding="utf-8")) == [
        {
            "provider": "A",
            "dataset_id": "unread",
            "title": None,
            "short_name": None,
            "licence": None,
            "licence_url": None,
            "credit_text": None,
            "landing_url": None,
            "cadence": None,
            "show": "to_verify",
            "show_basis": None,
            "show_decided_on": None,
            "retrieved_at": None,
        },
        {
            "provider": "B",
            "dataset_id": "sea",
            "title": "Sea",
            "short_name": "TEST DATA",
            "licence": "test licence",
            "licence_url": "https://example.org/licence",
            "credit_text": "TEST DATA",
            "landing_url": "https://example.org/sea",
            "cadence": "daily",
            "show": "yes",
            "show_basis": "BA-03",
            "show_decided_on": None,
            # The UTC day.
            "retrieved_at": "1999-03-05",
        },
    ]


@pytest.mark.parametrize("show", ["to_verify", "conditional", "no"])
def test_the_snapshot_says_only_what_an_uncleared_dataset_is(
    conn: Any, tmp_path: Path, show: str
) -> None:
    dataset(
        conn,
        "held-back",
        show=show,
        title="Held back",
        landing_url="https://example.org/held-back",
        licence_url="https://example.org/licence",
        show_basis="a private note",
        cadence="daily",
    )
    evidence(conn, "held-back", at(2))
    out = tmp_path / "datasets.json"

    done = export(out)

    assert done.returncode == 0, done.stderr
    (entry,) = json.loads(out.read_text(encoding="utf-8"))
    assert {k: v for k, v in entry.items() if v is not None} == {
        "provider": "A",
        "dataset_id": "held-back",
        "title": "Held back",
        "show": show,
    }
    assert len(entry) == 13


def test_the_same_rows_give_the_same_bytes(conn: Any, tmp_path: Path) -> None:
    dataset(conn, "b", title="Température")
    dataset(conn, "a")
    first, second = tmp_path / "first.json", tmp_path / "second.json"
    assert export(first).returncode == 0
    # An update moves the row to the end of the table's own order.
    conn.execute(ocean_dataset.update().where(ocean_dataset.c.dataset_id == "b").values(show="yes"))

    assert export(second).returncode == 0

    assert first.read_bytes() == second.read_bytes()
    assert "Température".encode("utf-8") in first.read_bytes()
    assert first.read_bytes().endswith(b"\n")
    assert sorted(p.name for p in tmp_path.iterdir()) == ["first.json", "second.json"]


def test_an_empty_database_gives_empty_lists(conn: Any, http: TestClient, tmp_path: Path) -> None:
    out = tmp_path / "datasets.json"

    done = export(out)

    assert done.returncode == 0, done.stderr
    assert json.loads(out.read_text(encoding="utf-8")) == []
    assert http.get(URL).json() == {"datasets": []}


def test_the_command_exits_1_when_it_cannot_write_and_2_on_bad_arguments(
    conn: Any, tmp_path: Path
) -> None:
    missing = export(tmp_path / "no-such-folder" / "datasets.json")
    bad = export(tmp_path / "datasets.json", "--nope")

    assert (missing.returncode, missing.stdout) == (1, "")
    assert bad.returncode == 2
    assert list(tmp_path.iterdir()) == []


@pytest.mark.parametrize("name", [dayfile.SHORT_NAME, argo.SHORT_NAME])
def test_every_declared_dataset_has_a_short_name(name: str) -> None:
    assert name.strip() == name and 0 < len(name) <= 24
