"""Events, the datasets their evidence is credited to, and record evidence

Revision ID: ocean_0003_events
Revises: ocean_0002_curated
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0003_events"
down_revision = "ocean_0002_curated"
branch_labels = None
depends_on = None

# Evidence of a record has no observed day, DOI, variables or product state of its own.
NOW_NULLABLE = (
    ("dataset_doi", sa.Text()),
    ("variables", sa.Text()),
    ("obs_date", sa.Date()),
    ("product_state", sa.Text()),
)


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    for name, type_ in NOW_NULLABLE:
        op.alter_column("ocean_evidence", name, existing_type=type_, nullable=True, schema=schema)
    for column in (
        sa.Column("kind", sa.Text(), nullable=False, server_default="observation"),
        sa.Column("provider_record_id", sa.Text()),
        sa.Column("period_start", sa.Date()),
        sa.Column("period_end", sa.Date()),
        sa.Column("bbox", sa.Text()),
        sa.Column("method_version", sa.Text()),
        sa.Column("climatology", sa.Text()),
        sa.Column("supersedes_id", sa.Integer()),
    ):
        op.add_column("ocean_evidence", column, schema=schema)
    op.create_table(
        "ocean_dataset",
        sa.Column("provider", sa.Text(), primary_key=True),
        sa.Column("dataset_id", sa.Text(), primary_key=True),
        sa.Column("title", sa.Text()),
        sa.Column("doi", sa.Text()),
        sa.Column("landing_url", sa.Text()),
        sa.Column("licence", sa.Text(), nullable=False),
        sa.Column("licence_url", sa.Text()),
        sa.Column("credit_text", sa.Text(), nullable=False),
        sa.Column("show", sa.Text(), nullable=False, server_default="to_verify"),
        sa.Column("show_basis", sa.Text()),
        sa.Column("cadence", sa.Text()),
        schema=schema,
    )
    op.create_table(
        "ocean_event",
        sa.Column("baseline", sa.Text(), primary_key=True),
        sa.Column("event_id", sa.Text(), primary_key=True),
        sa.Column("kind", sa.Text(), nullable=False),
        sa.Column("region_id", sa.Text()),
        sa.Column("other_region_ids", sa.JSON()),
        sa.Column("started_on", sa.Date(), nullable=False),
        sa.Column("ended_on", sa.Date()),
        sa.Column("severity_level", sa.SmallInteger()),
        sa.Column("status", sa.Text(), nullable=False),
        sa.Column("peak_anomaly", sa.Float()),
        sa.Column("peak_on", sa.Date()),
        sa.Column("area_km2", sa.Float()),
        sa.Column("lon", sa.Float()),
        sa.Column("lat", sa.Float()),
        sa.Column("min_lon", sa.Float()),
        sa.Column("min_lat", sa.Float()),
        sa.Column("max_lon", sa.Float()),
        sa.Column("max_lat", sa.Float()),
        sa.Column("merged_into", sa.Text()),
        sa.Column("split_from", sa.Text()),
        sa.Column("counterpart_id", sa.Text()),
        sa.Column("method_version", sa.Text(), nullable=False),
        sa.Column("evidence_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        sa.UniqueConstraint("event_id", name="ocean_event_event_id"),
        schema=schema,
    )


def downgrade() -> None:
    schema = context.config.attributes["plane"]
    op.drop_table("ocean_event", schema=schema)
    op.drop_table("ocean_dataset", schema=schema)
    evidence = sa.table("ocean_evidence", sa.column("kind", sa.Text()), schema=schema)
    op.execute(evidence.delete().where(evidence.c.kind == "record"))
    for name in (
        "supersedes_id",
        "climatology",
        "method_version",
        "bbox",
        "period_end",
        "period_start",
        "provider_record_id",
        "kind",
    ):
        op.drop_column("ocean_evidence", name, schema=schema)
    for name, type_ in NOW_NULLABLE:
        op.alter_column("ocean_evidence", name, existing_type=type_, nullable=False, schema=schema)
