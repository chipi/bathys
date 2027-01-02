"""Bathys: the ``ocean`` platform extension (ADR-168)."""

from __future__ import annotations

from pathlib import Path
from typing import Sequence

from podcast_scraper.extensions import CliCommand, DataJob, DbModule, Extension, RouterMount


def _routers() -> Sequence[RouterMount]:
    from .routes import router

    return [RouterMount(router=router, plane="app")]


def _database() -> DbModule:
    from .tables import metadata

    return DbModule(
        name="ocean",
        scripts=Path(__file__).parent / "db",
        metadata=metadata,
        planes=("player",),
    )


def _job_kinds() -> dict:
    from . import jobs

    return {jobs.JOB_KIND: jobs.run_daily}


def _data_jobs() -> dict[str, DataJob]:
    from . import data_jobs, feeds

    return {**data_jobs.DATA_JOBS, **feeds.JOBS}


def _content_types() -> Sequence:
    from . import item_types

    return item_types.TYPES


def _transports() -> Sequence:
    from . import item_types

    return item_types.TRANSPORTS


def _cli() -> dict:
    from . import (
        argo,
        climatology,
        comparison,
        curated,
        datasets,
        dayfile,
        detect,
        detection_prune,
        el_nino,
        interactive_build,
        items_store,
        jobs,
        load,
        marine_heatwaves,
        measure,
        obs,
        ocean_floats,
        places_today,
        raw_prune,
        records,
        reef_heat,
        sea_ice,
        sea_slices,
        sea_this_month,
        sea_under,
        seas,
        series,
        slow_records,
        sources_report,
        temperature,
    )

    commands = {
        "argo-index": CliCommand(parse=argo.parse, run=argo.run_cli),
        "day-file": CliCommand(parse=dayfile.parse, run=dayfile.run_cli),
        "dataset-show": CliCommand(parse=datasets.parse, run=datasets.run_cli),
        "oisst-fetch": CliCommand(parse=jobs.parse, run=jobs.run_cli),
        "items-store": CliCommand(parse=items_store.parse, run=items_store.run_cli),
        "curated-import": CliCommand(parse=curated.parse, run=curated.run_cli),
        "comparison-record": CliCommand(parse=comparison.parse, run=comparison.run_cli),
        "days-load": CliCommand(parse=load.parse, run=load.run_cli),
        "heatwave-climatology": CliCommand(parse=climatology.parse, run=climatology.run_cli),
        "series-build": CliCommand(parse=series.parse, run=series.run_cli),
        "heatwave-detect": CliCommand(parse=detect.parse, run=detect.run_cli),
        "heatwave-measure": CliCommand(parse=measure.parse, run=measure.run_cli),
        "interactive-build": CliCommand(
            parse=interactive_build.parse, run=interactive_build.run_cli
        ),
        "ocean-temperature": CliCommand(parse=temperature.parse, run=temperature.run_cli),
        "marine-heatwaves": CliCommand(parse=marine_heatwaves.parse, run=marine_heatwaves.run_cli),
        "el-nino": CliCommand(parse=el_nino.parse, run=el_nino.run_cli),
        "seas": CliCommand(parse=seas.parse, run=seas.run_cli),
        "places-today": CliCommand(parse=places_today.parse, run=places_today.run_cli),
        "ocean-floats": CliCommand(parse=ocean_floats.parse, run=ocean_floats.run_cli),
        "sea-ice": CliCommand(parse=sea_ice.parse, run=sea_ice.run_cli),
        "reef-heat": CliCommand(parse=reef_heat.parse, run=reef_heat.run_cli),
        "sea-slices": CliCommand(parse=sea_slices.parse, run=sea_slices.run_cli),
        "sea-this-month": CliCommand(parse=sea_this_month.parse, run=sea_this_month.run_cli),
        "sea-under": CliCommand(parse=sea_under.parse, run=sea_under.run_cli),
        "records-write": CliCommand(parse=records.parse, run=records.run_cli),
        "sources-report": CliCommand(parse=sources_report.parse, run=sources_report.run_cli),
        "raw-prune": CliCommand(parse=raw_prune.parse, run=raw_prune.run_cli),
        "raw-restore": CliCommand(parse=raw_prune.parse_restore, run=raw_prune.run_restore_cli),
        "detection-prune": CliCommand(parse=detection_prune.parse, run=detection_prune.run_cli),
        "slow-records": CliCommand(parse=slow_records.parse, run=slow_records.run_cli),
        "datasets-export": CliCommand(parse=datasets.parse_export, run=datasets.run_export_cli),
    }
    return obs.observed(commands)


EXTENSION = Extension(
    name="ocean",
    routers=_routers,
    database=_database(),
    job_kinds=_job_kinds(),
    data_jobs=_data_jobs(),
    content_types=_content_types,
    transports=_transports,
    cli_commands=_cli(),
)
