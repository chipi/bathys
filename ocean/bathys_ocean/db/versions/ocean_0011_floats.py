"""The latest position of each Argo float

Revision ID: ocean_0011_floats
Revises: ocean_0010_series
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0011_floats"
down_revision = "ocean_0010_series"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.create_table(
        "ocean_float",
        sa.Column("platform_id", sa.Text(), primary_key=True),
        sa.Column("profiled_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("lon", sa.Float(), nullable=False),
        sa.Column("lat", sa.Float(), nullable=False),
        sa.Column("evidence_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        schema=schema,
    )


def downgrade() -> None:
    op.drop_table("ocean_float", schema=context.config.attributes["plane"])
