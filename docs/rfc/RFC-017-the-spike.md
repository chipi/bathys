# RFC-017 — The spike: one kind end to end, with measured results

> **Status** · Closed v0.8 into [ADR-015](../adr/ADR-015-bathys-builds-on-the-seams-the-spike-ran.md)  
> **TA anchor** · TA §components/ocean-extension · TA §components/web-app · TA §components/rendered-assets · TA §contracts/curated-import · TA §contracts/route-table · TA §contracts/data-dictionary  
> **Related** · [RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-002](RFC-002-pages-api-conventions.md), [RFC-004](RFC-004-content-model.md), [RFC-011](RFC-011-tiles.md), [RFC-015](RFC-015-web-application.md), RFC-016 (development and operations), ADR-011, ADR-014  
> **Closes into** · [ADR-015](../adr/ADR-015-bathys-builds-on-the-seams-the-spike-ran.md)  
> **Closing slice** · The spike (RFC-017)  
> **Why this is an RFC** · The definition set rests on readings of the platform's code, and which of them to test, how far to carry one kind and what counts as passing are choices with real alternatives.

## The question

Prototype 02 ran one extension table, one fetch and one read route on the
platform. Everything else that the other documents say about the platform
and the build is read and not run. A sister project that wrote its
definition on readings found blocking facts in the code afterwards.

The question is what the smallest run is that turns the readings that
matter into facts. It goes from a curated file to a page that calls a
route. It also goes down the riskiest path of V1: a job, derived rows,
tiles written to a shared directory, routes that serve them and a page
that is a shell. It answers what RFC-001, RFC-002, RFC-004, RFC-011 and
RFC-015 cannot answer on paper. Below, D-numbers
label the owner's decisions and O-numbers the open questions.

The spike's code is the start of the real app (D23). It is written where the
web app and the extension live, on the stack of the sister project Orrery
(SvelteKit with its static adapter), and what it leaves is the first commit
of Part 1.

## Use cases

- The writer of an ADR needs a result, not a file and line.
- The owner wants to know whether a platform change stands between the
  build and V1.
- The build needs to know how long a full prerender takes before it
  commits to prerendering every entry.
- The build needs to know that a day of the map gets from a provider file
  to a tile a browser can ask for.

## Goals

1. One kind carried end to end: file, page, row, route, page.
2. A thin data slice carried end to end: provider file, rows, tiles,
   routes.
3. Each claim the other documents rest on is run, and passes or fails.
4. Every result is a count, a time, a size, a status code or a file.
5. Nothing shared is touched, and the app and extension code is written to
   be kept (D23).

## Constraints

- Local only: a throwaway Postgres in a compose project of its own, and
  processes the spike starts and stops itself.
- No change to the platform. A missing seam is a result, written down,
  and not patched.
- D23 approves the web framework (SvelteKit with its static adapter) and
  what the extension needs to install into the platform; D78 approves the
  local web server of step 8 and the image library of step 9. Anything beyond
  these still needs the owner's approval before it is installed.
- No provider data is committed (TA
  §constraints/no-provider-data-in-repo).
- The web app is written in `web/` and the extension in `ocean/`
  ([RFC-016](RFC-016-development-and-operations.md) §1; D23). What the spike
  makes up only to test with (the synthetic entries, the synthetic event row,
  the place file and relation of step 6, the planted faults, the polygon of
  step 11) is test data and no part of the site's content.

## Proposed approach

The steps run in order; a failed step is recorded and the steps that do
not depend on it still run. The platform commit is pinned first and
written into the results. TA's readings are at `d518d9317`, which is on a
batch branch and not the trunk, so the spike states which commit it
pins and re-reads the lines that moved.

### Step 1: the platform with the extension installed

Stand the platform up from a clean checkout with a start of the `ocean`
package, in `ocean/`, installed through its entry point, taken from
prototype 02.

- **Measure:** commands needed, time from clean checkout to a healthy
  server, manual fixes.
- **Exit:** the migration command exits 0; the health route answers 200;
  the extension is in the loaded list.

