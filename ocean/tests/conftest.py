"""A database of the tests' own on the compose server: a full reconcile would delete the rows of the
development database."""

from __future__ import annotations

import os
import subprocess
import sys
import uuid
from pathlib import Path
from typing import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url

from bathys_ocean import roots


# Not as a report header: `-q` leaves those out.
def pytest_sessionstart() -> None:
    roots.report()


@pytest.fixture(scope="module")
def database() -> Iterator[None]:
    from podcast_scraper.db.engines import reset_engines

    original = os.environ["PODCAST_DATABASE_URL"]
    name = f"ocean_test_{uuid.uuid4().hex[:12]}"
    url = make_url(original)
    admin = create_engine(url.set(drivername="postgresql+psycopg"), isolation_level="AUTOCOMMIT")
    with admin.connect() as c:
        c.execute(text(f"CREATE DATABASE {name}"))
    try:
        os.environ["PODCAST_DATABASE_URL"] = url.set(database=name).render_as_string(
            hide_password=False
        )
        subprocess.run(
            [sys.executable, "-m", "podcast_scraper.cli", "db", "upgrade", "--plane", "player"],
            check=True,
            capture_output=True,
        )
        reset_engines()
        yield
    finally:
        reset_engines()
        os.environ["PODCAST_DATABASE_URL"] = original
        with admin.connect() as c:
            c.execute(text(f"DROP DATABASE {name} WITH (FORCE)"))
        admin.dispose()


@pytest.fixture
def http(database: None, tmp_path: Path) -> Iterator[TestClient]:
    from podcast_scraper.server.app import create_app

    with TestClient(create_app(tmp_path)) as client:
        yield client
