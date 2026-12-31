"""The feeds: every step is a command of the extension, a failed step ends its feed, the schedule
names every feed once, and what the feeds wrote is stored by the platform's own worker."""

from __future__ import annotations

import os
from dataclasses import replace
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import pytest
from podcast_scraper.extensions import CliCommand, data_jobs, JobRun
from sqlalchemy import text
from test_records import level, NOW, SEA

import bathys_ocean
from bathys_ocean import feeds, records, sources_report, values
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
    assert max(hour, key=hour.get) == feeds.ITEMS


def test_every_source_with_records_is_in_the_platform_s_list_in_review() -> None:
    listed = feeds.sources_spec()["feeds"]

    assert len(listed) == len(records.rules())
    assert {entry["audience"] for entry in listed} == {"review"}


@pytest.mark.skipif(
    not os.environ.get("PODCAST_DATABASE_URL"), reason="needs the compose Postgres (README)"
)
def test_the_platform_stores_a_record_as_an_item_once(
    database: None, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    from podcast_scraper.db.engines import pipeline_rw_engine, reset_engines, rw_engine
    from podcast_scraper.jobs_worker import JobsWorker

    monkeypatch.setenv("PODCAST_DATABASE_PIPELINE_RW_URL", os.environ["PODCAST_DATABASE_URL"])
    monkeypatch.setenv("PODCAST_CORPUS_WRITE_STRICT", "1")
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
    assert (said["items"].succeeded, said["items"].late) == (SLOT, False)
    assert (said["sea-level"].late, said["sea-level"].records) == (True, "sea-level 2023")
    assert all(line.late for line in later)
    assert [tuple(row) for row in found] == [
        ("item:ocean_measurement:sea-level:2023", "ocean_measurement", "Sea level in 2023",
         "review", False)
    ]  # fmt: skip