### Step 2: the files

The 11 missions and 32 assets of the mock-up become data files, each kind
checked by a schema with the shape TA §contracts/curated-files proposes
for an entry, its sources per fact included. The rule that every fact has
a source (ADR-011; D11) is tested here, as
[RFC-004](RFC-004-content-model.md) asks of the spike. The check for it
can be switched off, because the mock-up's facts are not yet sourced one
by one.

- **Measure:** files converted; schema errors; links by id resolved (the
  mock-up's missions name assets 25 times, and its assets name missions
  by title); organization ids that do not resolve; fields that need a
  hand-written value (dates, positions); facts with no source.
- **Exit:** with the source check off, 43 records validate with 0
  unresolved ids; with it on, it names every fact with no source and their
  count is recorded; a missing source, a relation to no file and a renamed
  fact key, each planted alone, make the check exit non-zero; one relation
  added to the vocabulary validates with no change to code.

### Step 3: two prerendered pages

One mission page and one asset page at their addresses, built by the app in
`web/`, SvelteKit with the static adapter (D23), with the platform stopped.

- **Measure:** build time; size of each page; whether the entry's text is
  in the HTML.
- **Exit:** the build succeeds with no platform running; each page's HTML
  contains the entry's one-line summary and reads with scripts off.

### Step 4: build time at scale

Prerender the 43 entries, then 2,000 synthetic entries. V1 is in English
(D1), so the run with one copy of each page per locale, part of this step
in v0.1, is after V1.

- **Measure:** wall time, peak memory and output size for each run, on a
  named machine type.
- **Exit:** both runs finish, and their numbers are in the results table.
  No pass mark is set: no budget for build time is decided.

### Step 5: the import

A command of the extension loads the keys of the files into
`ocean_curated_record`, `ocean_curated_relation` and `ocean_import`
(TA §contracts/data-dictionary), reconciles in full and verifies
(TA §contracts/curated-import).

- **Measure:** rows against files; time; second run; effect of a deleted
  file; effect of a row changed by hand.
- **Exit:** 43 record rows with matching hashes; a second run changes 0
  rows; deleting a file removes its row and its relations; a hand-changed
  row makes verification exit non-zero.

### Step 6: the route and the page that calls it

