# Spike step 7: a scheduled job and its run record

Step 7 of [RFC-017](../../rfc/RFC-017-the-spike.md), run on 2026-12-25 on a development laptop with the
platform at `e7f64d117a61` (`PLATFORM_REF`). All six runs pass. The run-record exit line passes with a
condition that the owner of D54 should read first.

**The condition.** The platform's run table holds a row per attempt, written by the platform's own
`record_run`, with no SQL of the extension. But the platform writes nothing by itself for an extension's job:
the row exists because our wrapper calls that function, which is a pipeline function and not a declared
extension seam. If D54 means "the platform records every attempt on its own", this is a fail, and the missing
seam is number 3 below.

| Run | Exit of RFC-017 | Result | Observed |
|---|---|---|---|
| a | Public posture, every 2 minutes, 10 minutes: 0 runs | Pass | 0 rows of both kinds after 10 min 21 s |
| b | Trigger process: run record by platform code, `succeeded`, cells stored | Pass | 2 fires, 2028 cells |
| c | Forced failure: `failed` row, then `succeeded` with attempt 2 | Pass | attempts 1 and 2, one slot |
| d | Killed during a run, then started: open row reads `stale` | Pass | both rows `stale`, set by us |
| e | Same day twice by the one-shot command: counts unchanged | Pass | 2028 cells, 1 evidence, 1 raw file |
| f | Stopped over a slot, then started: what fires, what is skipped | Recorded | skipped, not fired |
| Exit (run record) | A row in the platform's run table after one triggered run | Pass, see above | 10 rows |

## The platform's seams at the pinned commit

Paths are relative to `src/podcast_scraper/` in the platform repository, read at `e7f64d117a61`.

| Fact | Where |
|---|---|
| A runner is `(name, corpus_root, app)` and returns nothing | `extensions.py:71` |
| `Extension.job_kinds` (RFC-001 cites line 219; it is 229 here) | `extensions.py:229` |
| The public posture forces the jobs API off | `server/app.py:924-934` |
| The server builds the scheduler only with the jobs API on | `server/app.py:1032` |
| `SchedulerService` takes a corpus root, a schedule file and a spawn callback | `server/scheduler.py:277`, `:287` |
| Cron triggers, one instance, coalesce, one hour of misfire grace | `server/scheduler.py:416-441` |
| The spawn callback is told the entry's name and kind, not the slot | `server/scheduler.py:567` |
| A runner that raises is logged and counted; nothing retries it | `server/scheduler.py:568-570` |
| `make_app_spawn_callback` only passes `app` on for an extension kind | `server/scheduler.py:590`, `:612-620` |
| For an extension kind that callback returns after the runner: no record | `server/scheduler.py:612-620` |
| `record_run(run_key, rss_url, status=, summary=)` upserts `ingestion_runs` | `db/ingestion_runs.py:72` |
| Without the pipeline URL it returns `not_configured` and writes nothing | `db/ingestion_runs.py:82-83` |
| `mark_job_runs_stale(db, ids)` closes `running` rows as `stale` | `db/ingestion_runs.py:127` |
| The platform's only caller of it reconciles the jobs registry | `server/pipeline_job_registry.py:210` |
| The run table: `natural_id`, `source_id`, `status`, two times, `summary` | `db/schema.py:360-382` |
| Pipeline run lists read only rows with a `summary` | `db/intents.py:4074` |

### Missing seams

1. Nothing schedules an extension's jobs in the public posture (`server/app.py:924-934`, `:1032`).
2. No supported way to build a scheduler outside the server. We use `SchedulerService` and
   `make_app_spawn_callback(None)`; neither is promised to extensions, and `None` for `app` works only because
   the extension branch does not read it.
3. No run record around an extension's job (`server/scheduler.py:612-620`). `record_run` can be called, but it
   has no column for job, schedule, slot or attempt: all of that is in the `natural_id` string, and our rows
   share the table with pipeline runs with nothing but the `ocean:` prefix to tell them apart.
