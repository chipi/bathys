"""The data jobs the platform's jobs worker runs (RFC-141 §7; RFC-001).

The platform stores a failed job's exception text in its run row as it is (its issue 2842), so
every exception that leaves a job here carries a fixed text of this module."""

from __future__ import annotations

import logging
import os

from podcast_scraper.extensions import DataJob, JobRun

from . import argo, obs, runs

logger = logging.getLogger(__name__)

#: The command whose code path and run events the Argo job shares.
ARGO_COMMAND = "argo-index"
NO_DATA_DIR = f"OCEAN_DATA_DIR is not set: {argo.JOB} downloads nothing without it"
HELD = f"{argo.JOB} did not run: another process holds its lock"
FAILED = f"{argo.JOB} failed: see its ocean_run row and the worker's log"


class JobFailed(RuntimeError):
    """One of the fixed messages above, and nothing of the cause."""


def argo_index(run: JobRun) -> None:
    # A worker without the directory would fill one of its own with a new download of everything.
    if not os.environ.get("OCEAN_DATA_DIR"):
        raise JobFailed(NO_DATA_DIR)
    try:
        held = _argo_index(run)
    except Exception as exc:
        logger.error("%s: %s", argo.JOB, runs._short(exc))
        raise JobFailed(FAILED) from None
    if held is not None:
        raise JobFailed(held)


def _argo_index(run: JobRun) -> str | None:
    """The message the attempt fails with, ``None`` when it succeeded."""
    with obs.run(ARGO_COMMAND) as events:
        token = runs.worker_run.set(run.run_id)
        try:
            done, error, held = argo.attempt()
        finally:
            runs.worker_run.reset(token)
        events.exit_code = 1 if held or error else 0
    if held:
        return HELD
    if error:
        logger.error("%s: %s", argo.JOB, error)
        return FAILED
    counted = done["count"]
    run.record(
        {
            **{k: done[k] for k in ("floats", "written", "lines", "rejected", "no_position")},
            "reporting_floats": counted["floats"],
            "reporting_without_position": counted["without_position"],
        }
    )
    return None


DATA_JOBS = {argo.JOB: DataJob(run=argo_index, max_attempts=2, backoff_s=600)}