The reference has no route keyed by a mission. The spike serves route 8
(a place's timeline) and route 17 (the release) from TA
§contracts/route-table. To give route 8 something to join, it adds one
place file, one hand-written relation from a mission to that place, and
one synthetic event row in the local database. A place page calls
route 8.

- **Measure:** status codes; latency; response size; requests the page
  makes and to which hosts; the page with the platform stopped.
- **Exit:** route 8 answers 200 with an entry of kind `mission` whose
  `ref_id` is the file's id, and an entry of kind `event`; route 17's
  commit equals the commit the site was built from; the page makes 0
  requests to another host; with the platform stopped it shows its
  authored content and "data unavailable".

### Step 7: a scheduled job (for RFC-001)

The `oisst.daily` job of prototype 02, declared as the platform's own job
(`Extension.job_kinds`, `extensions.py:219`, read and not run) and triggered
by a process of ours (D54), with a minimal `ocean_run` for what TA
§contracts/data-dictionary still gives it.

| Run | Exit |
|---|---|
| The server in the public posture, with a schedule every 2 minutes, watched for 10 minutes | 0 runs, which confirms the reading |
| Our trigger process, which builds the platform's scheduler, same schedule | Per fire, a run record written by the platform's own code, a `succeeded` row and the day's cells stored |
| A forced failure on the first attempt | A `failed` row and a `succeeded` row with attempt 2 |
| The worker killed during a run, then started | The open row reads `stale` |
| The same day run twice by the one-shot command | Cell, evidence and raw file counts unchanged |
| The worker stopped over a slot, then started | What fires and what is reported as skipped, recorded |

The test of the public posture uses no real deployment.

- **Exit (run record):** after one triggered run, the platform's run table
  (RFC-001, "What the platform does today") holds a row for it that the
  platform's own code wrote, not SQL of the extension. Whether the platform
  lets an extension's job write one outside the jobs API is not verified. If
  it does not, the row fails and names the missing seam.

### Step 8: the public posture (for RFC-002)

Start the server as a public deployment does, behind a local web server
that forwards only the `ocean` routes.

- **Measure:** the list of routes the application itself answers; status
  of the schema, account and metrics addresses through the web server;
  cross-origin headers for a request that states a foreign origin and one
  that states a local one; whether the answer is compressed, and by which
  process.
- **Exit:** through the web server only `ocean` routes answer 200; no
  cross-origin header leaves it; a response over 10 KB is compressed.

### Step 9: the data slice (for RFC-002 and RFC-011)

Store 30 days of the sea surface temperature product with the job of step
7, the shortest run that makes a 30-day scrub. For each day the job also
renders the picture tiles and writes the value grid to a directory that
the public server mounts read-only. The server, in the posture of step 8,
serves routes 3, 18, 19 and 20.

- **Measure:** render time per day; files and bytes of one day's tiles and
  grid; size, compressed size and latency (50th and 95th percentile of 50
  calls) of routes 3, 18 and 19; a 30-day scrub, timed from a script that
  asks for the frame and the tiles of one view day after day, with empty
  caches and again with full ones, and its request count; the schema
  generated from the code.
- **Exit:** route 20 lists the days stored, and a day removed on purpose
  is listed as missing; each frame carries its evidence; all 42 tiles of
  one variable and day answer 200 as PNG; a level above the frame's
  `max_zoom` and an unknown revision answer 404; route 19 gives the value
  grid's value for the cell, with evidence; rendering an unchanged day
  again gives the same revision and the same bytes; changed source bytes
  give a new revision; the public server cannot write to the directory;
  the schema's paths, parameters and field names for the routes served
  match TA §contracts, or every difference is listed.

No pass mark is set for a time. The scrub is timed without the engine, so
it says nothing about drawing on a phone.

### Step 10: platform search (after V1)

Not run. V1 searches a static index, and platform search over an
extension's records follows V1 (D7). The number is kept so that references
to the other steps hold; [RFC-012](RFC-012-search.md) carries the
question.

### Step 11: one point-in-polygon lookup

A polygon drawn by hand, no provider data, is stored, and the extension
looks up one point inside it and one outside, the shape of route 14. It is
done as TA §contracts/data-dictionary proposes: GeoJSON with its bounds,
tested in the extension's code, with no spatial database extension.

- **Measure:** the time of the lookup; whether the platform's database
  image carries a spatial extension, should code not be enough (not
  verified).
- **Exit:** the inside point returns the polygon's name and category and
  no geometry; the outside point returns an empty list; both work with no
  database extension. If they do not, the row fails and says what was
  missing.

### Step 12: the database plane

The platform keeps one schema per plane, and an extension's tables go into
both by default (`src/podcast_scraper/extensions.py:171`); prototype 02
names one.

- **Measure:** the schema or schemas the `ocean` tables land in after the
  migration; the plane the worker and the public server each open; the
  planes on which the extension's migration history is checked at start
  (`db/engines.py:181-195`, under `src/podcast_scraper/`, read at
  `295eed6da`, not run).
- **Exit:** the three are named in the results, and a row the worker wrote
  is returned by a route of the public server.

### Step 13: the event page's shell

The one prerendered shell of [RFC-015](RFC-015-web-application.md) §3,
answered by the local web server for an address under `/atlas/event/`, fed
by route 5 from the synthetic event row of step 6. V1 ships an event's page
this way, with a share picture per event (D33); step 14 checks the picture.

- **Measure:** the status for a known and an unknown id; what the HTML
  holds before any script runs, the preview tags included; the page with
  scripts on and with scripts off.
- **Exit:** with scripts on, a known id shows the row's values and an
  unknown id says "no such event"; with scripts off, what is readable is
  recorded; both addresses answer 200.

### Step 14: the share picture of one event

The extension contributes a share card for the synthetic event of step 6
(TA §contracts/event-share-picture) through the platform's seam (`extensions.py:215`, read and not run), and the
local server of step 8 answers the event's address as RFC-015 §3 needs.

- **Measure:** the card address's status, type, size and time; the preview
  tags in the HTML at the event's address before any script runs; which
  process answered each; what an unknown id gets.
- **Exit:** the card address for the event answers 200 with an image of that
  event; the HTML at `/atlas/event/{id}` holds preview tags naming that event
  and that address; neither needs a sign-in; no platform code is changed. If
  any fails, the row fails and names what the platform or the server lacks.

### What the spike leaves

The app in `web/` and the extension in `ocean/`, with the data files of step
2, are committed as the first commit of Part 1 (D23). The results table is
filled for that code.

- **Exit (proposed):** from a clean checkout of that commit the extension
  installs into the pinned platform and the app builds; no test data of the
  spike is among the site's content.

### Results

| Step | What | Result | Pass |
|---|---|---|---|
| 0 | Platform commit pinned | `096aa54ef223`, the tip of the platform's `batch-4/public` branch on 2026-12-25, which the owner named as the branch to build on (D72); written to `PLATFORM_REF`. Steps 1 to 7 were run at `e7f64d117a61`, the tip of batch 5 that morning; after the move the migration applies nothing new, the extension's 21 tests pass and the import verifies with 0 differences, and steps 2 to 7 were not run again. TA's readings were at `d518d9317`: the lines they cite are not yet re-read at this commit | Pass |
| 1 | Time to healthy; manual fixes | Six commands (environment, two installs, database, migration, server). With a warm package cache on an Apple M-series laptop under heavy other load: installs 9 s, database 3 s, migration 7 s (38 corpus, 4 player and 1 ocean revision applied, exit 0), health 200 one second after start; the extension is in the loaded list and its route is in the schema (94 paths, 1 of ours). The three offline tests pass. Manual fixes: 0. A cold-cache time was not measured | Pass |
| 2 | Records valid; unresolved ids; facts with no source; planted faults | 43 files (11 missions, 32 assets) converted by a script; 0 schema errors. With the source check off: 2 unresolved references, both to the operator `intl`, which is a catch-all and no organization (O98), so the first exit line fails. With it on: 164 of 164 facts have no source of their own, as the mock-up sources an entry and not a fact. The missions name assets 25 times and all resolve; assets name missions by title 19 times and 7 resolve. The three planted faults each exit non-zero, but a renamed fact key is caught only where something refers to it. A relation added to the vocabulary validates with no change to code. Seven points the specification left open are in the [findings](../research/findings/spike-step-2.md) | Fail (first line); the rest pass |
| 3 | Build time; text in HTML | The app in `web/` (SvelteKit 2.70 with its static adapter 3.0, Svelte 5.63, Vite 5.4) prerenders `/atlas/{kind}/{id}` from `content/`. The build exits 0 with no platform running and made no network attempt (checked with a guard that refuses fetch and sockets). The one-line summary is in the HTML of both pages after every script is removed. `challenger-expedition.html` is 4,546 bytes, `alvin.html` 3,133 | Pass |
| 4 | 43 and 2,000 pages: time, memory, size | On an Apple M4 Pro (14 cores, 48 GiB) under a load average above 30, so not clean: 43 entries in 1.7 to 1.9 s, peak 580 to 616 MiB, 536 KB in 103 files; 2,000 synthetic entries in 3.7 to 3.8 s, peak 781 to 788 MiB, 18 MB in 4,017 files. Time and memory are the build process's own (npm's start and one child process are left out) | Pass (no pass mark is set) |
| 5 | Rows; second run; delete; tamper | The command `curated-import` loads `content/` into `ocean_curated_record`, `ocean_curated_relation` and `ocean_import`: 43 rows with matching hashes and 79 relations, in 0.3 s. A second run changes 0 rows. Deleting a file removes its row and its 2 relations; the 3 relations from other files that point to it stay. A row changed by hand makes `--verify` exit 1 and name the column, and a re-import repairs it. 9 tests pass. Eight points the specification left open, the undefined canonical form among them, are in the [findings](../research/findings/spike-step-5.md) | Pass |
| 6 | Route 8 and 17; hosts called; platform stopped | On test data only (one place file, one hand-written relation, one synthetic event). Route 8 answers 200 with an entry of kind `mission` (`ref_id` `titanic-1985`) and one of kind `event`; route 17's commit equals the commit the site was built from; the place page makes 17 requests, none to another host; with the platform stopped it shows its authored content and "Data unavailable". Local calls: route 8 in about 6.5 ms (762 B), route 17 in 4 to 6 ms (199 B). 13 tests pass. On the real content no curated entry would appear on a timeline, because no mission or asset carries a date; that and eight other open points are in the [findings](../research/findings/spike-step-6.md) | Pass |
| 7 | Six runs of the job table | In the public posture the server ran 0 jobs in 10 minutes, which confirms the reading; a server without that posture fired. Our trigger process (`jobs-run`), built on the platform's own scheduler class, fired every slot: `succeeded` rows and the day's 2,028 cells. A forced failure gave a `failed` attempt 1 and a `succeeded` attempt 2. A worker killed mid-run left `running` rows that read `stale` after the restart. The same day run twice changed no count. A worker stopped over a slot reported it skipped and did not run it late. The run-record line passes only on a condition: the platform's run table gets a row per attempt, written by the platform's own function, but only because our wrapper calls it; the scheduler itself records nothing for an extension's job. Six missing seams, with file and line, and what the platform would need, are in the [findings](../research/findings/spike-step-7.md) | Six runs pass. Run record: fails if the platform is to record a run by itself; passes only through our wrapper, now on hold |
| 8 | Routes answered; headers; compression | Behind a local Caddy that forwards only `/api/app/ocean/*`, with the server in its public posture and the served-from-rows setting on: our routes answer 200; the schema, an account address, the metrics, health and every `/og/` path answer 404; no `Access-Control` header leaves for a foreign origin, Caddy's own or `localhost` (asked directly, the platform grants `localhost`, so the web server has to strip it); a 255 KB answer leaves as 33 KB, compressed by Caddy, since the platform compresses nothing. The stack is in `stack/` | Pass |
| 9 | 30 days stored; routes 3, 18, 19, 20; 30-day scrub; schema differences | Thirty final days of July 2026 stored with the one-shot command (about 2.4 s a day) and rendered to picture tiles and value grids (0.12 s a day to render): RFC-011's scheme at levels 0 to 2, 42 tiles and 4.7 MB a day, of which the tiles are 0.57 MB and two uncompressed grids the rest. Through the web server in the public posture all 42 tiles answer 200 as PNG; a level above `max_zoom` and an unknown revision answer 404; route 19's value equals an independent read of the source file; an unchanged day renders to the same revision and bytes, and changed source bytes to a new revision; a day removed on purpose is listed as missing. Routes 3, 18 and 19 answer in 3 to 5 ms at the median; a 30-day scrub of one view is 270 requests and 5.0 MB in about a second, with nothing cached. That the public server cannot write to the directory is not shown: it runs on the host and the stack mounts nothing. Nine points for the documents, the dataset's rights among them, are in the [findings](../research/findings/spike-step-9.md) | Partial: stored by the one-shot command, not with the job of step 7; the read-only line is not shown; the other exit lines pass |
| 10 | After V1, not run | | |
| 11 | Point lookup; time; no database extension | Route 14 returns the name and category of a hand-drawn test area for a point inside it, with no geometry, and an empty list for a point outside; the test is plain Python on stored GeoJSON with bounds, and the database image has no spatial extension. Over HTTP the median of 20 calls is 7 to 8 ms with one area stored. A point on an edge counts as inside; an outline crossing 180° must be stored cut in two, or it answers wrongly with no error | Pass |
| 12 | Plane; rows read by the public server | The nine `ocean_` tables land in the schema of the plane `player`; server, worker and commands all open that plane, and the extension's history is checked there only. A row written by the import command was returned by a route of the server in its public posture, but only with one platform setting on: without `PODCAST_CORPUS_SERVED_FROM_ROWS=1`, every `ocean` route answers 503 in that posture, from a guard an extension cannot opt out of. Steps 6 and 7 served routes outside that posture and did not meet it. Details in the [findings](../research/findings/spike-step-11-12.md) | Pass, on that condition. The round trip recorded for it is a row the command line wrote; the findings also record step 7's stored cells returned, after a one-shot run of the same day |
| 13 | Event shell: statuses; scripts on and off | One prerendered shell (2,072 bytes), which the web server answers for every address under `/atlas/event/`, with route 5 new in the extension. A known id shows the row's values; an unknown one says "No such event."; both answer 200; with the server stopped the page says "Data unavailable"; with scripts off it shows a heading and a line saying it needs scripts. The HTML holds no preview tags | Pass |
| 14 | Share picture and preview tags of one event | The card's address answers 404, "Unknown card kind": the platform's card kinds and their builders are a fixed set, a contribution can only feed data to the platform's own cards, and its route is registered before any extension's. The event's address carries no preview tag: the platform tags only its own two-segment paths. D33, a picture per event drawn by the platform, does not work today. What a platform change would need, and what Bathys could do alone (a picture route of the extension and tags added by a route or by the web server), are in the [findings](../research/findings/spike-step-8-13-14.md) | **Fail** |