4. A runner is handed no slot, attempt or run id (`extensions.py:71`, `server/scheduler.py:567`).
5. Nothing marks an extension's dead run `stale`, and nothing retries a failed one.
6. The run record needs `PODCAST_DATABASE_PIPELINE_RW_URL`, a role that writes the pipeline's tables, and
   fails silently into `not_configured` without it.

## What was built

- Migration `ocean_0004_run`: `ocean_run` with every column TA §contracts/data-dictionary lists for it
  (`newest_value_day` and `platform_run_id` are the two it marks Proposed), unique on job, slot, attempt and
  period. Nothing else was added: TA assigns all of these to it, because the platform's record holds only a
  key, a status and two times.
- `ocean/bathys_ocean/runs.py`: the wrapper every attempt goes through: advisory lock per job, stale marking,
  `ocean_run` row, `record_run`, up to 3 attempts 30 s apart.
- `ocean/bathys_ocean/worker.py`: the command `jobs-run --config FILE --corpus-root DIR`.
- `ocean/bathys_ocean/jobs.py`: the scheduled runner and `oisst-fetch` both use the wrapper.
- `ocean/tests/test_jobs.py`: 8 tests. `ocean/README.md`: a section on jobs.

## The six runs

`REPO` is the repository root and `SCRATCH` a scratch folder. Every command had the environment of
`ocean/README.md`, `PODCAST_DATABASE_PIPELINE_RW_URL` set to the same URL, and `OCEAN_JOB_DAY=2026-07-31`.
Times are UTC (`Z`); log lines carry local time, one hour ahead. The schedule of every run:

```yaml
scheduled_jobs:
  - {name: trigger, cron: "*/2 * * * *", kind: oisst.daily}
```

### a. The server in the public posture

Both switches of the jobs API were given on purpose, so that the zero is the posture's doing:

```text
$ PODCAST_SERVE_APP_ONLY=1 PODCAST_SERVE_ENABLE_JOBS_API=1 python -m podcast_scraper.cli serve \
    --output-dir SCRATCH/public --port 18770 --no-static --enable-jobs-api
started 12:08:11Z; SCRATCH/public/viewer_operator.yaml holds the entry `public-a`, every 2 minutes
public /api/jobs 503
public /api/scheduled-jobs 503
12:18:32Z  ocean_run rows of `public-a`: 0     ingestion_runs rows of `public-a`: 0
           lines naming a scheduler in the server log: 0     GET /api/health: 200     elapsed 10:21
           no scheduler state file was written
```

The control, the same file form on a second server without `PODCAST_SERVE_APP_ONLY`:

```text
$ python -m podcast_scraper.cli serve --output-dir SCRATCH/control --port 18775 --no-static --enable-jobs-api
[...] scheduler: started with 1 enabled job(s)
GET /api/scheduled-jobs -> 200  "scheduler_running":true, "next_run_at":"2026-12-25T12:10:00Z"
13:10:02 job oisst.daily: period 2026-07-31 attempt 1 succeeded, 2028 record(s)
ocean_run 1: succeeded; ingestion_runs ocean:oisst.daily:direct:20261225T121000.039401Z:2026-07-31:1: succeeded
```

So a server with the jobs API on runs the same runner and leaves both records. It names them `direct` with the
fire time for the slot, because only `jobs-run` knows the entry's name and slot.

### b. The trigger process

```text
$ python -m podcast_scraper.cli jobs-run --config SCRATCH/schedule.yaml --corpus-root SCRATCH/trigger
13:11:31 scheduler: started with 1 enabled job(s)
13:11:31 jobs-run: trigger (oisst.daily) next at 2026-12-25T12:12:00Z
12:12:00Z ocean_run id=2 attempt=1 slot=12:12:00 status=running   records=0    platform=running
12:12:02Z ocean_run id=2 attempt=1 slot=12:12:00 status=succeeded records=2028 platform=succeeded
12:14:00Z ocean_run id=3 attempt=1 slot=12:14:00 status=running   records=0    platform=running
12:14:02Z ocean_run id=3 attempt=1 slot=12:14:00 status=succeeded records=2028 platform=succeeded
$ lsof -nP -a -p PID -iTCP -sTCP:LISTEN      # nothing, exit 1
```

