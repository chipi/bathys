"""Drop the rows of the rendered map days: a day is one file, with no tiles (D96)

Revision ID: ocean_0007_drop_map_day
Revises: ocean_0006_map
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0007_drop_map_day"
down_revision = "ocean_0006_map"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.drop_table("ocean_map_day", schema=context.config.attributes["plane"])


def downgrade() -> None:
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