## What the spike changed

| Document | Version revised from it | What the spike changed in it |
|---|---|---|
| [TA](../adr/BA_TA.md) | v0.12 | §contracts says what was run and what is proposed: the built tables and served routes, the curated files and the import, the daily map files, the point lookup, the plane, the public posture, route 24 and scheduled jobs |
| [RFC-004](RFC-004-content-model.md) | v0.5 | The content files and the import as built |
| [RFC-001](RFC-001-scheduled-jobs-and-run-record.md) | v0.5 | Step 7; nothing is scheduled until the platform's data jobs land (D77, D80) |
| [RFC-002](RFC-002-pages-api-conventions.md) | v0.5 | The public posture, the edge, errors and caching as the built routes send them (steps 8, 9, 11 to 13) |
| [RFC-011](RFC-011-tiles.md) | v0.4 | The daily map tiles as run, their measures, and what was not met (step 9) |
| [RFC-015](RFC-015-web-application.md) | v0.7 | The app as built (steps 3, 4, 6, 13); the event's picture and tags are the extension's (D79) |
| [RFC-016](RFC-016-development-and-operations.md) | v0.5 | The layout, the pin and how a platform change went (D72, D77) |

What remains:

- **Step 7** is run again on the platform's worker when it exists (D77, D80).
- **Step 2's first line** still fails: one operator named by two missions has
  no entry (register O98, the row on operators).
