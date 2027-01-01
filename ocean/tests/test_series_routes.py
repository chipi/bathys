"""Routes 1 and 2, on rows made up for the test."""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from typing import Any, Iterator

import pytest
from fastapi.testclient import TestClient
from synthetic import daily_evidence

from bathys_ocean import oisst, series_routes
from bathys_ocean.tables import ocean_dataset, ocean_evidence, ocean_region_value, ocean_run

TODAY = "/api/app/ocean/today"
SST = "/api/app/ocean/series/sst_global"
ANOM = "/api/app/ocean/series/sst_anomaly_global"
NEWEST = date(1999, 3, 10)


@pytest.fixture
def conn(database: None, monkeypatch: pytest.MonkeyPatch) -> Iterator[Any]:
    from podcast_scraper.db.engines import rw_engine

    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST + timedelta(days=1))
    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as c:
        for table in (ocean_region_value, ocean_evidence, ocean_dataset, ocean_run):
            c.execute(table.delete())
        yield c


def row(conn: Any, day: date, evidence_id: int, variable: str, mean: float, **more: Any) -> None:
    conn.execute(
        ocean_region_value.insert().values(
            **{
                "region_id": "global-60",
                "day": day,
                "step": "day",
                "variable": variable,
                "baseline": "",
                "mean": mean,
                "err_mean": 0.2,
                "product_state": "final",
                "days": 1,
                "evidence_id": evidence_id,
                **more,
            }
        )
    )


def held(conn: Any, day: date, sst: float, anom: float, show: str = "yes", **more: Any) -> int:
    evidence_id = daily_evidence(conn, day, more.get("product_state", "final"), show=show)
    row(conn, day, evidence_id, "sst", sst, **more)
    row(conn, day, evidence_id, "anom", anom, **more)
    return evidence_id


def ran(conn: Any, day: date, job: str = "oisst.aggregate", status: str = "succeeded") -> None:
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


def figures(http: TestClient) -> dict[str, dict]:
    return {f["key"]: f for f in http.get(TODAY).json()["figures"]}


def test_today_is_the_newest_day_with_the_change_on_a_week(conn: Any, http: TestClient) -> None:
    week_ago = held(conn, NEWEST - timedelta(days=7), 18.0, 0.4)
    held(conn, NEWEST - timedelta(days=6), 99.0, 9.0)
    newest = held(conn, NEWEST, 18.5, 0.61, product_state="preliminary")
    ran(conn, NEWEST)

    body = http.get(TODAY).json()

    assert set(body) == {"baseline", "figures", "evidence"}
    assert body["baseline"] == "1982-2011"
    sst, anom = body["figures"]
    assert sst == {
        "key": "sst",
        "value": 18.5,
        "unit": "degC",
        "baseline": None,
        "delta": pytest.approx(0.5),
        "delta_basis": "week",
        "err": 0.2,
        "as_of": "1999-03-10",
        "state": "current",
        "dataset_id": oisst.DATASET_ID,
        "evidence_id": [newest, week_ago],
    }
    assert (anom["key"], anom["value"], anom["baseline"]) == ("sst_anomaly", 0.61, "1971-2000")
    assert anom["delta"] == pytest.approx(0.21)
    records = {e["id"]: e["product_state"] for e in body["evidence"]}
    assert {e["short_name"] for e in body["evidence"]} == {"TEST DATA"}
    assert records == {newest: "preliminary", week_ago: "final"}


def test_the_change_is_absent_when_the_day_a_week_before_is_not_held(
    conn: Any, http: TestClient
) -> None:
    held(conn, NEWEST - timedelta(days=8), 18.0, 0.4)
    newest = held(conn, NEWEST, 18.5, 0.61)

    sst = figures(http)["sst"]

    assert (sst["delta"], sst["delta_basis"], sst["evidence_id"]) == (None, None, [newest])


