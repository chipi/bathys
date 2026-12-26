"""The extension's migrations, from an empty database, build the tables the code declares."""

from __future__ import annotations

import os

import pytest
from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url

from bathys_ocean import EXTENSION
from bathys_ocean.tables import metadata

pytestmark = pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)


def test_upgrade_from_empty_matches_the_declared_tables(database: None) -> None:
    from podcast_scraper.db import migrate

    history = migrate.module_history(EXTENSION.database)
    url = make_url(os.environ["PODCAST_DATABASE_URL"]).set(drivername="postgresql+psycopg")
    engine = create_engine(url, connect_args={"options": "-csearch_path=player"})
    try:
        with engine.connect() as conn:
            context = MigrationContext.configure(
                conn,
                opts={
                    "version_table": history.version_table,
                    "compare_type": True,
                    # The platform's tables share the schema; only ours are compared.
                    "include_name": lambda name, kind, parent: kind != "table"
                    or name.startswith("ocean_"),
                },
            )
            assert context.get_current_revision() == migrate.head_revision(history=history)
            assert compare_metadata(context, metadata) == []
    finally:
        engine.dispose()


def test_the_newest_migrations_downgrade_and_upgrade_again(database: None) -> None:
    from alembic import command
    from podcast_scraper.db import migrate
    from sqlalchemy import inspect

    history = migrate.module_history(EXTENSION.database)
    url = make_url(os.environ["PODCAST_DATABASE_URL"]).set(drivername="postgresql+psycopg")
    engine = create_engine(url, connect_args={"options": "-csearch_path=player"})

    def move(step, revision: str) -> set[str]:
        with engine.begin() as conn:
            step(migrate._config("player", conn, history), revision)
        return {n for n in inspect(engine).get_table_names("player") if n.startswith("ocean_")}

    try:
        head = {table.name for table in metadata.tables.values()}
        held = move(command.upgrade, "head")
        assert head <= held
        below_0013 = move(command.downgrade, "ocean_0012_detection")
        assert held - below_0013 == {"ocean_place_heatwave"}
        below_0012 = move(command.downgrade, "ocean_0011_floats")
        assert below_0013 - below_0012 == {
            "ocean_detection_day",
            "ocean_event_day",
            "ocean_event_place",
        }
        below_0011 = move(command.downgrade, "ocean_0010_series")
        assert below_0012 - below_0011 == {"ocean_float"}
        below_0010 = move(command.downgrade, "ocean_0009_climatology")
        assert below_0011 - below_0010 == {"ocean_region", "ocean_region_value"}
        below_0009 = move(command.downgrade, "ocean_0008_err")
        assert below_0010 - below_0009 == {"ocean_climatology"}
        assert move(command.upgrade, "head") == held
        with engine.connect() as conn:
            context = MigrationContext.configure(
                conn,
                opts={
                    "version_table": history.version_table,
                    "compare_type": True,
                    "include_name": lambda name, kind, parent: kind != "table"
                    or name.startswith("ocean_"),
                },
            )
            assert compare_metadata(context, metadata) == []
    finally:
        engine.dispose()