- **Step 14's failure** is answered by D79: the extension makes the picture and
  the preview tags. None of that is built or run.
- **The read-only line of step 9** is not shown.

## Alternatives considered

- **No spike; find out during the build.** Set aside: V1 is one release
  in three parts, the static part first (D20), so a blocking fact on the
  data side would be found only at Part 2.
- **Extend prototype 02 only, without pages.** Set aside: it leaves the
  import, the prerender and the page's call unrun, which is most of what
  is new.
- **A spike per question.** Set aside: the seams between the parts are
  what is unproven, and separate spikes each assume them.
- **Carry a data kind (events) instead of missions and assets.** It would
  test more of the job side. Set aside: it needs detection and sources
  that are not chosen. The mock-up's missions and assets exist, and the
  path to build names them. The data side is tested by the thin slice of
  step 9 instead.
- **Missions and assets only, as v0.1 had it.** Shorter. Set aside: it
  carries the kinds with no data behind them and leaves the job, the
  tiles, their routes and the shell page unrun.
- **A throwaway build in a folder of its own under `prototypes/`, as v0.2
  proposed.** It leaves the real app free of code written to find something
  out. Set aside by D23: the spike's code is the start of the real app.

## Trade-offs

- The route step joins on a relation and an event that the spike writes
  itself; it proves the path and not the data. A relation is RFC-004's
  form; a `places[]` field on a mission is the other one TA leaves open.