@pytest.mark.parametrize(
    "days_on, run_on, state", [(11, 11, "current"), (12, 12, "late"), (9, 0, "late")]
)
def test_the_state_follows_the_clock_and_the_runs(
    conn: Any,
    http: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    days_on: int,
    run_on: int,
    state: str,
) -> None:
    held(conn, NEWEST, 18.5, 0.6)
    ran(conn, NEWEST + timedelta(days=run_on))
    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST + timedelta(days=days_on))

    assert figures(http)["sst"]["state"] == state
    assert http.get(ANOM).json()["state"] == state


def states(http: TestClient) -> set[str]:
    return {
        figures(http)["sst"]["state"],
        figures(http)["sst_anomaly"]["state"],
        http.get(SST).json()["state"],
        http.get(ANOM).json()["state"],
    }


def test_the_series_are_late_when_their_writer_fails_however_well_the_fetch_does(
    conn: Any, http: TestClient
) -> None:
    held(conn, NEWEST, 18.5, 0.6)
    ran(conn, NEWEST, job="oisst.daily")
    ran(conn, NEWEST, job="dayfile.write")
    ran(conn, NEWEST, status="failed")

    assert states(http) == {"late"}


def test_the_series_writer_alone_keeps_them_current(conn: Any, http: TestClient) -> None:
    held(conn, NEWEST, 18.5, 0.6)
    ran(conn, NEWEST)

    assert states(http) == {"current"}


def test_a_backfill_of_old_days_does_not_make_an_old_newest_day_current(
    conn: Any, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    held(conn, NEWEST, 18.5, 0.6)
    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST + timedelta(days=12))
    ran(conn, NEWEST + timedelta(days=12))

    assert states(http) == {"late"}


def test_with_no_value_held_the_state_is_unavailable(conn: Any, http: TestClient) -> None:
    daily_evidence(conn, NEWEST)

    sst = figures(http)["sst"]
    body = http.get(SST).json()

    assert (sst["value"], sst["as_of"], sst["state"], sst["evidence_id"]) == (
        None,
        None,
        "unavailable",
        [],
    )
    assert (body["state"], body["points"], body["evidence"]) == ("unavailable", [], [])


@pytest.mark.parametrize("show", ["to_verify", "conditional", "no"])
def test_a_dataset_that_may_not_be_shown_has_no_figure_and_no_series(
    conn: Any, http: TestClient, show: str
) -> None:
    held(conn, NEWEST, 18.5, 0.6, show=show)

    body = http.get(TODAY).json()
    answered = http.get(SST)

    assert (body["figures"], body["evidence"]) == ([], [])
    assert (answered.status_code, answered.headers["cache-control"]) == (404, "no-store")


def test_a_series_has_a_point_a_day(conn: Any, http: TestClient) -> None:
    first = held(conn, NEWEST - timedelta(days=1), 18.0, 0.4)
    second = held(conn, NEWEST, 18.5, 0.6, product_state="preliminary")
    ran(conn, NEWEST)

    body = http.get(ANOM).json()

    assert {k: v for k, v in body.items() if k not in ("points", "evidence")} == {
        "series_id": "sst_anomaly_global",
        "variable": "anom",
        "unit": "degC",
        "climatology": "1971-2000",
        "step": "day",
        "state": "current",
    }
    assert body["points"] == [
        {
            "day": "1999-03-09",
            "value": 0.4,
            "err": 0.2,
            "product_state": "final",
            "evidence_id": first,
        },
        {
            "day": "1999-03-10",
            "value": 0.6,
            "err": 0.2,
            "product_state": "preliminary",
            "evidence_id": second,
        },
    ]
    assert sorted(e["id"] for e in body["evidence"]) == [first, second]
    assert {e["short_name"] for e in body["evidence"]} == {"TEST DATA"}
    assert http.get(SST).json()["climatology"] is None


def test_without_a_window_a_series_is_the_365_days_to_the_newest(
    conn: Any, http: TestClient
) -> None:
    held(conn, NEWEST - timedelta(days=365), 1.0, 0.1)
    held(conn, NEWEST - timedelta(days=364), 2.0, 0.2)
    held(conn, NEWEST, 3.0, 0.3)

    assert [p["value"] for p in http.get(SST).json()["points"]] == [2.0, 3.0]


