"""Heatwave detection: each detected day, an event's days and the places it covered

Revision ID: ocean_0012_detection
Revises: ocean_0011_floats
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0012_detection"
down_revision = "ocean_0011_floats"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.create_table(
        "ocean_detection_day",
        sa.Column("method_version", sa.Text(), primary_key=True),
        sa.Column("baseline", sa.Text(), primary_key=True),
        sa.Column("day", sa.Date(), primary_key=True),
        sa.Column("product_state", sa.Text()),
        sa.Column("file_name", sa.Text(), nullable=False),
        sa.Column("sha256", sa.Text(), nullable=False),
        sa.Column("area_km2", sa.Float(), nullable=False),
        sa.Column("share_percent", sa.Float(), nullable=False),
        sa.Column("events_open", sa.Integer(), nullable=False),
        sa.Column("evidence_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        schema=schema,
    )
    op.create_table(
        "ocean_event_day",
        sa.Column("event_id", sa.Text(), primary_key=True),
        sa.Column("day", sa.Date(), primary_key=True),
        sa.Column("anomaly", sa.Float(), nullable=False),
        sa.Column("threshold", sa.Float(), nullable=False),
        sa.Column("in_event", sa.Boolean(), nullable=False),
        sa.Column("area_km2", sa.Float()),
        sa.Column("err_mean", sa.Float()),
        sa.Column("evidence_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["event_id"], [f"{schema}.ocean_event.event_id"]),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        schema=schema,
    )
    op.create_table(
        "ocean_event_place",
        sa.Column("event_id", sa.Text(), primary_key=True),
        sa.Column("place_id", sa.Text(), primary_key=True),
        sa.Column("first_day", sa.Date(), nullable=False),
        sa.Column("last_day", sa.Date(), nullable=False),
        sa.ForeignKeyConstraint(["event_id"], [f"{schema}.ocean_event.event_id"]),
        schema=schema,
    )


def downgrade() -> None:
    schema = context.config.attributes["plane"]
    op.drop_table("ocean_event_place", schema=schema)
    op.drop_table("ocean_event_day", schema=schema)
    op.drop_table("ocean_detection_day", schema=schema)
