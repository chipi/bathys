"""The count of floats that sent a profile in the last 30 days, and route 1's figure of it, on
made-up indexes."""

from __future__ import annotations

import logging
import os
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, select
from sqlalchemy.engine import make_url
from synthetic import argo_index, argo_line

from bathys_ocean import argo, EXTENSION, series_routes
from bathys_ocean.tables import (
    ocean_dataset,
    ocean_evidence,
    ocean_float,
    ocean_float_count,
    ocean_run,
)

TODAY = "/api/app/ocean/today"
FIGURE = "argo_floats_30_days"
UPDATED = datetime(1999, 3, 11, 1, 0, tzinfo=timezone.utc)
NEWEST = datetime(1999, 3, 10, 12, 0, tzinfo=timezone.utc)
# The first of the 30 days that end on 10 March 1999.
FIRST = datetime(1999, 2, 9, tzinfo=timezone.utc)
log = logging.getLogger(__name__)


def before(days: int) -> datetime:
    return NEWEST - timedelta(days=days)


def index(tmp_path: Path, made: list[str], name: str = "index.txt") -> Path:
    return argo_index(tmp_path / name, made, updated=UPDATED)


def made() -> list[str]:
    """Four floats in the window, two of them never placed in it; two outside it."""
    return [
        argo_line(9900001, NEWEST, 1.0, 1.0),
        argo_line(9900001, before(10), 1.0, 1.0, cycle=2),
        argo_line(9900002, FIRST, 2.0, 2.0),
        argo_line(9900003, before(1), "", ""),
        argo_line(9900004, before(2), "99999.", "99999."),
        # Placed only before the window, so none of its profiles in the window has a position.
        argo_line(9900004, before(100), 4.0, 4.0, cycle=2),
        argo_line(9900005, FIRST - timedelta(seconds=1), 5.0, 5.0),
        argo_line(9900006, before(200), "", ""),
        # Rejected lines, and so no float.
        argo_line(9900007, before(1), 91.0, 0.0),
        argo_line(9900008, "", 1.0, 1.0),
    ]


def test_every_float_with_a_dated_profile_in_the_30_days_is_counted(tmp_path: Path) -> None:
    found = argo.read_index(index(tmp_path, made()))

    assert found.count == argo.Count(date(1999, 2, 9), date(1999, 3, 10), 4, 2)


def test_the_window_ends_on_the_newest_dated_profile_with_or_without_a_position(
    tmp_path: Path,
) -> None:
    lines = [argo_line(9900001, before(40), 1.0, 1.0), argo_line(9900002, NEWEST, "", "")]

    found = argo.read_index(index(tmp_path, lines))

    assert found.count == argo.Count(date(1999, 2, 9), date(1999, 3, 10), 1, 1)
    # The floats layer keeps its own window, which ends on the newest placed profile.
    assert list(found.floats) == ["9900001"]


@pytest.fixture
def root(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path / "data"))
    return tmp_path / "data"


@pytest.fixture
def conn(database: None, root: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Any]:
    from podcast_scraper.db.engines import rw_engine

    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST.date() + timedelta(days=1))
    with rw_engine().connect().execution_options(isolation_level="AUTOCOMMIT") as c:
        for table in (ocean_float_count, ocean_float, ocean_evidence, ocean_dataset, ocean_run):
            c.execute(table.delete())
        yield c


def command(path: Path) -> int:
    return argo.run_cli(argo.parse(["--file", str(path)]), log)


def counted(conn: Any) -> list[tuple]:
    table = ocean_float_count
    stmt = select(
        table.c.window_first, table.c.window_last, table.c.floats, table.c.without_position
    ).order_by(table.c.evidence_id)
    return [tuple(row) for row in conn.execute(stmt)]


def shown(conn: Any) -> None:
    conn.execute(ocean_dataset.update().values(show="yes", show_basis="test"))


def figure(http: TestClient) -> dict | None:
    response = http.get(TODAY)
    assert response.status_code == 200, response.text
    return next((f for f in response.json()["figures"] if f["key"] == FIGURE), None)


