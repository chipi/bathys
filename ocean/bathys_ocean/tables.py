"""Extension-owned tables. Names carry the module prefix and no schema (ADR-172): the platform's
engines place them in the plane schema through ``schema_translate_map``."""

from __future__ import annotations

from sqlalchemy import (
    BigInteger,
    Column,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    MetaData,
    SmallInteger,
    Table,
    Text,
    UniqueConstraint,
)

metadata = MetaData()

ocean_evidence = Table(
    "ocean_evidence",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("dataset_id", Text, nullable=False),
    Column("dataset_version", Text, nullable=False),
    Column("dataset_doi", Text, nullable=False),
    Column("variables", Text, nullable=False),
    Column("obs_date", Date, nullable=False),
    Column("file_name", Text, nullable=False),
    Column("source_url", Text, nullable=False),
    Column("product_state", Text, nullable=False),
    Column("retrieved_at", DateTime(timezone=True), nullable=False),
    Column("size_bytes", BigInteger, nullable=False),
    Column("sha256", Text, nullable=False),
    UniqueConstraint("file_name", "sha256", name="ocean_evidence_file_sha"),
)

ocean_observation = Table(
    "ocean_observation",
    metadata,
    Column("obs_date", Date, primary_key=True),
    Column("cell_id", Text, primary_key=True),
    Column("lat0", SmallInteger, nullable=False),
    Column("lon0", SmallInteger, nullable=False),
    Column("sst_mean", Float, nullable=False),
    Column("anom_mean", Float),
    Column("n_valid", Integer, nullable=False),
    Column("coverage", Float, nullable=False),
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id"), nullable=False),
)
