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
