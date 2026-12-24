# RFC-001 — Scheduled jobs of the extension and their run record

> **Status** · Draft v0.2  
> **TA anchor** · TA §components/ocean-extension · TA §contracts/data-dictionary · TA §constraints/idempotent-jobs · TA §constraints/raw-files-immutable  
> **Related** · [RFC-017](RFC-017-the-spike.md) (the spike), [RFC-002](RFC-002-pages-api-conventions.md) (the pages' API), RFC-014 (sources), ADR-005  
> **Closes into** · ADR (pending)  
> **Closing slice** · The spike (RFC-017), then Part 2, the data side  
> **Why this is an RFC** · The platform does not run a scheduled extension job in a public deployment, and there are several ways to run one, each with a different cost and a different road to the platform's own worker.

## The question

Pulse, the events, a place's "today" and the Globe's layers read rows
that something writes on a schedule. The `ocean` extension has one such
job today, `oisst.daily`, in prototype 02; RFC-014 names the others.

The platform has three of the four parts needed. An extension declares a
job kind, the scheduler fires it on a cron expression, and the platform's
corpus has a run table. The part that joins them is missing: the
scheduler runs only where the privileged jobs API runs, and a job runner
is handed no run record. The question is which process runs the jobs,
what a run records, how a run is repeated safely, and what a reader sees
when one fails or is late.

## What the platform does today

Paths are relative to `src/podcast_scraper/` in the platform repository
at commit `d518d9317`. These are readings; only the lines that name
prototype 02 have run.

| Fact | Where |
|---|---|
| An extension declares job kinds: `Extension.job_kinds`, a map from kind to runner | `extensions.py:219` |
| A runner receives `(name, corpus_root, app)` and returns nothing: no attempt number, status or recorder | `extensions.py:71` |
| The scheduler is built only when the jobs API is on | `server/app.py:1032` |
| A public deployment forces the jobs API off | `server/app.py:929-934` |
| `SchedulerService` is a class of its own, given a corpus root, a schedule file and a spawn callback | `server/scheduler.py:277`, `:287` |
| It reads its schedule from the `scheduled_jobs:` key of the operator configuration file it is handed; a missing file or key gives no jobs, and a malformed list registers none | `server/scheduler.py:3`, `:154-155`, `:163-168`, `:359-363` |
| A schedule entry has a `name`, a `cron`, `enabled` and a `kind`; the kind is one of the platform's or one an installed extension declares | `server/scheduler.py:61-85` |
| The spawn callback is called with the entry's name, the corpus root, the configuration file and the kind, not the slot it fires for | `server/scheduler.py:567` |
| Each trigger coalesces missed fires, allows one instance at a time and has one hour of misfire grace | `server/scheduler.py:437-439` |
| A runner that raises is logged and counted; nothing retries it | `server/scheduler.py:555-570` |
| An extension adds CLI subcommands, dispatched by name | `extensions.py:195`, `:220`; `cli.py:3297` |
| The database engines open from the environment on first use | `db/engines.py:380-383` |
| The run table `ingestion_runs` is in the `corpus` schema, with status `running`, `succeeded`, `failed` or `stale` | `db/schema.py:360-379` |
| The accepted design for data jobs, run records and a worker (RFC-141 §7) is not built | `docs/rfc/RFC-141-non-text-content-types.md:438` |

Prototype 02 ran a real cron fire of an extension job inside the platform
server with the jobs API flag on.

The sister product's player also runs its scheduled work from a process
of its own. The practice Bathys takes from it: one registry serves every
way of starting a job, so two lists cannot drift apart.

## Use cases

- The daily temperature file is published late. The next run fetches it
  without anyone acting.
- NCEI replaces a preliminary file with the final one weeks later. A run
  picks the final file up and the values change, with both files kept.
- A job dies half way through. The operator sees which job, which period
  and which attempt, and runs it again.
- A reader opens Pulse on a day when the last two runs failed. The page
  shows the values it has, with their dates.

## Goals

1. Jobs run beside a public deployment that keeps the jobs API off.
2. Every attempt leaves a record that survives the process.
3. Running a job again for the same period changes nothing it should not.
4. A missed or failed run heals on a later run.
5. The move onto the platform's worker replaces a wrapper, not the jobs.

## Constraints

- **Idempotent jobs** (TA §constraints/idempotent-jobs): idempotent for
  the same source and period, raw file first, derived records second, and
  the run recorded.
- **Raw files are immutable** (TA §constraints/raw-files-immutable).
- **One-way dependency** (TA §constraints/one-way-dependency): the
  extension imports the platform.
- **No Prefect** (BA-04 §14.2): one orchestrator and one database.
- A change to the platform goes through an issue and a review (owner,
  2026-12-24).

## Proposed approach

### 1. A worker process of the extension's own

The extension adds one CLI subcommand that starts a worker. The worker is
the same installed image as the public server, in a second process that
opens no port. It builds the platform's `SchedulerService` with a spawn
callback that runs `ocean` job kinds and ignores every other kind, and it
waits.

The readings shape that callback. The schedule is whatever the handed file
lists under `scheduled_jobs:`, so the choice of where the schedule lives
is the choice of which file the worker passes (question 2). A runner takes
the entry's name, the corpus root and the server application
(`extensions.py:70-71`). The worker has no application and passes none, so
no `ocean` runner may depend on it. The callback is told no slot, so the
wrapper works out the `scheduled_for` of the run record itself.

This takes from the platform what it already has (cron triggers, one
instance per job, misfire grace, the report of a slot that never fired)
and matches the process RFC-141 §7 describes. It needs no platform
change. It does rest on an internal class that the platform does not
promise to keep, so the stack's pinned platform commit (TA
§components/stack-folder) is what protects it.