def test_each_index_read_stores_one_row_with_its_evidence(
    conn: Any, root: Path, tmp_path: Path
) -> None:
    path = index(tmp_path, made())
    assert command(path) == 0
    assert command(path) == 0

    assert counted(conn) == [(date(1999, 2, 9), date(1999, 3, 10), 4, 2)]
    evidence = conn.execute(select(ocean_evidence.c.id)).scalar_one()
    assert conn.execute(select(ocean_float_count.c.evidence_id)).scalar_one() == evidence

    late = [*made(), argo_line(9900009, before(3), 9.0, 9.0)]
    assert command(index(tmp_path, late, "later.txt")) == 0

    assert [row[2] for row in counted(conn)] == [4, 5]


def test_a_file_read_before_the_count_existed_is_counted_when_it_is_read_again(
    conn: Any, root: Path, tmp_path: Path
) -> None:
    path = index(tmp_path, made())
    command(path)
    conn.execute(ocean_float_count.delete())

    assert command(path) == 0

    assert [row[2] for row in counted(conn)] == [4]


def test_route_1_serves_the_count_with_its_window_and_evidence(
    conn: Any, root: Path, tmp_path: Path, http: TestClient
) -> None:
    command(index(tmp_path, made()))
    shown(conn)
    evidence = conn.execute(select(ocean_evidence.c.id)).scalar_one()

    body = http.get(TODAY).json()

    assert [f for f in body["figures"] if f["key"] == FIGURE] == [
        {
            "key": FIGURE,
            "value": 4,
            "unit": "floats",
            "baseline": None,
            "delta": None,
            "delta_basis": None,
            "err": None,
            "as_of": "1999-03-10",
            "window": {"first": "1999-02-09", "last": "1999-03-10"},
            "state": "current",
            "dataset_id": argo.DATASET_ID,
            "evidence_id": [evidence],
        }
    ]
    assert type(figure(http)["value"]) is int
    (record,) = [e for e in body["evidence"] if e["id"] == evidence]
    assert (record["short_name"], record["credit_text"], record["dataset_doi"]) == (
        argo.SHORT_NAME,
        argo.CREDIT,
        argo.DOI,
    )


def test_the_newest_index_is_the_one_served(
    conn: Any, root: Path, tmp_path: Path, http: TestClient
) -> None:
    command(index(tmp_path, made()))
    command(index(tmp_path, [*made(), argo_line(9900009, before(3), 9.0, 9.0)], "later.txt"))
    shown(conn)

    assert figure(http)["value"] == 5


def test_with_no_count_held_the_figure_is_absent(
    conn: Any, root: Path, tmp_path: Path, http: TestClient
) -> None:
    command(index(tmp_path, made()))
    shown(conn)
    conn.execute(ocean_float_count.delete())

    assert figure(http) is None


@pytest.mark.parametrize("show", ["to_verify", "conditional", "no"])
def test_a_dataset_that_may_not_be_shown_gives_no_count(
    conn: Any, root: Path, tmp_path: Path, http: TestClient, show: str
) -> None:
    command(index(tmp_path, made()))
    conn.execute(ocean_dataset.update().values(show=show))

    body = http.get(TODAY).json()

    assert (body["figures"], body["evidence"]) == ([], [])


def test_the_state_follows_the_argo_job(
    conn: Any, root: Path, tmp_path: Path, http: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    command(index(tmp_path, made()))
    shown(conn)
    conn.execute(ocean_run.update().values(finished_at=NEWEST))

    assert figure(http)["state"] == "current"
    monkeypatch.setattr(series_routes, "_today", lambda: NEWEST.date() + timedelta(days=12))
    assert figure(http)["state"] == "late"


def test_the_migration_comes_off_and_goes_on_again(database: None) -> None:
    from alembic import command as alembic
    from podcast_scraper.db import migrate

    history = migrate.module_history(EXTENSION.database)
    url = make_url(os.environ["PODCAST_DATABASE_URL"]).set(drivername="postgresql+psycopg")
    engine = create_engine(url, connect_args={"options": "-csearch_path=player"})

    def move(step: Any, revision: str) -> bool:
        with engine.begin() as conn:
            step(migrate._config("player", conn, history), revision)
        return inspect(engine).has_table("ocean_float_count", "player")

    try:
        assert move(alembic.downgrade, "ocean_0014_dataset_short_name") is False
        assert move(alembic.upgrade, "head") is True
    finally:
        engine.dispose()