The platform row is written by `record_run` (`db/ingestion_runs.py:72`), called by `runs.py`. The fire itself
goes `SchedulerService._fire` to `make_app_spawn_callback`'s `_spawn` to `jobs.run_daily`.

### c. A forced failure on the first attempt

```text
$ OCEAN_TEST_FAIL_FIRST_ATTEMPT=1 python -m podcast_scraper.cli jobs-run ...
12:16:00Z ocean_run id=4 attempt=1 slot=12:16:00 status=failed    records=0    platform=failed
12:16:30Z ocean_run id=5 attempt=2 slot=12:16:00 status=running   records=0    platform=running
12:16:32Z ocean_run id=5 attempt=2 slot=12:16:00 status=succeeded records=2028 platform=succeeded
row 4 error: RuntimeError: failure forced by OCEAN_TEST_FAIL_FIRST_ATTEMPT
```

### d. Killed during a run

To hold a run in the middle, a session of the test held `lock table player.ocean_observation in exclusive
mode`, so the job blocked in its insert. The worker's own PID was then killed and the lock released.

```text
12:18:03Z a run is blocked in its insert: (6, 'running')
12:18:03Z SIGKILL sent to the worker
12:18:14Z 10 s after the kill, nothing restarted: (id, ocean_run, platform) = (6, 'running', 'running')
$ python -m podcast_scraper.cli jobs-run ...
13:18:20 WARNING job oisst.daily: marked 1 open run(s) stale
id=6  ocean_run: stale 12:18:20.878   ingestion_runs: stale 12:18:20.871
```

What marks it: `runs.close_stale`, called by our worker at start (and by the wrapper before a run), which
calls the platform's `mark_job_runs_stale` for the platform row. It acts only while holding the job's advisory
lock, so a run that another process still works on is left alone. The platform alone would leave the row
`running`.

### e. The same day twice by the one-shot command

```text
              cells  evidence  ocean_run  ingestion_runs   raw files
before        2028   1         8          8                1 (sha256 7a5d65df...)
one-shot 1    2028   1         9          9                1 (same)
one-shot 2    2028   1         10         10               1 (same)
```

Each run adds its own record, as intended.

### f. Stopped over a slot, then started

Stopped with SIGTERM at 12:18:32, started again at 12:20:31:

```text
{"event_type": "pipeline_run.skipped", "job": "trigger", "kind": "oisst.daily",
 "slot_at": "2026-12-25T12:20:00Z", "reason": "scheduler_not_running_at_slot"}
13:20:31 jobs-run: trigger (oisst.daily) next at 2026-12-25T12:22:00Z
12:22:00Z ocean_run id=7 attempt=1 slot=12:22:00 status=running
12:22:03Z ocean_run id=7 attempt=1 slot=12:22:00 status=succeeded records=2028
```

The missed slot does not fire; it is reported as an event on standard output and in the scheduler's state
file. No row is written for it.

The same worker suspended (SIGSTOP 12:23:30, SIGCONT 12:24:40), which is the case of a sleeping host:

```text
13:24:40 Running job "trigger ..." (scheduled at 2026-12-25 12:24:00+00:00)
ocean_run 8: scheduled_for 12:24:00, started_at 12:24:40, succeeded
```

A process that is alive fires a late slot within the hour of grace.

## Tests

```text
$ python -m pytest ocean/tests -q -p no:cacheprovider --basetemp=SCRATCH/pytest
21 passed, 1 warning
$ python -m podcast_scraper.cli curated-import --content REPO/content --verify
verify: 43 files, 79 relations, 0 differences
```

## Left in the development database

