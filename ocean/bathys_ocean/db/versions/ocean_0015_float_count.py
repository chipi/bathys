"""How many Argo floats sent a profile in the 30 days to the newest one of each index read (D270)

Revision ID: ocean_0015_float_count
Revises: ocean_0014_dataset_short_name
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0015_float_count"
down_revision = "ocean_0014_dataset_short_name"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.create_table(
        "ocean_float_count",
        sa.Column("evidence_id", sa.Integer(), primary_key=True, autoincrement=False),
        sa.Column("window_first", sa.Date(), nullable=False),
        sa.Column("window_last", sa.Date(), nullable=False),
        sa.Column("floats", sa.Integer(), nullable=False),
        sa.Column("without_position", sa.Integer(), nullable=False),
        # A count never outlives its evidence: without the record it is not shown.
        sa.ForeignKeyConstraint(
            ["evidence_id"], [f"{schema}.ocean_evidence.id"], ondelete="CASCADE"
        ),
        schema=schema,
    )


def downgrade() -> None:
    op.drop_table("ocean_float_count", schema=context.config.attributes["plane"])
