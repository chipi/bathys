"""One row per day of year of each baseline's heatwave thresholds

Revision ID: ocean_0009_climatology
Revises: ocean_0008_err
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0009_climatology"
down_revision = "ocean_0008_err"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.create_table(
        "ocean_climatology",
        sa.Column("method_version", sa.Text(), primary_key=True),
        sa.Column("baseline", sa.Text(), primary_key=True),
        sa.Column("doy", sa.SmallInteger(), primary_key=True, autoincrement=False),
        sa.Column("percentile", sa.SmallInteger(), nullable=False),
        sa.Column("file_name", sa.Text(), nullable=False),
        sa.Column("sha256", sa.Text(), nullable=False),
        sa.Column("unsmoothed_file_name", sa.Text()),
        sa.Column("unsmoothed_sha256", sa.Text()),
        sa.Column("built_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("evidence_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        schema=schema,
    )


def downgrade() -> None:
    op.drop_table("ocean_climatology", schema=context.config.attributes["plane"])