- Sources other than OISST are not touched, and no event is detected.
- The spike needs rendering libraries and 30 days of files, which v0.1
  did not.
- Nothing runs on a phone or on deployment hardware.
- Code written to find something out is kept, before RFC-004 has fixed the
  file shapes, so some of it is rewritten in Part 1.
- The files of step 2 enter the app with facts that have no source yet. A
  missing source fails the build (D11), so they are sourced before Part 1's
  gate.

## Open questions

1. Answered: the pinned commit is in step 0 of the results (D72).
2. Answered: step 9 uses Pillow, approved by D78.
3. Is there a build time above which prerendering every entry is
   reconsidered (ADR-013 names build time as a reason to revisit)?

## Closing evidence

The filled results table, with the pinned commit, produced by the spike.
A failed row is evidence too: it names the document that changes.

## How this closes

An ADR records what the run established and what it changed: the seams
Bathys relies on, and any platform change to be proposed. The results
also give [RFC-001](RFC-001-scheduled-jobs-and-run-record.md),
[RFC-002](RFC-002-pages-api-conventions.md), RFC-004, RFC-011, RFC-015
and RFC-016 their first evidence.

Closed on 2026-12-25 into [ADR-015](../adr/ADR-015-bathys-builds-on-the-seams-the-spike-ran.md). The closing
evidence is the table above with the pinned commit in its row of step 0; the
failed rows of steps 2 and 14 name what changes. Steps 1 to 7 ran at the
commit before the pin moved, as that row says.

