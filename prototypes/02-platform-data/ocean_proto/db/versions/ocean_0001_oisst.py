"""OISST evidence and per-cell observations

Revision ID: ocean_0001_oisst
Revises:
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0001_oisst"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.create_table(
        "ocean_evidence",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("dataset_id", sa.Text(), nullable=False),
        sa.Column("dataset_version", sa.Text(), nullable=False),
        sa.Column("dataset_doi", sa.Text(), nullable=False),
        sa.Column("variables", sa.Text(), nullable=False),
        sa.Column("obs_date", sa.Date(), nullable=False),
        sa.Column("file_name", sa.Text(), nullable=False),
        sa.Column("source_url", sa.Text(), nullable=False),
        sa.Column("product_state", sa.Text(), nullable=False),
        sa.Column("retrieved_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("size_bytes", sa.BigInteger(), nullable=False),
        sa.Column("sha256", sa.Text(), nullable=False),
        sa.UniqueConstraint("file_name", "sha256", name="ocean_evidence_file_sha"),
        schema=schema,
    )
    op.create_table(
        "ocean_observation",
        sa.Column("obs_date", sa.Date(), primary_key=True),
        sa.Column("cell_id", sa.Text(), primary_key=True),
        sa.Column("lat0", sa.SmallInteger(), nullable=False),
        sa.Column("lon0", sa.SmallInteger(), nullable=False),
        sa.Column("sst_mean", sa.Float(), nullable=False),
        sa.Column("anom_mean", sa.Float()),
        sa.Column("n_valid", sa.Integer(), nullable=False),
        sa.Column("coverage", sa.Float(), nullable=False),
        sa.Column("evidence_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        schema=schema,
    )


def downgrade() -> None:
    schema = context.config.attributes["plane"]
    op.drop_table("ocean_observation", schema=schema)
    op.drop_table("ocean_evidence", schema=schema)
