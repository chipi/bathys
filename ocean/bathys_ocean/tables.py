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
    JSON,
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

ocean_import = Table(
    "ocean_import",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("commit", Text),
    Column("imported_at", DateTime(timezone=True), nullable=False),
    Column("status", Text, nullable=False),
    Column("counts", JSON, nullable=False),
)

ocean_curated_record = Table(
    "ocean_curated_record",
    metadata,
    Column("kind", Text, primary_key=True),
    Column("id", Text, primary_key=True),
    Column("subkind", Text, nullable=False),
    Column("lon", Float),
    Column("lat", Float),
    Column("geometry", JSON(none_as_null=True)),
    Column("min_lon", Float),
    Column("min_lat", Float),
    Column("max_lon", Float),
    Column("max_lat", Float),
    Column("depth_m", Float),
    Column("position_precision", Text),
    Column("date_start", Date),
    Column("date_end", Date),
    Column("record_hash", Text, nullable=False),
    Column("import_id", Integer, ForeignKey("ocean_import.id"), nullable=False),
    Column("external_id", Text),
)

ocean_curated_relation = Table(
    "ocean_curated_relation",
    metadata,
    Column("from_kind", Text, primary_key=True),
    Column("from_id", Text, primary_key=True),
    Column("relation", Text, primary_key=True),
    Column("to_kind", Text, primary_key=True),
    Column("to_id", Text, primary_key=True),
    Column("on", Date),
)
