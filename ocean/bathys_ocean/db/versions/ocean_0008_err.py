"""The mean of the source's error estimate beside each cell's values (D36)

Revision ID: ocean_0008_err
Revises: ocean_0007_drop_map_day
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0008_err"
down_revision = "ocean_0007_drop_map_day"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.add_column("ocean_observation", sa.Column("err_mean", sa.Float()), schema=schema)


def downgrade() -> None:
    op.drop_column("ocean_observation", "err_mean", schema=context.config.attributes["plane"])
