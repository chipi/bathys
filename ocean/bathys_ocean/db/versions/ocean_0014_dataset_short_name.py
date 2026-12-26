"""The short name a page prints for a dataset (D206)

Revision ID: ocean_0014_dataset_short_name
Revises: ocean_0013_place_heatwave
"""

import sqlalchemy as sa
from alembic import context, op

revision = "ocean_0014_dataset_short_name"
down_revision = "ocean_0013_place_heatwave"
branch_labels = None
depends_on = None

# The names declared when this migration was written; a row of any other dataset takes its id.
NAMES = {
    "noaa-oisst-v2.1-avhrr": "NOAA OISST v2.1",
    "argo-gdac-profile-index": "Argo GDAC",
}


def upgrade() -> None:
    schema = context.config.attributes["plane"]
    op.add_column("ocean_dataset", sa.Column("short_name", sa.Text()), schema=schema)
    dataset = sa.table(
        "ocean_dataset",
        sa.column("dataset_id", sa.Text()),
        sa.column("short_name", sa.Text()),
        schema=schema,
    )
    for dataset_id, name in NAMES.items():
        op.execute(
            dataset.update().where(dataset.c.dataset_id == dataset_id).values(short_name=name)
        )
    op.execute(
        dataset.update()
        .where(dataset.c.short_name.is_(None))
        .values(short_name=dataset.c.dataset_id)
    )
    op.alter_column(
        "ocean_dataset", "short_name", existing_type=sa.Text(), nullable=False, schema=schema
    )


def downgrade() -> None:
    op.drop_column("ocean_dataset", "short_name", schema=context.config.attributes["plane"])
