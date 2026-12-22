"""The module's Alembic environment: the platform's runner with this module's metadata."""

from ocean_proto.tables import metadata
from podcast_scraper.db.migrations._env import run

run(metadata)
