"""The run detail of a job attempt, beside the platform's run record

Revision ID: ocean_0004_run
Revises: ocean_0003_events
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0004_run"
down_revision = "ocean_0003_events"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.create_table(
        "ocean_run",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("job", sa.Text(), nullable=False),
        sa.Column("dataset_id", sa.Text()),
        sa.Column("scheduled_for", sa.DateTime(timezone=True), nullable=False),
        sa.Column("attempt", sa.Integer(), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("finished_at", sa.DateTime(timezone=True)),
        sa.Column("status", sa.Text(), nullable=False),
        sa.Column("source_period", sa.Text(), nullable=False),
        sa.Column("records_written", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("error", sa.Text()),
        sa.Column("newest_value_day", sa.Date()),
        sa.Column("platform_run_id", sa.Text()),
        sa.UniqueConstraint(
            "job", "scheduled_for", "attempt", "source_period", name="ocean_run_attempt"
        ),
        sa.CheckConstraint(
            "status IN ('running', 'succeeded', 'failed', 'stale')", name="ocean_run_status_check"
        ),
        schema=schema,
    )


def downgrade() -> None:
    op.drop_table("ocean_run", schema=context.config.attributes["plane"])