Schema `ocean_0004_run`. `ocean_run` ids 1 to 10 (8 `succeeded`, 1 `failed`, 1 `stale`); the 10 matching rows
of `corpus.ingestion_runs`, none with a summary; 2028 rows of `ocean_observation` for 2026-07-31; 1 row of
`ocean_evidence`; one raw file under `ocean/.data/raw/oisst/202607/`. The curated rows are those of
`content/`.

## What a platform change would have to add

Stated as a request to the platform's owners:

1. **Schedule an extension's job kinds in the public posture**, without mounting the jobs API: for example a
   command `jobs run --config FILE --corpus-root DIR` that opens no port and fires the kinds that installed
   extensions declare.
2. **Record every such run in the platform**, around the runner: `running` before, `succeeded` or `failed`
   after, with the job kind, schedule name, slot and attempt as columns, apart from pipeline runs (or marked
   by a kind). RFC-141 §7 already describes such a record.
3. **Hand the runner a context** (run id, slot, attempt) and let it return counts for the record.
4. **Close dead runs as `stale`** when the scheduling process starts.
5. **Let that process write run records without the whole pipeline write role.**
6. Until 1 to 4 exist, **name `SchedulerService` and `record_run` as seams an extension may use**, so that an
   upgrade does not remove them unannounced.

When 1 to 4 exist, `worker.py`, most of `runs.py` and `platform_run_id`'s key format are deleted.

## What the documents did not settle, and what was decided

- **Which configuration file** (RFC-001 question 2): `--config` is required and has no default. No schedule
  file is committed; the README shows one. Which file a deployment passes stays open.
- **Which platform record** (question 1): `ingestion_runs` through `record_run`, key
  `ocean:<job>:<entry>:<slot>:<period>:<attempt>`, no source and no summary. Without a summary the pipeline's
  run lists do not show these rows; counts and errors are in `ocean_run`.
- **`job`** is the kind (`oisst.daily`). The schedule entry's name cannot hold a dot (`server/scheduler.py:96`)
  and appears only in the platform key.
- **`scheduled_for`** is the last cron slot at or before the fire, within the hour of grace; for a one-shot run
  or a fire from the server it is the time of the run, and the entry reads `direct`.
- **Retries**: 3 attempts, 30 s apart, inside the same fire and under the same lock. The last failure is
  raised, so the scheduler counts it.
- **Without the pipeline URL** `jobs-run` exits 2. `oisst-fetch` still runs, warns, and leaves
  `platform_run_id` empty.
- **A day not published** is `succeeded` with 0 records; the scheduled job then tries the day before, with its
  own row. `oisst-fetch` still exits 1 for it.
- **`error`** is the exception's class and first line, addresses replaced, cut at 300 characters.
- **`newest_value_day`** is the newest day in `ocean_observation` when the attempt ends; a `stale` row has
  none.
- **Test switches** read by the job: `OCEAN_JOB_DAY` pins the day, `OCEAN_TEST_FAIL_FIRST_ATTEMPT` fails
  attempt 1. They are in the shipped code.

## Not verified, and not built

- No deployment and no real database roles: one local user owned everything, so whether a worker's role may
  write `corpus.ingestion_runs` and the `ocean` tables is not known, nor a split where the `corpus` schema and
  the plane are in different databases.
- Two workers at once, a second fire while a run is still going, and a kill between the two rows were not run
  live. The lock and stale marking are covered by one test in one process.
- A database outage during a run; a slot missed by more than the hour of grace; a cron in another time zone.
- The scheduler's Prometheus counters are not readable from a process with no port. No heartbeat was built
  (RFC-001 §7), and no alert.
- The job does not yet work out which days are missing or not final (RFC-001 §2), does not take a range, and
  still upserts a day's cells and does not replace them (§4). Each fire downloads the file again.
- Whether anything else in the platform prunes or rewrites `ingestion_runs` rows was not searched beyond the
  readers named above.

## After asking the platform's side

