"""One row per rendered map day

Revision ID: ocean_0006_map
Revises: ocean_0005_area
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0006_map"
down_revision = "ocean_0005_area"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.create_table(
        "ocean_map_day",
        sa.Column("variable", sa.Text(), primary_key=True),
        sa.Column("day", sa.Date(), primary_key=True),
        sa.Column("rev", sa.Text(), nullable=False),
        sa.Column("unit", sa.Text(), nullable=False),
        sa.Column("climatology", sa.Text()),
        sa.Column("product_state", sa.Text()),
        sa.Column("palette_version", sa.Text(), nullable=False),
        sa.Column("max_zoom", sa.Integer(), nullable=False),
        sa.Column("rendered_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("evidence_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        schema=schema,
    )


def downgrade() -> None:
    op.drop_table("ocean_map_day", schema=context.config.attributes["plane"])
