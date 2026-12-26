"""Each place's own heatwave state

Revision ID: ocean_0013_place_heatwave
Revises: ocean_0012_detection
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0013_place_heatwave"
down_revision = "ocean_0012_detection"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.create_table(
        "ocean_place_heatwave",
        sa.Column("place_id", sa.Text(), primary_key=True),
        sa.Column("baseline", sa.Text(), primary_key=True),
        sa.Column("method_version", sa.Text(), primary_key=True),
        sa.Column("as_of", sa.Date(), nullable=False),
        sa.Column("started_on", sa.Date()),
        sa.Column("days", sa.Integer(), nullable=False),
        sa.Column("category", sa.SmallInteger()),
        sa.Column("highest_category", sa.SmallInteger()),
        sa.Column("offset_km", sa.Float(), nullable=False),
        sa.Column("evidence_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        schema=schema,
    )


def downgrade() -> None:
    op.drop_table("ocean_place_heatwave", schema=context.config.attributes["plane"])