The worker needs:

- the plane's database URL and plane name, for the `ocean` tables; the
  engines refuse to open until every migration history is at head
  (`db/engines.py:181-195`);
- a writable corpus root, where the scheduler keeps its state file
  (`server/scheduler.py:226`);
- a configuration file with the `scheduled_jobs:` list;
- the raw store (TA §components/raw-store);
- `apscheduler`, which the platform's API image installs
  (`docker/api/Dockerfile:70`);
- outbound access to the providers, which the public server does not
  need.

One worker runs. A second one fires every job twice.

The daily temperature job also writes the day's map tiles and value grid to
a directory that the public server mounts read-only
([RFC-011](RFC-011-tiles.md) §3; D14).

### 2. One registry, and a job defined by the gap

Every job is registered once, in `Extension.job_kinds`. The worker and a
one-shot command (`run this job for this period`, for a re-run or a
backfill) both go through that registry and the same wrapper.

A job does not fetch "today's file". It works out which periods in its
window are missing or not yet final, and fills those. A missed slot, a
late publication and a failed attempt are then the same case, and the
next run mends it. For the daily temperature the window includes the
re-check for final files over the last 30 days (BA-04 §14.3.1).

### 3. The run record

The wrapper writes `ocean_run` (TA §contracts/data-dictionary), one row
per attempt and source period:

- the row is written with status `running` before the work starts and
  closed after it, in a transaction of its own, so a rolled-back job
  still leaves its failure;
- the status vocabulary is the platform's: `running`, `succeeded`,
  `failed`, `stale`;
- a period the provider has not published yet is a success that wrote no
  records, not a failure;
- on start, the worker marks a row left `running` as `stale`;
- the wrapper retries a failed attempt up to a limit the job declares,
  with a pause, and each retry is a new row with the next attempt number;
- `error` holds the error class and a short message, never a credential
  or a full URL with a token.

Which files and versions a run read is not repeated here: each value's
evidence names the file, its checksum and its version.

These columns map onto the platform's run record when it exists
(RFC-141 §7): job name, scheduled time and attempt form its natural id,
and counts and errors go in its summary.

### 4. Running a job again

- The raw file is stored under its own name with its checksum before any
  row is written. The same bytes are not stored twice; different bytes
  under the same name are kept beside the first, as prototype 02 does.
- Evidence is unique on file name and checksum, so a second run finds the
  first row.
- A period's rows are replaced in one transaction, not only upserted: a
  cell or record that the newer file no longer has does not stay behind.
- Correction history and superseded evidence stay. What a superseded
  daily value keeps is an open question below.
- A one-shot run and the worker can meet on the same job. The wrapper
  takes a database advisory lock per job, and the second caller records
  nothing and exits.

### 5. What the reader and the operator see

The reader sees data, never job status. Each panel shows the date of the
value it holds and its retrieval time through the evidence
(TA §contracts/evidence-record), so a failed run shows as an older date.
A route that cannot answer gives "data unavailable" on the panel
(TA §components/web-app), and the prerendered content stays.

