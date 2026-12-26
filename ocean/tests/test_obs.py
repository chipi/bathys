"""What a data command reports: its run events, its INFO lines and its failures. No database and no
network: the run rows are stubbed and the events are read off the platform's event logger."""

from __future__ import annotations

import json
import logging
import os
import subprocess
import sys
import types
from datetime import date

import pytest
from podcast_scraper.extensions import CliCommand
from podcast_scraper.utils import sentry_init

from bathys_ocean import EXTENSION, obs, report, runs

DAY = date(2026, 7, 30)
NEXT = date(2026, 7, 31)


@pytest.fixture
def events(caplog):
    caplog.set_level(logging.INFO, logger="podcast_scraper.events")

    def read(event_type=None):
        found = [
            json.loads(r.getMessage()) for r in caplog.records if r.name == "podcast_scraper.events"
        ]
        return [e for e in found if event_type in (None, e["event_type"])]

    return read


@pytest.fixture
def captured(monkeypatch):
    calls = []
    monkeypatch.setattr(
        sentry_init, "capture_stage_exception", lambda exc, **kw: calls.append((exc, kw))
    )
    return calls


@pytest.fixture
def rows(monkeypatch):
    monkeypatch.delenv(runs.FAIL_FIRST_ENV, raising=False)
    monkeypatch.setattr(runs, "_open", lambda job, fire, period, attempt: (1, None))
    monkeypatch.setattr(runs, "_close", lambda *args: None)


def command(run, name="series-build"):
    wrapped = obs.observed({name: CliCommand(parse=lambda argv: None, run=run)})[name]
    return wrapped.run(None, logging.getLogger("test"))


def job(work, **kw):
    return runs.Job("oisst.aggregate", "d", work, retry_pause_s=0.0, **kw)


def fire():
    from datetime import datetime, timezone

    return runs.Fire("direct", datetime.now(timezone.utc))


def test_every_command_of_the_extension_is_observed():
    assert {n: c.run.observed for n, c in EXTENSION.cli_commands.items()} == {
        n: n for n in EXTENSION.cli_commands
    }


def test_a_command_emits_started_and_completed(events, monkeypatch):
    monkeypatch.delenv("PODCAST_RUN_TRIGGER", raising=False)
    monkeypatch.setenv("BATHYS_REFRESH_ID", "refresh-1")
    assert command(lambda args, log: 0) == 0
    started, completed, timing = events()
    assert started["event_type"] == "pipeline_run.started"
    assert completed["event_type"] == "pipeline_run.completed"
    assert timing["event_type"] == "run_timing"
    assert started["run_id"] == completed["run_id"] == timing["run_id"]
    assert started["run_id"].startswith("series-build-")
    assert {started["trigger"], completed["trigger"]} == {"manual"}
    assert {e["command"] for e in events()} == {"series-build"}
    assert {e["refresh_id"] for e in events()} == {"refresh-1"}
    assert "started_at" in started
    assert completed["status"] == "succeeded"
    assert (completed["ok"], completed["failed"], completed["not_started"]) == (1, 0, 0)
    assert completed["duration_s"] >= 0
    assert "error_class" not in completed
    assert timing["run_duration_sec"] == completed["duration_s"]


def test_a_command_that_exits_nonzero_is_failed(events):
    assert command(lambda args, log: 1) == 1
    (completed,) = events("pipeline_run.completed")
    assert (completed["status"], completed["error_class"]) == ("failed", "NonZeroExit")


def test_a_command_that_raises_is_failed_and_still_raises(events):
    def crash(args, log):
        raise KeyError("x")

    with pytest.raises(KeyError):
        command(crash)
    (completed,) = events("pipeline_run.completed")
    assert (completed["status"], completed["error_class"]) == ("failed", "KeyError")


def test_each_period_has_a_stage_event(events, rows):
    def run(args, log):
        for period in (DAY, NEXT):
            runs._attempts(job(lambda p: 3), fire(), period)
        return 0

    command(run)
    stages = events("pipeline_stage")
    assert [s["period"] for s in stages] == [str(DAY), str(NEXT)]
    assert {(s["stage"], s["status"], s["records"], s["attempts"]) for s in stages} == {
        ("oisst.aggregate", "ok", 3, 1)
    }
    assert {s["run_id"] for s in stages} == {events()[0]["run_id"]}
    assert events("pipeline_run.completed")[0]["ok"] == 2


def test_a_failing_job_is_failed_with_its_class_and_captured(events, rows, captured):
    boom = OSError("no file")

    def work(period):
        raise boom

    def run(args, log):
        try:
            runs._attempts(job(work, max_attempts=2), fire(), DAY)
        except OSError:
            return 1
        return 0

    assert command(run) == 1
    (stage,) = events("pipeline_stage")
    assert (stage["status"], stage["error_class"], stage["attempts"]) == ("failed", "OSError", 2)
    (completed,) = events("pipeline_run.completed")
    assert (completed["status"], completed["error_class"]) == ("failed", "OSError")
    assert (completed["ok"], completed["failed"]) == (0, 1)
    assert captured == [(boom, {"stage": "oisst.aggregate"})]


