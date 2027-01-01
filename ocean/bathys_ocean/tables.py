"""Extension-owned tables. Names carry the module prefix and no schema (ADR-172): the platform's
engines place them in the plane schema through ``schema_translate_map``."""

from __future__ import annotations

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    Column,
    Date,
    DateTime,
    Float,
    ForeignKey,
    func,
    Index,
    Integer,
    JSON,
    MetaData,
    SmallInteger,
    Table,
    Text,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import JSONB

metadata = MetaData()

ocean_evidence = Table(
    "ocean_evidence",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("dataset_id", Text, nullable=False),
    Column("dataset_version", Text, nullable=False),
    Column("dataset_doi", Text),
    Column("variables", Text),
    Column("obs_date", Date),
    Column("file_name", Text, nullable=False),
    Column("source_url", Text, nullable=False),
    Column("product_state", Text),
    Column("retrieved_at", DateTime(timezone=True), nullable=False),
    Column("size_bytes", BigInteger, nullable=False),
    Column("sha256", Text, nullable=False),
    Column("kind", Text, nullable=False, server_default="observation"),
    Column("provider_record_id", Text),
    Column("period_start", Date),
    Column("period_end", Date),
    Column("bbox", Text),
    Column("method_version", Text),
    Column("climatology", Text),
    Column("supersedes_id", Integer),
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
    Column("err_mean", Float),
    Column("n_valid", Integer, nullable=False),
    Column("coverage", Float, nullable=False),
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id"), nullable=False),
)

ocean_climatology = Table(
    "ocean_climatology",
    metadata,
    Column("method_version", Text, primary_key=True),
    Column("baseline", Text, primary_key=True),
    Column("doy", SmallInteger, primary_key=True, autoincrement=False),
    Column("percentile", SmallInteger, nullable=False),
    Column("file_name", Text, nullable=False),
    Column("sha256", Text, nullable=False),
    # Null for 29 February, which is filled from its neighbours and has no file of its own.
    Column("unsmoothed_file_name", Text),
    Column("unsmoothed_sha256", Text),
    Column("built_at", DateTime(timezone=True), nullable=False),
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id"), nullable=False),
)

ocean_region = Table(
    "ocean_region",
    metadata,
    Column("region_id", Text, primary_key=True),
    Column("scheme", Text, nullable=False),
    Column("code", Text, nullable=False),
    Column("name", Text, nullable=False),
    Column("geometry", JSON, nullable=False),
    Column("min_lon", Float, nullable=False),
    Column("min_lat", Float, nullable=False),
    Column("max_lon", Float, nullable=False),
    Column("max_lat", Float, nullable=False),
    # Null for a region Bathys defines itself: no provider's file says where it is.
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id")),
)

