"""The feeds: every step is a command of the extension, a failed step ends its feed, the schedule
names every feed once, and what the feeds wrote is stored by the platform's own worker."""

from __future__ import annotations

import json
import os
from dataclasses import replace
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import pytest
from podcast_scraper.extensions import CliCommand, data_jobs, JobRun
from sqlalchemy import text
from test_records import level, NOW, SEA

import bathys_ocean
from bathys_ocean import feeds, items_store, records, sources_report, values
from bathys_ocean.tables import ocean_dataset

SLOT = datetime(2027, 1, 1, 18, 0, tzinfo=timezone.utc)


def start(kind: str) -> dict:
    counts: dict = {}
    feeds.run(JobRun(kind, kind, Path("."), SLOT, 1, "a", "a", counts.update))
    return counts


@pytest.fixture
def ran(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> Any:
    """The commands in place of the real ones: each notes what it was given, and those named in
    ``ran.fail`` fail."""

    class Ran(list):
        fail: set[str] = set()

    seen = Ran()

    def stand_in(name: str) -> CliCommand:
        def run(argv: list[str], log: Any) -> int:
            seen.append((name, *argv))
            return int(name in seen.fail)

        return CliCommand(parse=lambda argv: list(argv), run=run)

    commands = {name: stand_in(name) for name in bathys_ocean.EXTENSION.cli_commands}
    monkeypatch.setattr(
        bathys_ocean, "EXTENSION", replace(bathys_ocean.EXTENSION, cli_commands=commands)
    )
    monkeypatch.setenv("OCEAN_DATA_DIR", str(tmp_path))
    return seen


def test_every_step_is_a_command_that_takes_its_arguments() -> None:
    for feed in feeds.FEEDS.values():
        for step in feed.steps + feed.apart:
            bathys_ocean.EXTENSION.cli_commands[step[0]].parse(list(step[1:]))


def test_a_feed_runs_its_steps_in_order(ran: Any) -> None:
    assert start("feed.sea-level") == {"steps": 2}
    assert ran == list(feeds.FEEDS["feed.sea-level"].steps)


def test_a_failed_step_ends_the_feed_and_is_named(ran: Any) -> None:
    ran.fail = {"slow-records"}
    with pytest.raises(feeds.FeedFailed, match="stopped at slow-records --only sea-level"):
        start("feed.sea-level")
    assert len(ran) == 1


def test_a_refused_figure_leaves_the_others(ran: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(feeds, "_argv", lambda step: list(step[1:]))
    ran.fail = {"interactive-build"}
    with pytest.raises(feeds.FeedFailed, match="did not do interactive-build --id el-nino-peru"):
        start("feed.temperature")
    assert ran[-1] == ("records-write", "--source", "el-nino")


def test_a_figure_is_built_with_its_claims(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    (tmp_path / "interactive").mkdir()
    claims = tmp_path / "interactive/sea-surface-years.json"
    claims.write_text("[]")
    monkeypatch.setattr(feeds.roots, "content_dir", lambda: tmp_path)

    assert feeds._argv(feeds._figure("sea-surface-years"))[-2:] == ["--claims", str(claims)]
    assert "--claims" not in feeds._argv(feeds._figure("pulse"))


def test_the_atlas_server_down_holds_back_nothing_else() -> None:
    beside = [name for name, feed in feeds.FEEDS.items() if ("sea-slices",) in feed.steps]

    assert beside == ["feed.atlas"]
    assert feeds.FEEDS["feed.atlas"] == feeds.Feed((("sea-slices",),))


def test_every_source_s_records_are_written_by_one_feed() -> None:
    told = [
        step[-1]
        for feed in feeds.FEEDS.values()
        for step in feed.steps + feed.apart
        if step[0] == "records-write"
    ]

    assert sorted(told) == sorted(records.rules())


def test_without_a_data_directory_nothing_runs(ran: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("OCEAN_DATA_DIR")
    with pytest.raises(feeds.FeedFailed, match="OCEAN_DATA_DIR is not set"):
        start("feed.sea-level")
    assert ran == []


def test_the_schedule_names_every_feed_once_and_the_items_after_them() -> None:
    from podcast_scraper.server.scheduler import parse_scheduled_jobs

    entries = parse_scheduled_jobs(
        feeds.SCHEDULE.read_text(), key="data_jobs", kinds=frozenset(data_jobs())
    )

    assert sorted(e.kind for e in entries) == sorted(feeds.JOBS)
    assert all(e.enabled for e in entries)
    hour = {e.kind: int(e.cron.split()[1]) for e in entries}
    assert sorted(hour, key=hour.get)[-2:] == [feeds.ITEMS, feeds.REPORT]


def test_every_source_with_records_is_in_the_platform_s_list_in_review() -> None:
    listed = items_store.entries()

    assert len(listed) == len(records.rules())
    assert {entry["audience"] for entry in listed} == {"review"}


def test_a_source_whose_numbers_are_old_is_quiet_though_its_feed_runs() -> None:
    assert set(sources_report.SOURCES) == set(feeds.FEEDS) - {"feed.atlas"}
    assert sources_report._of_fraction("2026.5") == date(2026, 7, 2)
    line = sources_report.Line("sea-level", "succeeded", SLOT, False, None, True, "")
    assert str(line).startswith("QUIET sea-level")


@pytest.mark.parametrize(
    "cron, pace",
    [("0 18 * * *", "day"), ("0 12 * * mon,thu", "week"), ("15 9 1 2,5,8,11 *", "quarter")],
)
def test_a_feed_is_late_by_its_own_pace(cron: str, pace: str) -> None:
    assert sources_report._pace(cron) == pace


def test_the_report_s_job_names_what_is_late_or_quiet(monkeypatch: pytest.MonkeyPatch) -> None:
    def line(name: str, late: bool, quiet: bool) -> sources_report.Line:
        return sources_report.Line(name, "succeeded", SLOT, late, None, quiet, "")

    job = JobRun("report", feeds.REPORT, Path("."), SLOT, 1, "a", "a", lambda counts: None)
    good = [line("floats", False, False)]
    monkeypatch.setattr(sources_report, "read", lambda: good)
    feeds.report(job)
    bad = [*good, line("sea-ice", True, False), line("sea-level", False, True)]
    monkeypatch.setattr(sources_report, "read", lambda: bad)
    with pytest.raises(feeds.FeedFailed, match="late or quiet: sea-ice, sea-level$"):
        feeds.report(job)


def test_the_report_s_job_sends_an_event_for_each_feed_well_or_not(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    def sent(*lines: sources_report.Line) -> list[dict]:
        monkeypatch.setattr(sources_report, "read", lambda: list(lines))
        caplog.clear()
        with caplog.at_level("INFO", logger="podcast_scraper.events"):
            try:
                feeds.report(job)
            except feeds.FeedFailed:
                pass
        events = [
            json.loads(r.message) for r in caplog.records if r.name == "podcast_scraper.events"
        ]
        assert {event.pop("event_type") for event in events} == {"feed_status"}
        named = ("feed", "late", "quiet", "status", "last_good_run", "newest_day")
        return [{name: event[name] for name in named} for event in events]

    job = JobRun("report", feeds.REPORT, Path("."), SLOT, 1, "a", "a", lambda counts: None)
    well = sources_report.Line("floats", "succeeded", SLOT, False, date(2026, 12, 31), False, "")
    assert sent(well) == [
        {
            "feed": "floats",
            "late": False,
            "quiet": False,
            "status": "ok",
            "last_good_run": "2027-01-01T18:00:00+00:00",
            "newest_day": "2026-12-31",
        }
    ]
    never = sources_report.Line("sea-ice", "failed", None, True, None, True, "")
    old = sources_report.Line("sea-level", "succeeded", SLOT, False, None, True, "")
    assert [(e["feed"], e["status"]) for e in sent(well, never, old)] == [
        ("floats", "ok"),
        ("sea-ice", "late"),
        ("sea-level", "quiet"),
    ]
    assert sent(never)[0] == {
        "feed": "sea-ice",
        "late": True,
        "quiet": True,
        "status": "late",
        "last_good_run": "none",
        "newest_day": "none",
    }


@pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)
def test_the_platform_stores_a_record_as_an_item_once(
    database: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    from podcast_scraper.db.engines import pipeline_rw_engine, reset_engines, rw_engine
    from podcast_scraper.jobs_worker import JobsWorker

    monkeypatch.setenv("PODCAST_DATABASE_PIPELINE_RW_URL", os.environ["PODCAST_DATABASE_URL"])
    monkeypatch.setenv("PATH", "/usr/bin:/bin")  # a server of the API has no audio tool
    reset_engines()
    with rw_engine().begin() as conn:
        conn.execute(
            ocean_dataset.insert().values(
                provider="made up",
                dataset_id=SEA.dataset,
                short_name="made up",
                licence="made up",
                credit_text="made up",
                landing_url="https://example.com/sea",
            )
        )
        values.replace(conn, SEA.series, level(2020, 2024.2))
        records.write(conn, SEA, NOW)
    schedule = tmp_path / "feeds.yaml"
    schedule.write_text('data_jobs:\n  - {name: items, cron: "0 0 1 1 *", kind: ocean.items}\n')
    worker = JobsWorker(schedule, tmp_path / "corpus", engine=pipeline_rw_engine, jobs=data_jobs())
    worker.start()
    try:
        assert worker.run_attempt("items", feeds.ITEMS, SLOT, 1) == "succeeded"
        assert worker.run_attempt("items", feeds.ITEMS, SLOT, 2) == "succeeded"
    finally:
        worker.stop()

    with rw_engine().connect() as ours, pipeline_rw_engine().connect() as conn:
        said = {line.feed: line for line in sources_report.lines(ours, conn, SLOT)}
        later = sources_report.lines(ours, conn, SLOT + timedelta(days=3))
        found = conn.execute(
            text(
                "SELECT i.natural_id, i.content_type, i.title, s.audience, i.has_kg "
                "FROM corpus.content_items i JOIN corpus.sources s USING (source_id)"
            )
        ).all()
    reset_engines()
    assert (said["items"].succeeded, said["items"].late, said["items"].quiet) == (
        SLOT,
        False,
        False,
    )
    assert (said["sea-level"].late, said["sea-level"].records) == (True, "sea-level 2023")
    assert all(line.late for line in later)
    assert [tuple(row) for row in found] == [
        ("item:ocean_measurement:sea-level:2023", "ocean_measurement", "Sea level in 2023",
         "review", False)
    ]  # fmt: skip
