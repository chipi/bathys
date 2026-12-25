"""Curated records, their relations and the import runs

Revision ID: ocean_0002_curated
Revises: ocean_0001_oisst
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0002_curated"
down_revision = "ocean_0001_oisst"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.create_table(
        "ocean_import",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("commit", sa.Text()),
        sa.Column("imported_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("status", sa.Text(), nullable=False),
        sa.Column("counts", sa.JSON(), nullable=False),
        schema=schema,
    )
    op.create_table(
        "ocean_curated_record",
        sa.Column("kind", sa.Text(), primary_key=True),
        sa.Column("id", sa.Text(), primary_key=True),
        sa.Column("subkind", sa.Text(), nullable=False),
        sa.Column("lon", sa.Float()),
        sa.Column("lat", sa.Float()),
        sa.Column("geometry", sa.JSON()),
        sa.Column("min_lon", sa.Float()),
        sa.Column("min_lat", sa.Float()),
        sa.Column("max_lon", sa.Float()),
        sa.Column("max_lat", sa.Float()),
        sa.Column("depth_m", sa.Float()),
        sa.Column("position_precision", sa.Text()),
        sa.Column("date_start", sa.Date()),
        sa.Column("date_end", sa.Date()),
        sa.Column("record_hash", sa.Text(), nullable=False),
        sa.Column("import_id", sa.Integer(), nullable=False),
        sa.Column("external_id", sa.Text()),
        sa.ForeignKeyConstraint(["import_id"], [f"{schema}.ocean_import.id"]),
        schema=schema,
    )
    op.create_table(
        "ocean_curated_relation",
        sa.Column("from_kind", sa.Text(), primary_key=True),
        sa.Column("from_id", sa.Text(), primary_key=True),
        sa.Column("relation", sa.Text(), primary_key=True),
        sa.Column("to_kind", sa.Text(), primary_key=True),
        sa.Column("to_id", sa.Text(), primary_key=True),
        sa.Column("on", sa.Date()),
        schema=schema,
    )


def downgrade() -> None:
    schema = context.config.attributes["plane"]
    op.drop_table("ocean_curated_relation", schema=schema)
    op.drop_table("ocean_curated_record", schema=schema)
    op.drop_table("ocean_import", schema=schema)