# The evidence is no part of the key: a region has one value for a day, and a rebuild replaces it.
ocean_region_value = Table(
    "ocean_region_value",
    metadata,
    Column("region_id", Text, ForeignKey("ocean_region.region_id"), primary_key=True),
    Column("day", Date, primary_key=True),
    Column("step", Text, primary_key=True),
    Column("variable", Text, primary_key=True),
    Column("baseline", Text, primary_key=True),
    Column("mean", Float),
    Column("min", Float),
    Column("max", Float),
    Column("coverage", Float),
    Column("err_mean", Float),
    Column("product_state", Text),
    Column("days", SmallInteger, nullable=False),
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id"), nullable=False),
    CheckConstraint("step IN ('day', 'month')", name="ocean_region_value_step_check"),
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

ocean_dataset = Table(
    "ocean_dataset",
    metadata,
    Column("provider", Text, primary_key=True),
    Column("dataset_id", Text, primary_key=True),
    Column("title", Text),
    Column("short_name", Text, nullable=False),
    Column("doi", Text),
    Column("landing_url", Text),
    Column("licence", Text, nullable=False),
    Column("licence_url", Text),
    Column("credit_text", Text, nullable=False),
    Column("show", Text, nullable=False, server_default="to_verify"),
    Column("show_basis", Text),
    Column("cadence", Text),
)

ocean_event = Table(
    "ocean_event",
    metadata,
    Column("baseline", Text, primary_key=True),
    Column("event_id", Text, primary_key=True),
    Column("kind", Text, nullable=False),
    Column("region_id", Text),
    Column("other_region_ids", JSON(none_as_null=True)),
    Column("started_on", Date, nullable=False),
    Column("ended_on", Date),
    Column("severity_level", SmallInteger),
    Column("status", Text, nullable=False),
    Column("peak_anomaly", Float),
    Column("peak_on", Date),
    Column("area_km2", Float),
    Column("lon", Float),
    Column("lat", Float),
    Column("min_lon", Float),
    Column("min_lat", Float),
    Column("max_lon", Float),
    Column("max_lat", Float),
    Column("merged_into", Text),
    Column("split_from", Text),
    Column("counterpart_id", Text),
    Column("method_version", Text, nullable=False),
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id"), nullable=False),
    UniqueConstraint("event_id", name="ocean_event_event_id"),
)

ocean_detection_day = Table(
    "ocean_detection_day",
    metadata,
    Column("method_version", Text, primary_key=True),
    Column("baseline", Text, primary_key=True),
    Column("day", Date, primary_key=True),
    Column("product_state", Text),
    Column("file_name", Text, nullable=False),
    Column("sha256", Text, nullable=False),
    Column("area_km2", Float, nullable=False),
    Column("share_percent", Float, nullable=False),
    Column("events_open", Integer, nullable=False),
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id"), nullable=False),
)

ocean_event_day = Table(
    "ocean_event_day",
    metadata,
    Column("event_id", Text, ForeignKey("ocean_event.event_id"), primary_key=True),
    Column("day", Date, primary_key=True),
    Column("anomaly", Float, nullable=False),
    Column("threshold", Float, nullable=False),
    Column("in_event", Boolean, nullable=False),
    Column("area_km2", Float),
    Column("err_mean", Float),
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id"), nullable=False),
)

ocean_event_place = Table(
    "ocean_event_place",
    metadata,
    Column("event_id", Text, ForeignKey("ocean_event.event_id"), primary_key=True),
    Column("place_id", Text, primary_key=True),
    Column("first_day", Date, nullable=False),
    Column("last_day", Date, nullable=False),
)

# Each place's own cell, whatever area it is in. No row: the place has no sea cell near it.
ocean_place_heatwave = Table(
    "ocean_place_heatwave",
    metadata,
    Column("place_id", Text, primary_key=True),
    Column("baseline", Text, primary_key=True),
    Column("method_version", Text, primary_key=True),
    Column("as_of", Date, nullable=False),
    # Null when the place is not in a heatwave on ``as_of``.
    Column("started_on", Date),
    Column("days", Integer, nullable=False),
    Column("category", SmallInteger),
    Column("highest_category", SmallInteger),
    Column("offset_km", Float, nullable=False),
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id"), nullable=False),
)

# The latest profile of each float in the newest index loaded; no history.
ocean_float = Table(
    "ocean_float",
    metadata,
    Column("platform_id", Text, primary_key=True),
    Column("profiled_at", DateTime(timezone=True), nullable=False),
    Column("lon", Float, nullable=False),
    Column("lat", Float, nullable=False),
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id"), nullable=False),
)

# One row per index file read: the floats with a dated profile in the 30 days to its newest one.
ocean_float_count = Table(
    "ocean_float_count",
    metadata,
    Column(
        "evidence_id",
        Integer,
        ForeignKey("ocean_evidence.id", ondelete="CASCADE"),
        primary_key=True,
        autoincrement=False,
    ),
    Column("window_first", Date, nullable=False),
    Column("window_last", Date, nullable=False),
    Column("floats", Integer, nullable=False),
    Column("without_position", Integer, nullable=False),
)

ocean_protected_area = Table(
    "ocean_protected_area",
    metadata,
    Column("id", Text, primary_key=True),
    Column("name", Text, nullable=False),
    Column("iucn_category", Text),
    Column("geometry", JSON, nullable=False),
    Column("min_lon", Float, nullable=False),
    Column("min_lat", Float, nullable=False),
    Column("max_lon", Float, nullable=False),
    Column("max_lat", Float, nullable=False),
    Column("evidence_id", Integer, ForeignKey("ocean_evidence.id"), nullable=False),
)

ocean_run = Table(
    "ocean_run",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("job", Text, nullable=False),
    Column("dataset_id", Text),
    Column("scheduled_for", DateTime(timezone=True), nullable=False),
    Column("attempt", Integer, nullable=False),
    Column("started_at", DateTime(timezone=True), nullable=False),
    Column("finished_at", DateTime(timezone=True)),
    Column("status", Text, nullable=False),
    Column("source_period", Text, nullable=False),
    Column("records_written", Integer, nullable=False, server_default="0"),
    Column("error", Text),
    Column("newest_value_day", Date),
    Column("platform_run_id", Text),
    UniqueConstraint("job", "scheduled_for", "attempt", "source_period", name="ocean_run_attempt"),
    CheckConstraint(
        "status IN ('running', 'succeeded', 'failed', 'stale')", name="ocean_run_status_check"
    ),
)

#: A source's numbers by period, as its provider labels the period (``values``).
ocean_series_value = Table(
    "ocean_series_value",
    metadata,
    Column("series_id", Text, primary_key=True),
    Column("period", Text, primary_key=True),
    Column("value", Float, nullable=False),
    Column("fetched_at", DateTime(timezone=True), nullable=False, server_default=func.now()),
)

#: What the platform stores as an item: sentences computed from the numbers held (``records``).
ocean_record = Table(
    "ocean_record",
    metadata,
    Column("natural_id", Text, primary_key=True),
    Column("content_type", Text, nullable=False),
    Column("source", Text, nullable=False),
    Column("period", Text, nullable=False),
    Column("period_start", Date),
    Column("period_end", Date),
    Column("title", Text, nullable=False),
    Column("text", Text, nullable=False),
    Column("figures", JSONB, nullable=False),
    Column("url", Text, nullable=False),
    Column("published_at", DateTime(timezone=True), nullable=False),
    Column("first_seen_at", DateTime(timezone=True), nullable=False, server_default=func.now()),
    Index("ocean_record_source", "source", "period"),
)
