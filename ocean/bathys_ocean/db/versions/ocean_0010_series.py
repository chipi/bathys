"""Regions and their daily and monthly values, with the one global band

Revision ID: ocean_0010_series
Revises: ocean_0009_climatology
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0010_series"
down_revision = "ocean_0009_climatology"
branch_labels = None
depends_on = None


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    region = op.create_table(
        "ocean_region",
        sa.Column("region_id", sa.Text(), primary_key=True),
        sa.Column("scheme", sa.Text(), nullable=False),
        sa.Column("code", sa.Text(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("geometry", sa.JSON(), nullable=False),
        sa.Column("min_lon", sa.Float(), nullable=False),
        sa.Column("min_lat", sa.Float(), nullable=False),
        sa.Column("max_lon", sa.Float(), nullable=False),
        sa.Column("max_lat", sa.Float(), nullable=False),
        sa.Column("evidence_id", sa.Integer()),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        schema=schema,
    )
    op.create_table(
        "ocean_region_value",
        sa.Column("region_id", sa.Text(), primary_key=True),
        sa.Column("day", sa.Date(), primary_key=True),
        sa.Column("step", sa.Text(), primary_key=True),
        sa.Column("variable", sa.Text(), primary_key=True),
        sa.Column("baseline", sa.Text(), primary_key=True),
        sa.Column("mean", sa.Float()),
        sa.Column("min", sa.Float()),
        sa.Column("max", sa.Float()),
        sa.Column("coverage", sa.Float()),
        sa.Column("err_mean", sa.Float()),
        sa.Column("product_state", sa.Text()),
        sa.Column("days", sa.SmallInteger(), nullable=False),
        sa.Column("evidence_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["region_id"], [f"{schema}.ocean_region.region_id"]),
        sa.ForeignKeyConstraint(["evidence_id"], [f"{schema}.ocean_evidence.id"]),
        sa.CheckConstraint("step IN ('day', 'month')", name="ocean_region_value_step_check"),
        schema=schema,
    )
    ring = [[-180, -60], [180, -60], [180, 60], [-180, 60], [-180, -60]]
    op.bulk_insert(
        region,
        [
            {
                "region_id": "global-60",
                "scheme": "bathys",
                "code": "60S-60N",
                "name": "Global ocean, 60°S to 60°N",
                "geometry": {"type": "Polygon", "coordinates": [ring]},
                "min_lon": -180.0,
                "min_lat": -60.0,
                "max_lon": 180.0,
                "max_lat": 60.0,
            }
        ],
    )


def downgrade() -> None:
    schema = context.config.attributes["plane"]
    op.drop_table("ocean_region_value", schema=schema)
    op.drop_table("ocean_region", schema=schema)
