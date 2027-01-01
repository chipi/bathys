# RFC-001 — Scheduled jobs of the extension and their run record

> **Status** · Draft v0.18  
> **TA anchor** · TA §components/ocean-extension · TA §contracts/scheduled-jobs · TA §contracts/data-dictionary · TA §constraints/idempotent-jobs · TA §constraints/raw-files-immutable  
> **Related** · [RFC-017](RFC-017-the-spike.md) (the spike), [RFC-002](RFC-002-pages-api-conventions.md) (the pages' API), RFC-014 (sources), [ADR-033](../adr/ADR-033-each-source-is-a-feed-with-its-own-tables-and-shared-content-types.md)  
> **Closes into** · ADR (pending)  
> **Closing slice** · The spike (RFC-017), then Part 2, the data side  
> **Why this is an RFC** · ADR-033 decides how the jobs are cut and scheduled; what Bathys records beside the platform's run record, how a run is repeated safely and when a value counts as late each have more than one honest answer.

## The question

Pulse, the events, a place's "today" and the Globe's layers read rows
that something writes on a schedule. The `ocean` extension runs each source as a feed, a data job of the
platform's ([ADR-033](../adr/ADR-033-each-source-is-a-feed-with-its-own-tables-and-shared-content-types.md)); RFC-014 names the sources.

The platform's data jobs are present at the commit Bathys is pinned to: an
extension declares them, a worker of its own runs them on a schedule, and
each attempt has a row in the platform's run table. The step 7 readings below
are from before that, when nothing joined the three parts for an extension.

The owner decided that the jobs are the platform's own job definitions and
write its run records (D54; D-numbers label the owner's decisions), and, on
1 January 2027, that each source is a feed on the platform's scheduler (ADR-033).
The questions left are what the extension keeps beside the platform's record, how a run is repeated
safely, how the days from 2020 are loaded before release (D93), and when a
value on a page is current, late or unavailable (D35).

## What the platform does today

Paths are relative to `src/podcast_scraper/` in the platform repository
at commit `d518d9317`. These are readings; step 7 ran the behaviour at
`e7f64d117a61`, and its
[findings](../research/findings/spike-step-7.md) give the lines at that commit.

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

The data jobs are read at the pinned commit, `6963412a0`, and Bathys's own
tests run them by calling the worker's method for one attempt:

| Fact | Where |
|---|---|
| An extension declares data jobs, `Extension.data_jobs`, a map from kind to a `DataJob`: what to run, how many attempts and how long to wait between them | `extensions.py:96`, `:261` |
| A job is handed its attempt: entry name, kind, corpus root, slot, attempt number, the run's id and the first attempt's, and a function that records counts | `extensions.py:76` |
| A kind declared both as a data job and as a job kind stops the worker | `extensions.py:402` |
| The worker is `jobs run`, with a schedule file of its own, no port, a heartbeat file and a clean stop | `jobs_worker.py` |
| Each attempt is a row of `ingestion_runs` with `job_kind` set, claimed before the job runs; a row left `running` turns `stale` when a worker starts | `jobs_worker.py`, `db/job_runs.py` |
| A failed attempt's exception text is stored in its row as it is, cut to a length (platform issue 2842) | `jobs_worker.py` |

The platform's maintainers confirmed on 28 December 2026:

- the supported deployment is one jobs worker for each schedule for each
  database;
- `job_kinds` keeps working beside `data_jobs`;
- the rows of job runs may be read by SQL;
- a restart loses the interrupted slot and any retry still waiting until the
  next slot of the cron, so a job must be gap-based or idempotent;
- once platform issue 2845 lands, the worker opens and checks the plane
  engines at start, and a job that opens one lazily is not a supported path.

The sister product's player also runs its scheduled work from a process
of its own. The practice Bathys takes from it: one registry serves every
way of starting a job, so two lists cannot drift apart.

### What step 7 showed

TA §contracts/scheduled-jobs holds what exists and what the runs showed.
The two facts that shape this RFC:

- in the public posture nothing schedules an extension's job;
- the platform's run table holds a row per attempt only because a wrapper of
  Bathys's own calls a platform function. The platform's scheduler records
  nothing for an extension's job.

The trigger of the spike worked, and it stands on platform internals that are
public nowhere: the scheduler class and the run-record function. The platform
promises to keep neither, and its data jobs replace Bathys's use of the first
and, for a run of the worker, of the second.

## Use cases

- The days from 2020, or the baseline years, are loading, stop half way and
  carry on.
- The daily temperature file is published late. The next run fetches it
  without anyone repairing anything.
- NCEI replaces a preliminary file with the final one weeks later. A run
  picks the final file up and the values change, with both files kept.
- A job dies half way through. The operator sees which job, which period
  and which attempt, and runs it again.
- A reader opens Pulse on a day when the last two runs failed. The page
  shows the values it has, with their dates; the delay is an alert, not a word on the page.

## Goals

1. Jobs run beside a public deployment that keeps the jobs API off.
2. Every attempt leaves a record that survives the process.
3. Running a job again for the same period changes nothing it should not.
4. A missed or failed run heals on a later run.
5. The move onto the platform's worker replaces a wrapper, not the jobs.
6. Every route can say whether a block of data is current, late or
   unavailable (D35).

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
- The jobs are the platform's job definitions and write its run records
  (D54).

## Proposed approach

### 1. The platform's data jobs: the feeds

[ADR-033](../adr/ADR-033-each-source-is-a-feed-with-its-own-tables-and-shared-content-types.md) decides the cut. Each source is a feed, one data job that runs the extension's own
commands in their order, `ocean.items` has the platform store what the feeds wrote, and `ocean.report` fails when a
feed is late or a source quiet. The schedule is
`ocean/bathys_ocean/feeds.yaml`; the jobs are in TA §contracts/scheduled-jobs. The temperature feed holds the order
of the days, the series and the heatwave detection of each baseline.
[RFC-023](RFC-023-data-products.md) proposes a finer cut, one job for each data product, chained with the platform's
`after`.

The data job `argo.index` was built first and stays declared; the schedule does not name it, and `feed.floats` runs
the command `argo-index`.

`argo.index` runs the code path of its command, so its run events, its lock and
its `ocean_run` row are the command's. It refuses to run when `OCEAN_DATA_DIR`
is not set, so that a worker in the wrong place never downloads the raw data
again into a directory of its own. It records its counts on the platform's row.
A failure carries a fixed text with no address, because the platform stores
exception text unredacted (issue 2842). A run by hand is told apart from the
worker's by `PODCAST_RUN_TRIGGER`: a worker's environment sets it, or its run
events say `manual`.

The job reads and writes the player plane through the platform's ordinary
engine accessor, which opens the engine on first use. Once the platform opens
the plane engines at its worker's start (issue 2845), the engine is already
open when the job asks, and the job needs no change.

**Removed:** `worker.py` and its command `jobs-run`, the trigger that built the
platform's scheduler in a process of Bathys's own. `runs.py`, the wrapper that
locks, retries and records, stays: a feed's steps run through it as a hand run
does, and a step that finds its lock held fails the feed.

The daily temperature job also writes the day's map file to a directory that
the public server reads ([RFC-011](RFC-011-tiles.md) §3; D95). As built,
`days-load`, a step of `feed.temperature`, writes it, and the commands by hand
(`days-load`, `day-file`) still do.

### 2. One registry, and a job defined by the gap

Every scheduled job is registered once, with the platform: in
`Extension.data_jobs`, or in `Extension.job_kinds` until it moves; never both,
which stops the worker. The worker and a one-shot command (`run this job for
this period`, for a re-run or a backfill) run the same code.

A job does not fetch "today's file". It works out which periods in its
window are missing or not yet final, and fills those. A missed slot, a
slot lost to a restart, a late publication and a failed attempt are then the
same case, and the next run mends it. For the daily temperature the window includes the
re-check for final files over the last 30 days (BA-04 §14.3.1). The job takes
one day. The command `days-load` works out the gap: it asks for every day of its
range that is missing or unfinished, and every day still held as preliminary,
however old, since hand runs can be a month apart.

The strip "This month in the ocean" (D34; TA route 23) adds jobs, their
names proposed: `expeditions.update`, `vessels.update`, `worms.new` and
`redlist.changes`, with the change records of `wdpa.monthly`; Coral Reef
Watch is read by `crw.daily` already. A source's job is scheduled only once
its terms are read (D19; [RFC-014](RFC-014-sources.md)). Surface currents and
chlorophyll add `currents.daily` and `colour.daily` on the same condition
(D30).

### 3. The run record

Every attempt writes the platform's run record (D54). For a data job the
worker writes it, and the retries and the marking of rows left open are the
worker's too.

Beside it the extension keeps `ocean_run`, which its routes read: the
platform's rows are in the `corpus` schema, on which the plane roles have no
privilege. Its columns and status words are TA §contracts/data-dictionary.

- Under the worker, `platform_run_id` is the id of the attempt's row,
  `job:{entry}:{slot}:{attempt}`, and the wrapper writes no second record.
- `scheduled_for` is when the run started, not the slot. The platform's row
  holds the slot, and `ocean_run` is unique on job, `scheduled_for`, attempt
  and period, while a retry of the platform's starts the wrapper's own count at
  1 again.
- A run by hand keeps the older record: the wrapper writes both rows, the
  platform's under an `ocean:` key.
- A period the provider has not published yet is a success that wrote no
  records, not a failure.
- A failed job leaves its failure: the record is written apart from the job's
  own transaction.
- An error is stored as its class and a short message, never a credential
  or a full URL with a token.

Which files and versions a run read is not repeated here: each value's
evidence names the file, its checksum and its version.

### 4. Running a job again

- The raw file is stored under its own name with its checksum before any
  row is written. The same bytes are not stored twice; different bytes
  under the same name are kept beside the first.
- Evidence is unique on file name and checksum, so a second run finds the
  first row.
- A period's rows are replaced in one transaction, not only upserted: a
  cell or record that the newer file no longer has does not stay behind. So do
  `oisst-fetch`, `days-load` and `series-build`; a day held from a final file is
  never replaced by a preliminary one.
- Correction history and superseded evidence stay. What a superseded
  daily value keeps is an open question below.
- A one-shot run and the worker can meet on the same job. The wrapper takes a
  database advisory lock per job, and it stays: the platform's claim protects
  one attempt of one slot and not a run by hand. A data job that finds the lock
  held fails its attempt.

Step 7 ran the same day twice by the one-shot command and no cell, evidence or
raw file count changed.

### 5. Loading the record

Before release the days from 2020 are loaded once, and after it a day is added
each day (D93, which replaces D31's whole record since 1981 for V1; the long
record is V2). From 1 January 2020 to 25 December 2026 is 2,551 days; the load
counts its own days from the start date to the newest day published. Besides,
the baseline years 1982 to 2020 are fetched once for the heatwave thresholds
(D94). The server keeps the raw daily files from 1 January 2016, which a full
detection run reads, and a comparison record of 1982 to 2019 is kept
([RFC-003](RFC-003-observation-uncertainty.md) §4; decided on 30 December 2026).

The backfill is the job run over a range, by hand, not a second program.
It is the command `days-load`, which stores each day as `oisst-fetch` does and
writes its day file; `series-build` then makes the global band's values, and
`heatwave-climatology` the thresholds. Detection is not built.

- It asks which days are missing or not final and fills those, so a stopped
  load carries on where it was, and a second run changes nothing.
- It writes run records like any run, one per day of source, and a day
  interrupted is left `running` and turns `stale`.
- It takes the job's lock for a bounded batch of days and gives it up
  between batches, so a daily run is not shut out for the length of the
  load.
  Open: the range run takes the lock again at once, and a daily run only
  tries for it, so it rarely gets in between batches; to be settled before
  anything is scheduled.
- It runs in order of work: the raw files and daily values, then the region
  series and the climatologies of both baselines (D37), then detection from
  2020 (D93), in date order under each baseline, since an event's identity
  follows from the day before. A day's map file needs only that day.

The load was run by hand on the development machine and measured on
26 December 2026 ([findings](../research/findings/2026-12-26-real-load.md)):

| Step | Time | Size |
|---|---|---|
| Baseline download, 1982 to 2020, 14,245 files | about 3.5 hours | 23.9 GB |
| Thresholds of both baselines | 48 minutes | 5.6 GB |
| The 2,550 days from 2020-01-01 to 2026-12-24, the first 366 read from the baseline's files | 73 minutes | 2.4 GB of day files, 5.1 million rows |
| Series of the band, 2,550 days and 84 months | 75 seconds | 5,268 rows |

Not measured: detection, which is not written; the provider's rate limit, if it
has one; and the database's size on disk.

The other sources are loaded from 2020 too (D93); where a provider's history
starts later, from there. Records that carry their own dates are open (O109).

### 6. When a value is current, late or unavailable

A block of data has one of three states (D35). A reader page says only
`unavailable`; the data catalogue at `/data` says each dataset's status, which tells
our delay from the provider's (TA §contracts/dataset-status), and
`ocean.report` sends each feed's lateness to the observability stack. A route
computes the state when it
answers, from the value's date and the run records, and returns it as `state`
(TA §contracts/route-table). The rule is proposed. Its thresholds for daily
sources are built for OISST and the Argo index, and routes 1, 2, 10, 21, 26 and
27 answer by it; routes 5, 8 and 14 do not yet.

| State | When |
|---|---|
| `unavailable` | No value is held that may be shown |
| `late` | A value is held, and it is older than its source allows, or no run of its job has succeeded for longer than allowed |
| `current` | A value is held and neither is so |

The thresholds follow how often a source updates. All are proposed, and are
constants declared with the job:

| Source | Value older than | No successful run for |
|---|---|---|
| OISST and what is derived from it: maps, series, heatwaves. A preliminary file comes about 2 days after its day (BA-03 §1.3) | 11 days: a week between two runs, and up to four for the file to come | 8 days |
| Other daily sources (Coral Reef Watch, Argo, currents, chlorophyll); their publication lag is not recorded here | 11 days | 8 days |
| Weekly (species records) | no rule: the dates are the records' own | 14 days |
| Monthly (protected areas) | no rule | 62 days |
| Irregular (expeditions, new species, Red List changes, vessel positions) | no rule: a quiet month is not late | two of the job's own intervals |

- Where no worker runs the schedule, a daily value passes these thresholds
  within days of the last run, and reads `late`.
- A block built from several sources takes the worst of their states.
- A value asked for by its own past day (a map of 2021, the value under the
  cursor on it) is `current` or `unavailable`, never `late`; lateness belongs
  to the newest value. Route 26 gives the last day held of the maps in its window,
  and without a window that is the newest day held.
- A dataset with no source or unread terms is absent, not `unavailable`
  (D19).
- A preliminary value is `current` when on time; `product_state` says what it
  is.
- A state can lag by the shared cache's lifetime
  ([RFC-002](RFC-002-pages-api-conventions.md) §6).

### 7. What the reader and the operator see

The reader sees data and its state, never job status. Each panel shows the
date of the value it holds and its retrieval time through the evidence
(TA §contracts/evidence-record). A route that cannot answer gives "data
unavailable" on the panel (TA §components/web-app), and the prerendered
content stays.

The operator sees `ocean_run`, the worker's logs, the report of a slot that
never fired and the command `sources-report`, a line for each feed and the items job, which `ocean.report` reads
each day. The platform's worker brings a heartbeat (D77). How an alert
reaches a person is deployment and lives outside this repository. BA-04 §18
asks that a failed run on Pulse's sources reaches the operator before it
reaches readers; the alert is what keeps that.

## Alternatives considered

- **One data job for each step, on staggered crons.** Each step keeps its own
  retries and rows. Set aside: nothing enforces the order, so a late or failed
  step lets the next one run on the day before.
- **One data job for everything, Argo included.** One entry to schedule. Set
  aside: a failure of the Argo index would block the temperature chain, which
  does not read it.
- **Dropping `ocean_run` for the platform's rows.** One record of each attempt.
  Set aside: the routes read `ocean_run` for a value's state, and the plane
  roles have no privilege on `corpus`.
- **The slot in `ocean_run.scheduled_for`, with the unique constraint widened
  to carry it.** Bathys's row would name its slot. Set aside: it needs a
  migration, and the platform's row, which `platform_run_id` names, holds the
  slot already.
- **Keep Bathys's own trigger running until the platform's lands.** Step 7
  showed that it works. Set aside by D80: it rests on internals that are
  public nowhere, and it is deleted as soon as the platform's worker exists.
- **Turn the jobs API on in the public process.** Set aside: it mounts
  the privileged job routes on the internet-facing server, and the public
  posture forces it off (`server/app.py:929-934`).
- **A second, private server process with the jobs API on.** Runs
  `job_kinds` unchanged, and step 7 saw it fire. Set aside: it brings a whole
  API, the operator routes and the pipeline's job queue to a process that
  needs a clock, and the platform still records nothing by itself.
- **A plain interval loop calling the job functions.** The smallest thing
  that works, with no dependency on the scheduler class. Set aside: Bathys's
  jobs have different cadences, which cron expresses and an interval loop
  rebuilds by hand, and the platform has a worker.
- **The host's cron calling the one-shot command.** No new long-running
  process. Set aside: the schedule then lives in deployment
  configuration, outside this repository and outside its tests.
- **Jobs of our own, with run records only in our own tables.** A route that
  depends on nothing internal. Set aside by D54.
- **A separate program for the backfill.** It could skip what a daily run
  needs. Set aside: two paths that write the same rows drift apart.
- **A `late` flag written by a job.** One place for the rule. Set aside: a
  job that does not run cannot say that it did not.
- **Prefect, as the earlier pipeline had it.** Already set aside (BA-04
  §14.2): a second server and a second database.

## Trade-offs

- Where no worker runs, values are as new as the last hand run, and someone
  has to make it.
- Two run records for one attempt: the platform's and Bathys's detail.
- One chain means a failure in a late step repeats the earlier ones, which
  then find nothing to do.
- A restart of the worker loses the interrupted slot and any waiting retry
  until the next slot.
- The job also writes files the public server reads, the day's map files
  (D95; TA §components/rendered-assets), so the two share a
  directory ([RFC-011](RFC-011-tiles.md) §3).

## Open questions

1. `ocean_observation` has one row per day and cell, so a final file
   overwrites preliminary values. The evidence row stays; are the
   superseded values needed too?
2. The thresholds of section 6, once each source's publication lag is
   measured.
3. How long are run records kept? A state needs at least the last
   successful run of each job.

## Closing evidence

This RFC has its first evidence from the spike and closes at Part 2.

Produced by the spike ([RFC-017](RFC-017-the-spike.md), step 7), with
Bathys's own trigger: the results are in its table and its
[findings](../research/findings/spike-step-7.md).

Produced for `argo.index`, by the extension's tests
(`ocean/tests/test_data_jobs.py`), which call the worker's method for one
attempt on a made-up index: a `succeeded` row of the platform's and an
`ocean_run` row that names it; a forced failure that leaves a `failed` row and
a `succeeded` attempt 2; a held lock and a missing data directory that fail
with their fixed texts; a second run that changes no count.

Produced on the platform's jobs worker, on a development machine, on 31 December 2026 (UTC):

- all eight feeds and the `ocean.items` job succeeded; a failed step left a `failed` row and was named; a second run
  wrote nothing new;
- feeds fired on their cron by the worker;
- the worker killed during the temperature feed, at step 5; at its next start the row read `stale`; the next slot ran
  the whole feed, 15 steps, and succeeded.

Not run: a retry by the worker's own timer, a missed slot, and the public posture beside a server. The RFC stays open
for them.

Still to produce, **on a running worker** (D77), for the feeds:

- in the public posture, beside a server, the worker fires the job on its cron
  and the platform's own code leaves a `succeeded` row;
- a failed attempt is retried by the worker's own timer;
- a second run of the same period leaves every row count unchanged;
- a stopped worker's missed slot, and what the platform does with it,
  recorded.

Produced by Part 2: the other jobs of [RFC-014](RFC-014-sources.md) run by the
same worker, each leaving a run record and changing nothing on a second run
for the same period; the days from 2020 loaded, stopped once and resumed, with
the measurements of section 5; and each state shown by a test that moves the
clock and fails a run.

## How this closes

One ADR: how the jobs are declared and run, the run records, the
idempotence rules and the rule for current, late and unavailable. TA
§components/ocean-extension, §stack (the "Scheduling" row) and §map change in
the same commit.

## Links

- [TA](../adr/BA_TA.md), [ADR-033](../adr/ADR-033-each-source-is-a-feed-with-its-own-tables-and-shared-content-types.md)
- [RFC-017](RFC-017-the-spike.md), [RFC-002](RFC-002-pages-api-conventions.md)
- [Findings of spike step 7](../research/findings/spike-step-7.md)
- BA-04 §14.2, §18; OQ-07

## Changelog

- v0.18 · 2027-01-01 · §6: the daily sources are asked once a week, so a value is late after 11 days, or after 8 with no good run.
  No reader page says that a value is late (owner); the data catalogue says a status, and `ocean.report` sends an event.
- v0.17 · 2027-01-01 · ADR-033 supersedes ADR-014: each source is a feed on the platform's worker, so §1 and the
  statements that nothing is scheduled are brought in line. `worker.py` is deleted. Closing evidence from the runs of
  31 December 2026 (UTC): the feeds, fires on a cron, and a killed worker's chain mended by the next slot. Not closed:
  a retry by the worker's timer, a missed slot and the public posture are not run.
- v0.16 · 2026-12-30 · §5: the server keeps the raw files from 2016, and a comparison record of 1982 to 2019 is kept
  (decided).
- v0.15 · 2026-12-30 · §1 names RFC-023's proposal of one job for each data product, chained with `after`.
- v0.14 · 2026-12-28 · The platform's data jobs are present at the pinned commit. Proposed: one chained OISST job and a
  separate Argo job; `ocean_run` and the advisory lock are kept. Built: `argo.index` as a data job. Records what the
  platform's maintainers confirmed. The open questions on the platform's record, on runs by hand and on the chain are
  answered above and leave the list.
- v0.13 · 2026-12-26 · §5 gives the measured times and sizes of the load in place of projections; §6's rule is read
  by route 10 too, and by route 21 for the Argo index.
- v0.12 · 2026-12-26 · §5 states an open point: the lock's hand-over between the batches of a load does not let a
  daily run in.
- v0.11 · 2026-12-26 · §6's rule is read by routes 26 and 27 too, and route 26 reports the newest day held of the maps.
- v0.10 · 2026-12-26 · Built: `days-load`, the range load that works out the gap and replaces a day's rows;
  `series-build` and `heatwave-climatology`. §6's rule is read by routes 1, 2 and 21.
- v0.9 · 2026-12-25 · The tile job and the days-held route are removed (D96); `day-file` writes a day's map. The owner
  confirmed the reading of D94.
- v0.8 · 2026-12-25 · The load is the days from 2020 (D93, replacing D31 for V1) and the baseline years once (D94,
  unconfirmed reading); no timer of ours, for the release too (D92, confirming D80); the job writes a day's map file
  (D95). Open: O109.
- v0.7 · 2026-12-25 · Consolidation (D77, D80): the copies of the platform's job
  shape and of the `ocean_run` columns are replaced by citations of TA.
- v0.6 · 2026-12-25 · References repointed: ADR-014 supersedes ADR-005 (D77, D80).
- v0.5 · 2026-12-25 · From spike step 7: nothing schedules an extension's job in the public posture, and the trigger that
  worked stands on internals that are public nowhere. The platform builds its data jobs (D77, issue 2836); until then
  nothing is scheduled and jobs run by hand (D80), and the trigger and wrapper are on hold. New: what `ocean_run` keeps;
  the closing evidence is step 7 run again on the platform's worker.
- v0.4 · 2026-12-25 · The load of the whole record no longer orders heatwave detection across it as settled: whether past heatwaves are detected back to 1982 is open (O97).
- v0.3 · 2026-12-25 · The proposal restated to D54: the platform's job
  definitions and run records, triggered by our process until the platform
  schedules them in its public mode, with that platform change named as the
  later step. New: the backfill of the whole record (D31); the rule and
  thresholds for current, late and unavailable (D35); the strip's and the new
  layers' jobs (D30, D34).
- v0.2 · 2026-12-24 · Two readings added: the scheduler takes its schedule
  from the configuration file it is handed, and what the callback and a job
  runner receive. Daily map files (D14). Open questions carry their register
  numbers. Closes at Part 2 after the spike (D20).
- v0.1 · 2026-12-24 · First draft, from readings of the platform and of
  how the sister product schedules its work.