On 25 December 2026 the findings above were put to the session that works on the sister product's player, which
checked them by reading the platform at the same commit. Nothing was run there. What it changes here:

- Seams 1, 3, 4, 5 and 6 are confirmed by reading. Seam 2 is confirmed with a correction: the scheduler does pass
  `app` on to an extension's runner, so `None` works only while our own runner ignores its third argument, and a
  platform job kind in the same schedule would fail.
- The platform already holds an accepted design for this, not yet built: RFC-141 section 7. It does not extend
  `Extension.job_kinds`. It adds a new seam, `Extension.data_jobs`, run by a worker process that mounts no route
  and binds no port, with a run object that carries name, corpus root, attempt and a recorder; `job_kinds` stay in
  the app process. Our job would move to the new seam when it exists.
- That design records a run as a row of the pipeline's run table with the job name, scheduled time and attempt in
  its natural id, and no new columns. Readers of that table assume pipeline runs: a summary of recent runs would
  show job rows as empty runs and push pipeline runs out. The same holds for the rows our wrapper writes there
  today.
- The two names our trigger leans on, `SchedulerService` and `record_run`, are declared public nowhere, and the
  accepted design changes the first and replaces the direct use of the second. `record_run` upserts on the natural
  id, so a reused key overwrites a row.
- A schedule file that names a job kind a process does not know is rejected whole at parse time: a server without
  the extension installed, reading the same file, would lose its own schedule. A worker needs its own schedule
  source.
- A route that depends on nothing internal exists today: our own loop calling our own function, with the run
  record in our own table. `ocean_run` is that table.

What the reply recommends, as an opinion and not a decision: no new design; one issue on the platform that
reviews RFC-141 section 7 as its first outside user and asks for its first phase to be built, with amendments (a
slot and a run id in the run object; the job kind recorded; where job rows go, or that the table's readers filter
them; a schedule source of the worker's own; a lock against two schedulers; a narrower role for run records; a
log line when the record is not configured).

Not settled by reading: whether `/api/jobs` answers 404 when the corpus is served from rows; the duplicate
operation id; where raw SQL lands. Open: who owns the platform's scheduler today.

## What the platform decided

**2026-12-25, later:** what follows is the platform's decision, not built code. Issue 2836 is open and the platform's
`batch-4/public` branch has no data-jobs seam.

On 25 December 2026 the platform's database owner answered issue 2836, as the owner relayed it. RFC-141 section 7
phase 1a is built on the platform's `batch-4/public` branch, the branch Bathys is pinned to.

- **Where job rows go.** They stay in `corpus.ingestion_runs`, marked by a new nullable `job_kind` column; a row
  without it is a pipeline run. The natural id is `job:{entry name}:{slot as UTC ISO-8601}:{attempt}`. A run is
  claimed by insert-or-nothing on that id, so a duplicate attempt cannot overwrite a record. Readers of pipeline
  runs filter job rows out.
- **The sweep at start** marks stale only running rows that carry a `job_kind` and whose entry is in the worker's
  own schedule file.
- **In scope:** `max_attempts` and `backoff_s` on `DataJob`; a UTC slot and a run id in `JobRun`; the job kind in
  the run summary; the worker's own schedule file; a platform `jobs` command with no port, a heartbeat and a
  clean termination. The worker refuses to start, exiting non-zero, with no scheduling library, no enabled job or
  no database engine.
- **Left out:** the narrower database role and the not-configured warning.
- **Done when:** on that branch, with the server in the public posture, a fixture extension declaring a data job
  gets it run on schedule by the worker, with one row per attempt, a retry after a failure and a stale mark after a
  restart.

What follows here when it lands: the job moves from `job_kinds` to `data_jobs`; `worker.py`, most of `runs.py` and
our natural-id format are deleted; `ocean_run` keeps only what TA still assigns to it; step 7 of the spike is run
again against the platform's worker, and RFC-001 is revised from the result. Until then the trigger stays as it
is, behind one module, and no further work is done on scheduled jobs.
