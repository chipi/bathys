"""What a data command reports: the platform's run events, its own log lines and its failures.

The event types and their fields are the platform pipeline's, so that one set of queries reads both;
the service name tells Bathys apart. Without the settings that name a destination, nothing leaves
the process."""

from __future__ import annotations

import logging
import os
import time
import uuid
from contextlib import contextmanager
from contextvars import ContextVar
from dataclasses import dataclass
from datetime import date, datetime, timezone
from typing import Iterator, Optional

from podcast_scraper.extensions import CliCommand

logger = logging.getLogger(__name__)

SERVICE = "bathys-pipeline"
#: Shared by the commands of one `make refresh`, so that they read as one morning's run.
REFRESH_ID_ENV = "BATHYS_REFRESH_ID"
_TRIGGERS = ("nightly", "manual", "reprocess", "backfill", "unknown")
#: The name the platform's CLI gives any of its subcommands that was given none.
_PLATFORM_DEFAULT_SERVICE = "podcast-pipeline"


@dataclass
class Run:
    command: str
    run_id: str
    exit_code: int = 0
    ok: int = 0
    failed: int = 0
    not_started: int = 0
    error_class: Optional[str] = None
    #: For a command that can go on from stored state: ``full`` or ``incremental``, and why.
    mode: Optional[str] = None
    why: Optional[str] = None


@dataclass
class Stage:
    attempts: int = 1
    records: Optional[int] = None

    def done(self, records: int) -> int:
        self.records = records
        return records


_current: ContextVar[Optional[Run]] = ContextVar("ocean_run_events", default=None)


def _emit(event_type: str, run_id: Optional[str], **fields) -> None:
    from podcast_scraper.obs.events import emit_event

    trigger = os.environ.get("PODCAST_RUN_TRIGGER", "").strip()
    emit_event(
        event_type,
        run_id=run_id,
        # Nothing of Bathys is scheduled: a run that does not say was started by a person.
        trigger=trigger if trigger in _TRIGGERS else "manual",
        refresh_id=os.environ.get(REFRESH_ID_ENV, "").strip() or None,
        **fields,
    )


def _flush_errors() -> None:
    try:
        import sentry_sdk
    except ImportError:
        return
    sentry_sdk.flush(timeout=2.0)


@contextmanager
def run(command: str) -> Iterator[Run]:
    """``pipeline_run.started`` before the block; ``.completed`` and ``run_timing`` after it."""
    from podcast_scraper.utils import correlation

    # The platform's CLI sets no logging up for an extension's command. A no-op when something has.
    logging.basicConfig(
        level=logging.INFO, format="%(asctime)s %(levelname)s [%(name)s] %(message)s"
    )
    if os.environ.get("OTEL_SERVICE_NAME", "") in ("", _PLATFORM_DEFAULT_SERVICE):
        os.environ["OTEL_SERVICE_NAME"] = SERVICE

    started = datetime.now(timezone.utc)
    this = Run(command, f"{command}-{started:%Y%m%dT%H%M%SZ}-{uuid.uuid4().hex[:6]}")
    previous = correlation.get_run_id()
    correlation.set_run_id(this.run_id)
    token = _current.set(this)
    clock = time.monotonic()
    _emit("pipeline_run.started", this.run_id, command=command, started_at=started.isoformat())
    raised: Optional[BaseException] = None
    try:
        yield this
    except BaseException as exc:
        raised = exc
        raise
    finally:
        _complete(this, raised, round(time.monotonic() - clock, 3))
        _current.reset(token)
        correlation.set_run_id(previous)
        _flush_errors()


def _complete(this: Run, raised: Optional[BaseException], duration_s: float) -> None:
    clean = raised is None and this.exit_code == 0
    ok, failed = this.ok, this.failed
    if not ok and not failed:
        ok, failed = (1, 0) if clean else (0, 1)
    if ok == 0 and (failed or not clean):
        status = "failed"
    elif failed or not clean:
        status = "partial"
    else:
        status = "succeeded"
    error_class = None
    if status == "failed":
        error_class = type(raised).__name__ if raised else this.error_class or "NonZeroExit"
    _emit(
        "pipeline_run.completed",
        this.run_id,
        command=this.command,
        status=status,
        ok=ok,
        failed=failed,
        not_started=this.not_started,
        duration_s=duration_s,
        error_class=error_class,
        **({"mode": this.mode, "mode_why": this.why} if this.mode else {}),
    )
    _emit("run_timing", this.run_id, command=this.command, run_duration_sec=duration_s)


@contextmanager
def stage(job: str, period: date) -> Iterator[Stage]:
    """One ``pipeline_stage`` event for one period of a job, after its retries. A failure is also
    sent to the error tracker: the jobs hand their errors back, so nothing else would."""
    this = _current.get()
    held = Stage()
    clock = time.monotonic()
    error: Optional[Exception] = None
    try:
        yield held
    except Exception as exc:
        error = exc
        raise
    finally:
        _stage_done(this, job, period, held, error, round(time.monotonic() - clock, 3))


def _stage_done(
    this: Optional[Run],
    job: str,
    period: date,
    held: Stage,
    error: Optional[Exception],
    duration_s: float,
) -> None:
    from podcast_scraper.utils import otel_init, sentry_init

    run_id = this.run_id if this else None
    status = "failed" if error else "ok"
    error_class = type(error).__name__ if error else None
    with otel_init.stage_span(
        job, run_id=run_id, duration_s=duration_s, status=status, error_class=error_class
    ):
        _emit(
            "pipeline_stage",
            run_id,
            command=this.command if this else None,
            stage=job,
            period=str(period),
            ran=True,
            status=status,
            error_class=error_class,
            duration_s=duration_s,
            attempts=held.attempts,
            records=held.records,
        )
    if error:
        sentry_init.capture_stage_exception(error, stage=job)
    if this:
        if error:
            this.failed += 1
            this.error_class = error_class
        else:
            this.ok += 1


def mode(mode: str, why: str) -> None:
    """What the run in progress computed again, for its ``pipeline_run.completed``."""
    this = _current.get()
    if this:
        this.mode, this.why = mode, why


def not_started(periods: int) -> None:
    """Periods a range was given and never tried."""
    this = _current.get()
    if this:
        this.not_started += periods


def feed_status(
    feed: str,
    *,
    late: bool,
    quiet: bool,
    last_good_run: Optional[datetime],
    newest_day: Optional[date],
) -> None:
    """One ``feed_status`` event, sent for a feed that is well too, so that a rule can also see that
    nothing was said. A time or day that is not there is ``none``: the emitter leaves a null out."""
    _emit(
        "feed_status",
        None,
        feed=feed,
        late=late,
        quiet=quiet,
        status="late" if late else "quiet" if quiet else "ok",
        last_good_run=last_good_run.isoformat() if last_good_run else "none",
        newest_day=newest_day.isoformat() if newest_day else "none",
    )


def observed(commands: dict[str, CliCommand]) -> dict[str, CliCommand]:
    """The same commands, each run inside :func:`run`."""

    def wrap(name: str, command: CliCommand) -> CliCommand:
        def run_observed(args, log) -> int:
            with run(name) as this:
                this.exit_code = command.run(args, log)
            return this.exit_code

        run_observed.observed = name  # type: ignore[attr-defined]
        return CliCommand(parse=command.parse, run=run_observed)

    return {name: wrap(name, command) for name, command in commands.items()}
