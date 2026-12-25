"""Protected-area outlines as GeoJSON with their bounds

Revision ID: ocean_0005_area
Revises: ocean_0004_run
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0005_area"
down_revision = "ocean_0004_run"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.create_table(
        "ocean_protected_area",
        sa.Column("id", sa.Text(), primary_key=True),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("iucn_category", sa.Text()),
        sa.Column("geometry", sa.JSON(), nullable=False),
        sa.Column("min_lon", sa.Float(), nullable=False),
        sa.Column("min_lat", sa.Float(), nullable=False),
        sa.Column("max_lon", sa.Float(), nullable=False),
        sa.Column("max_lat", sa.Float(), nullable=False),
        sa.Column("evidence_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        schema=schema,
    )


def downgrade() -> None:
    op.drop_table("ocean_protected_area", schema=context.config.attributes["plane"])