def test_a_retry_that_succeeds_is_one_ok_stage_and_captures_nothing(events, rows, captured):
    tries = []

    def work(period):
        tries.append(period)
        if len(tries) == 1:
            raise OSError("once")
        return 1

    command(lambda args, log: runs._attempts(job(work), fire(), DAY) and 0)
    (stage,) = events("pipeline_stage")
    assert (stage["status"], stage["attempts"]) == ("ok", 2)
    assert captured == []


def test_a_range_that_stops_is_partial_and_counts_what_was_not_started(
    events, rows, captured, monkeypatch
):
    from contextlib import contextmanager

    monkeypatch.setattr(runs, "job_lock", contextmanager(lambda name: iter([True])))
    monkeypatch.setattr(runs, "close_stale", lambda name: 0)

    def work(period):
        if period == NEXT:
            raise ValueError("bad")
        return 1

    def run(args, log):
        done = runs.run_range(job(work, max_attempts=1), [DAY, NEXT, date(2026, 8, 1)])
        return 1 if done.failed else 0

    command(run)
    (completed,) = events("pipeline_run.completed")
    assert completed["status"] == "partial"
    assert (completed["ok"], completed["failed"], completed["not_started"]) == (1, 1, 1)


def test_the_error_tracker_is_flushed_before_the_command_ends(monkeypatch):
    flushed = []
    fake = types.SimpleNamespace(flush=lambda timeout=None: flushed.append(timeout))
    monkeypatch.setitem(sys.modules, "sentry_sdk", fake)
    command(lambda args, log: 0)
    assert flushed == [2.0]


def test_a_missing_error_tracker_is_no_failure(monkeypatch):
    monkeypatch.setitem(sys.modules, "sentry_sdk", None)
    assert command(lambda args, log: 0) == 0


@pytest.mark.parametrize(
    "given, taken",
    [(None, "bathys-pipeline"), ("podcast-pipeline", "bathys-pipeline"), ("mine", "mine")],
)
def test_a_command_run_by_hand_does_not_take_another_products_name(monkeypatch, given, taken):
    monkeypatch.setenv("OTEL_SERVICE_NAME", given or "")
    command(lambda args, log: 0)
    assert os.environ["OTEL_SERVICE_NAME"] == taken


BARE = """
import logging
from podcast_scraper.extensions import CliCommand
from bathys_ocean import obs

def run(args, log):
    logging.getLogger("bathys_ocean.load").info("day 2026-07-30 loaded")
    return 0

obs.observed({"x": CliCommand(parse=None, run=run)})["x"].run(None, logging.getLogger("cli"))
"""


def test_a_commands_info_lines_are_printed():
    done = subprocess.run(
        [sys.executable, "-c", BARE],
        env=os.environ | {"PODCAST_DEV_OBS_ENV": "0"},
        check=True,
        capture_output=True,
        text=True,
    )
    assert "day 2026-07-30 loaded" in done.stderr
    assert '"event_type": "pipeline_run.completed"' in done.stderr
    assert done.stdout == ""


@pytest.mark.parametrize("code, status", [(0, "succeeded"), (3, "failed")])
def test_a_step_of_the_script_is_a_run(events, code, status):
    argv = ["step", "pictures", "--", sys.executable, "-c", f"raise SystemExit({code})"]
    assert report.main(argv) == code
    (completed,) = events("pipeline_run.completed")
    assert (completed["command"], completed["status"]) == ("pictures", status)


def test_a_missing_package_is_named_and_no_value_is_printed():
    env = {
        "PODCAST_SENTRY_DSN_API": "http://k@fake.invalid/1",
        "PODCAST_SENTRY_DSN_PIPELINE": "http://k@fake.invalid/2",
        "OTEL_TRACES_EXPORTER": "otlp",
        "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT": "http://fake.invalid/v1/traces",
    }
    lines = report.lines(env, installed=lambda module: False, health="off: no answer")
    text = "\n".join(lines)
    assert "errors: off: the package sentry_sdk is not installed" in text
    assert "traces: off: the package" in text
    assert "fake.invalid" not in text
    assert not report.tracing(env, installed=lambda module: False)
    assert report.tracing(env, installed=lambda module: True)


def test_one_error_key_reports_only_its_side():
    env = {"PODCAST_SENTRY_DSN_API": "x"}
    (line,) = [
        line
        for line in report.lines(env, installed=lambda module: True, health="off: x")
        if ": errors:" in line
    ]
    assert line == (
        "serve: errors: reporting from the server; off for data commands: "
        "PODCAST_SENTRY_DSN_PIPELINE has no value"
    )


def test_the_server_is_launched_under_the_tracer_only_when_traces_go_somewhere():
    env = {
        "OTEL_TRACES_EXPORTER": "otlp",
        "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT": "http://fake.invalid/v1/traces",
    }
    path, argv, out = report.launch_command(env, "/v/bin/python", ["serve", "--port", "1"])
    assert path == "/v/bin/opentelemetry-instrument"
    assert argv == [path, "/v/bin/python", "-m", "podcast_scraper.cli", "serve", "--port", "1"]
    assert out["OTEL_METRICS_EXPORTER"] == out["OTEL_LOGS_EXPORTER"] == "none"
    assert out["OTEL_EXPORTER_OTLP_TRACES_PROTOCOL"] == "http/protobuf"

    path, argv, out = report.launch_command({}, "/v/bin/python", ["serve"])
    assert path == "/v/bin/python"
    assert argv == ["/v/bin/python", "-m", "podcast_scraper.cli", "serve"]
    assert out == {}
