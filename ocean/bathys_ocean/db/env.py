"""The module's Alembic environment: the platform's runner with this module's metadata."""

from bathys_ocean.tables import metadata
from podcast_scraper.db.migrations._env import run

run(metadata)