def test_a_window_over_366_days_is_monthly(conn: Any, http: TestClient) -> None:
    held(conn, NEWEST, 18.5, 0.6)
    month = daily_evidence(conn, date(1998, 2, 1), mark="month")
    row(conn, date(1998, 3, 1), month, "sst", 17.0, step="month", days=31)
    row(conn, date(1999, 3, 1), month, "sst", 18.0, step="month", days=10)

    daily = http.get(SST, params={"from": "1998-03-10", "to": "1999-03-10"}).json()
    monthly = http.get(SST, params={"from": "1998-03-09", "to": "1999-03-10"}).json()

    assert (daily["step"], [p["value"] for p in daily["points"]]) == ("day", [18.5])
    assert monthly["step"] == "month"
    assert [(p["day"], p["value"], p["days"]) for p in monthly["points"]] == [
        ("1998-03-01", 17.0, 31),
        ("1999-03-01", 18.0, 10),
    ]


def test_a_past_window_is_current_and_never_late(
    conn: Any, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    held(conn, NEWEST - timedelta(days=100), 17.0, 0.4)
    held(conn, NEWEST, 18.5, 0.6)
    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST + timedelta(days=30))
    past = {"from": "1998-11-01", "to": "1998-12-31"}

    assert http.get(SST, params=past).json()["state"] == "current"
    assert http.get(SST).json()["state"] == "late"


@pytest.mark.parametrize(
    "url, status",
    [
        ("/api/app/ocean/series/sst_northern", 404),
        (SST + "?from=1999-03-02&to=1999-03-01", 422),
        (SST + "?from=soon", 422),
        (TODAY + "?baseline=1971-2000", 422),
    ],
)
def test_an_unknown_series_and_a_bad_parameter(
    conn: Any, http: TestClient, url: str, status: int
) -> None:
    held(conn, NEWEST, 18.5, 0.6)

    assert http.get(url).status_code == status


def test_the_first_day_of_the_calendar_is_no_error(conn: Any, http: TestClient) -> None:
    held(conn, NEWEST, 18.5, 0.6)

    assert http.get(SST, params={"to": "0001-01-01"}).status_code == 200


@pytest.mark.parametrize("url", [TODAY, SST])
def test_the_routes_are_cached_and_answer_304(conn: Any, http: TestClient, url: str) -> None:
    held(conn, NEWEST, 18.5, 0.6)

    first = http.get(url)
    again = http.get(url, headers={"If-None-Match": first.headers["etag"]})

    assert first.headers["cache-control"] == "public, max-age=300, s-maxage=900"
    assert (again.status_code, again.content) == (304, b"")


@pytest.mark.parametrize("url", [TODAY, SST])
def test_the_routes_say_503_when_the_database_is_unreachable(
    http: TestClient, monkeypatch: pytest.MonkeyPatch, url: str
) -> None:
    from sqlalchemy.exc import OperationalError

    def unreachable(run: Any) -> None:
        raise OperationalError("select", {}, Exception("down"))

    monkeypatch.setattr("podcast_scraper.db.engines.read_with_retry", unreachable)

    response = http.get(url)

    assert (response.status_code, response.headers["cache-control"]) == (503, "no-store")


def test_a_monthly_series_is_late_only_when_it_holds_the_newest_month(
    conn: Any, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    held(conn, NEWEST, 18.5, 0.6)
    ran(conn, NEWEST)
    month = daily_evidence(conn, date(1997, 2, 1), mark="month")
    row(conn, date(1997, 3, 1), month, "sst", 17.0, step="month", days=31)
    row(conn, date(1999, 3, 1), month, "sst", 18.0, step="month", days=10)
    newest = {"from": "1998-01-01", "to": "1999-03-10"}
    past = {"from": "1997-01-01", "to": "1999-02-28"}

    def state(params: dict) -> tuple[str, str]:
        body = http.get(SST, params=params).json()
        return body["step"], body["state"]

    assert state(newest) == ("month", "current")
    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST + timedelta(days=30))
    assert state(newest) == ("month", "late")
    assert state(past) == ("month", "current")