## Links

- [TA](../adr/BA_TA.md)
- [RFC-001](RFC-001-scheduled-jobs-and-run-record.md),
  [RFC-002](RFC-002-pages-api-conventions.md),
  [RFC-004](RFC-004-content-model.md), [RFC-011](RFC-011-tiles.md),
  [RFC-015](RFC-015-web-application.md)

## Changelog

- v0.8 · 2026-12-25 · After an independent read: the results of steps 7, 9 and 12 read the less favourable way,
  as ADR-015 does. Nothing was run again.
- v0.7 · 2026-12-25 · Closed into ADR-015: the results table is filled, with the pinned commit. References to superseded
  ADRs repointed.
- v0.6 · 2026-12-25 · The results table is filled for steps 0 to 14. New section "What the spike changed": the documents
  revised from it and what remains, step 7 again (D77, D80), step 2's failed line (O98), step 14 answered by D79 and
  step 9's read-only line. The two open questions answered by D72 and D78 are marked.
- v0.5 · 2026-12-25 · The spike has started: steps 0 and 1 are run and their rows filled. The extension
  now lives in `ocean/`.
- v0.4 · 2026-12-25 · The job is declared as the platform's and triggered by
  our process, with a run record written by the platform's code as an exit
  test (D54); step 14 checks the share-card seam for one event, and the event
  shell is decided (D33, closes O31).
- v0.3 · 2026-12-25 · The spike's code is the start of the real app, in
  `web/` and `ocean/`, on Orrery's stack, and is the first commit of Part 1,
  not a throwaway; the framework and the extension's needs are approved, and
  anything beyond them is not (D23).
- v0.2 · 2026-12-24 · A thin data slice added (step 9, D14), with a point
  lookup, the database plane and the event shell (steps 11 to 13); the
  source per fact is tested in step 2 (D11); the run per locale (D1) and
  platform search (D7) are after V1; the old route 3 measurement is
  replaced; O31 and O92 named; three parts (D20).
- v0.1 · 2026-12-24 · First draft, from path to build §4.2 and the checks
  the other documents need.