The operator sees `ocean_run`, the worker's logs and the scheduler's
report of a slot that never fired. A heartbeat shows that the worker is
alive. How an alert reaches a person is deployment and lives outside this
repository. BA-04 §18 asks that a failed run on Pulse's sources reaches
the operator before it reaches readers; the alert is what keeps that.

## Alternatives considered

- **Turn the jobs API on in the public process.** Set aside: it mounts
  the privileged job routes on the internet-facing server, and the public
  posture forces it off (`server/app.py:929-934`).
- **A second, private server process with the jobs API on.** Runs
  `job_kinds` unchanged. Set aside: it brings a whole API, the operator
  routes and the pipeline's job queue to a process that needs a clock,
  and still gives no run record.
- **A plain interval loop calling the job functions.** The smallest thing
  that works, with no
  dependency on the scheduler class. Set aside, not firmly: Bathys's jobs
  have different cadences, which cron expresses and an interval loop
  rebuilds by hand. It is the fallback if the spike shows the scheduler
  class cannot be used cleanly.
- **The host's cron calling the one-shot command.** No new long-running
  process. Set aside: the schedule then lives in deployment
  configuration, outside this repository and outside its tests.
- **Wait for the platform's worker (RFC-141 phase 1a).** The design is
  the best of these, and Bathys builds nothing it later deletes. Set
  aside for now: it is not built and has no date. If it lands before the
  build reaches jobs, it is used and this proposal falls away.
- **Build phase 1a in the platform, as a Bathys change.** Set aside as a
  first step: it is platform work through issue and review, on which V1
  would then wait. It remains open (question 1).
- **Prefect, as the earlier pipeline had it.** Already set aside (BA-04
  §14.2): a second server and a second database.

## Trade-offs

- One more process to deploy, watch and keep single.
- A wrapper for retry, status and locking that the platform's design also
  has, and that is deleted when Bathys moves to it.
- A dependency on a platform class that is not a stated extension seam.
- The worker and the public server share a database role and the plane's
  tables; narrowing the public server to read-only is deployment's work
  and is not verified possible.
- The worker also writes files the public server reads, the daily map
  tiles and value grids (D14; TA §components/rendered-assets), so the two
  share a directory. RFC-011 settles it.

## Open questions

1. Does Bathys offer to build the platform's data jobs (RFC-141 phase 1a)
   itself, or wait for them? (open: O91)
2. Which configuration file does the worker pass to the scheduler: one in
   this repository, or one in deployment configuration?
3. The daily chain (fetch, region aggregates, detection) has an order. Is
   it one job with steps, or separate jobs that each read what is stored?
4. `ocean_observation` has one row per day and cell, so a final file
   overwrites preliminary values. The evidence row stays; are the
   superseded values needed too?
5. Does a panel say "late" when its value is older than the source's
   cadence, or is the date enough? A "late" note needs the cadence in a
   route, which none returns (open: O33).
6. How long are run records kept?

## Closing evidence

This RFC gets its first evidence at the spike and closes at Part 2.

Produced by the spike ([RFC-017](RFC-017-the-spike.md), step 7):

- in the public posture, a configured schedule fires nothing;
- the worker fires `oisst.daily` on its cron and leaves a `succeeded`
  row;
- a forced failure leaves a `failed` row and a `succeeded` retry with the
  next attempt number;
- a killed worker's row becomes `stale` at the next start;
- a second run of the same period leaves every row count unchanged.

Produced by Part 2: the other jobs of
[RFC-014](RFC-014-sources.md) run by the same worker and wrapper, each
leaving a run record and changing nothing on a second run for the same
period.

The platform's state at that time is also evidence: whether RFC-141 phase
1a is built by then.

## How this closes

One ADR: the process that runs the jobs, the run record and the
idempotence rules. TA §components/ocean-extension, §stack (the
"Scheduling" row) and §map change in the same commit.

## Links

- [TA](../adr/BA_TA.md), [ADR-005](../adr/ADR-005-extension-owned-tables.md)
- [RFC-017](RFC-017-the-spike.md), [RFC-002](RFC-002-pages-api-conventions.md)
- BA-04 §14.2, §18; OQ-07

## Changelog

- v0.2 · 2026-12-24 · Two readings added: the scheduler takes its schedule
  from the configuration file it is handed, and what the callback and a job
  runner receive. Daily map files (D14). Open questions carry their register
  numbers. Closes at Part 2 after the spike (D20).
- v0.1 · 2026-12-24 · First draft, from readings of the platform and of
  how the sister product schedules its work.
