"""Route 1's figure of the ocean's share in a marine heatwave, on rows made up for the test."""

from __future__ import annotations

import os
from datetime import date, timedelta
from typing import Any

import pytest
import synthetic
import test_event_list as listed
from fastapi.testclient import TestClient
from sqlalchemy.engine import Connection
from test_event_list import detected_day, NEWEST, ran

from bathys_ocean import oisst, runs, series_routes

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)

conn = listed.conn

TODAY = "/api/app/ocean/today"
SHOWN = NEWEST - timedelta(days=7)


@pytest.fixture(autouse=True)
def today(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST + timedelta(days=1))


def share(http: TestClient, query: str = "") -> dict[str, Any] | None:
    figures = http.get(TODAY + query).json()["figures"]
    return {f["key"]: f for f in figures}.get("heatwave_area_share")


def test_the_share_is_a_week_back_with_the_change_on_a_week(
    conn: Connection, http: TestClient
) -> None:
    detected_day(conn, NEWEST, share_percent=99.0, events_open=99)
    detected_day(conn, NEWEST - timedelta(days=6), share_percent=88.0, events_open=88)
    shown = detected_day(conn, SHOWN, share_percent=12.5, events_open=7)
    week_ago = detected_day(conn, SHOWN - timedelta(days=7), share_percent=10.0)
    ran(conn, NEWEST)

    body = http.get(TODAY).json()

    assert [f["key"] for f in body["figures"]] == ["sst", "sst_anomaly", "heatwave_area_share"]
    assert body["figures"][2] == {
        "key": "heatwave_area_share",
        "value": 12.5,
        "unit": "%",
        "baseline": "1982-2011",
        "delta": 2.5,
        "delta_basis": "week",
        "err": None,
        "as_of": SHOWN.isoformat(),
        "state": "current",
        "dataset_id": oisst.DATASET_ID,
        "evidence_id": [shown, week_ago],
    }
    assert body["events_open"] == 7
    assert [e["id"] for e in body["evidence"]] == [shown, week_ago]


def test_without_a_newer_row_the_newest_old_enough_is_shown(
    conn: Connection, http: TestClient
) -> None:
    detected_day(conn, NEWEST)
    older = detected_day(conn, NEWEST - timedelta(days=9), share_percent=4.0)

    figure = share(http)

    assert (figure["value"], figure["delta"], figure["delta_basis"], figure["evidence_id"]) == (
        4.0,
        None,
        None,
        [older],
    )


def test_no_row_old_enough_gives_no_value(conn: Connection, http: TestClient) -> None:
    detected_day(conn, NEWEST)

    body = http.get(TODAY).json()
    figure = share(http)

    assert (figure["value"], figure["as_of"], figure["state"], figure["evidence_id"]) == (
        None,
        None,
        "unavailable",
        [],
    )
    assert "events_open" not in body


@pytest.mark.parametrize("days_on, state", [(3, "current"), (4, "late")])
def test_lateness_is_judged_on_the_newest_detected_day(
    conn: Connection,
    http: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    days_on: int,
    state: str,
) -> None:
    detected_day(conn, NEWEST)
    detected_day(conn, SHOWN)
    ran(conn, NEWEST + timedelta(days=days_on))
    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST + timedelta(days=days_on))

    assert share(http)["state"] == state


def test_the_share_is_of_the_baseline_asked_for_and_of_this_method(
    conn: Connection, http: TestClient
) -> None:
    detected_day(conn, SHOWN, share_percent=12.5)
    detected_day(conn, NEWEST, share_percent=1.0)
    detected_day(conn, NEWEST, baseline="1991-2020")
    detected_day(conn, SHOWN, baseline="1991-2020", share_percent=8.0)
    synthetic.insert_detection_day(
        conn, NEWEST + timedelta(days=30), method_version="another", share_percent=50.0
    )

    assert share(http)["value"] == 12.5
    other = share(http, "?baseline=1991-2020")
    assert (other["value"], other["baseline"]) == (8.0, "1991-2020")


def test_no_day_before_2020_is_served(conn: Connection, http: TestClient) -> None:
    detected_day(conn, date(2020, 1, 9), share_percent=2.0)
    detected_day(conn, date(2020, 1, 2), share_percent=3.0)
    detected_day(conn, date(2019, 12, 26), share_percent=1.0)

    figure = share(http)

    assert (figure["as_of"], figure["delta"]) == ("2020-01-02", None)


def test_with_no_detection_row_there_is_no_figure_and_no_count(
    conn: Connection, http: TestClient
) -> None:
    synthetic.daily_evidence(conn, NEWEST)
    detected_day(conn, NEWEST, baseline="1991-2020")

    body = http.get(TODAY).json()

    assert set(body) == {"baseline", "figures", "evidence"}
    assert [f["key"] for f in body["figures"]] == ["sst", "sst_anomaly"]


@pytest.mark.parametrize("show", ["to_verify", "conditional", "no"])
def test_an_uncleared_dataset_has_no_share_and_no_count(
    conn: Connection, http: TestClient, show: str
) -> None:
    detected_day(conn, NEWEST, show=show)
    detected_day(conn, SHOWN, show=show)

    body = http.get(TODAY).json()

    assert (body["figures"], body["evidence"]) == ([], [])
    assert "events_open" not in body


def test_a_detection_run_records_its_newest_day(conn: Connection, http: TestClient) -> None:
    newest_day = runs.NEWEST_DAY["heatwave.detect"]
    assert newest_day() is None

    detected_day(conn, SHOWN)
    detected_day(conn, NEWEST, baseline="1991-2020")

    assert newest_day() == NEWEST
