# RFC-017 — The spike: one kind end to end, with measured results

> **Status** · Draft v0.1  
> **TA anchor** · TA §components/ocean-extension · TA §components/web-app · TA §components/search-index · TA §contracts/curated-import · TA §contracts/route-table  
> **Related** · [RFC-001](RFC-001-scheduled-jobs-and-run-record.md), [RFC-002](RFC-002-pages-api-conventions.md), RFC-004 (content model), RFC-012 (search), RFC-015 (the web application), ADR-005, ADR-011  
> **Closes into** · ADR (pending)  
> **Closing slice** · The spike itself  
> **Why this is an RFC** · The definition set rests on readings of the platform's code, and which of them to test, how far to carry one kind and what counts as passing are choices with real alternatives.

## The question

Prototype 02 ran one extension table, one fetch and one read route on the
platform. Everything else that the other documents say about the platform
and the build is read and not run. A sister project that wrote its
definition on readings found blocking facts in the code afterwards.

The question is what the smallest run is that turns the readings that
matter into facts: one that goes from a curated file to a page that calls
a route, and that also answers what RFC-001, RFC-002, RFC-004 and RFC-012
cannot answer on paper.

## Use cases

- The writer of an ADR needs a result, not a file and line.
- The owner wants to know whether a platform change stands between the
  build and V1.
- The build needs to know how long a full prerender takes before it
  commits to every entry in fourteen languages.

## Goals

1. One kind carried end to end: file, page, row, route, page.
2. Each claim the other documents rest on is run, and passes or fails.
3. Every result is a count, a time, a size, a status code or a file.
4. Nothing shared is touched and no production code is written.

## Constraints

- Local only: a throwaway Postgres in a compose project of its own, and
  processes the spike starts and stops itself.
- No change to the platform. A missing seam is a result, written down,
  and not patched.
- No new dependency without approval. What SvelteKit and the extension
  need is named and approved before step 1.
- No provider data is committed (TA
  §constraints/no-provider-data-in-repo).
- The code lives in a folder of its own under `prototypes/` and is
  thrown away.

## Proposed approach

The steps run in order; a failed step is recorded and the steps that do
not depend on it still run. The platform commit is pinned first and
written into the results. TA's readings are at `d518d9317`, which is on a
batch branch and not the trunk, so the spike states which commit it
pins and re-reads the lines that moved.

### Step 1: the platform with the extension installed

Stand the platform up from a clean checkout with a start of the `ocean`
package installed through its entry point, taken from prototype 02.

- **Measure:** commands needed, time from clean checkout to a healthy
  server, manual fixes.
- **Exit:** the migration command exits 0; the health route answers 200;
  the extension is in the loaded list.

### Step 2: the files

The 11 missions and 32 assets of the mock-up become data files, each kind
checked by a schema with the fields of TA §contracts/curated-files.

- **Measure:** files converted; schema errors; links by id resolved (the
  mock-up's missions name assets 25 times, and its assets name missions
  by title); organization ids that do not resolve; fields that need a
  hand-written value (dates, positions).
- **Exit:** 43 records validate with 0 unresolved ids; a deliberately
  broken record makes the check exit non-zero.

The rule that every fact has a source (ADR-011) is not tested: the
curated shapes have no source per fact.

### Step 3: two prerendered pages

One mission page and one asset page at their addresses, built by
SvelteKit with the static adapter, with the platform stopped.

- **Measure:** build time; size of each page; whether the entry's text is
  in the HTML.
- **Exit:** the build succeeds with no platform running; each page's HTML
  contains the entry's one-line summary and reads with scripts off.

### Step 4: build time at scale

Prerender the 43 entries, then the same 43 once per locale (602 pages,
with copied text), then 2,000 synthetic entries.

- **Measure:** wall time, peak memory and output size for each run, on a
  named machine type.
- **Exit:** the three runs finish, and their numbers are in the results
  table. No pass mark is set: no budget for build time is decided.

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

The `oisst.daily` job of prototype 02, with a minimal `ocean_run`.

| Run | Exit |
|---|---|
| The server in the public posture, with a schedule every 2 minutes, watched for 10 minutes | 0 runs, which confirms the reading |
| A worker process that builds the platform's scheduler, same schedule | A `succeeded` row per fire and the day's cells stored |
| A forced failure on the first attempt | A `failed` row and a `succeeded` row with attempt 2 |
| The worker killed during a run, then started | The open row reads `stale` |
| The same day run twice by the one-shot command | Cell, evidence and raw file counts unchanged |
| The worker stopped over a slot, then started | What fires and what is reported as skipped, recorded |

The test of the public posture uses no real deployment.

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

### Step 9: size and schema (for RFC-002)

- **Measure:** bytes, compressed bytes and latency (50th and 95th
  percentile of 50 calls) of route 3 for a full day; the schema generated
  from the code.
- **Exit:** the numbers are recorded; the schema's paths, parameters and
  field names for the routes served match TA §contracts, or every
  difference is listed.

### Step 10: what the platform's search can index (for RFC-012)

With the extension's rows present, build the platform's search index and
search for the names of the 43 entries, first on a full local server,
then in the public posture.

- **Measure:** hits per name; the status of the search route in each
  posture; which extension seam, if any, put a row into the index.
- **Exit:** a count of names found out of 43 and the two status codes.

Two readings say that an extension's own tables do not enter the index
and that search is not mounted on the public plane. The public app mounts
none of the operator routes, search among them
(`src/podcast_scraper/server/app.py:268-300`). One hook gives the index
builder rows of text from an extension, under the storyline type
(`src/podcast_scraper/search/groupings.py:109`,
`search/two_tier_indexer.py:484`); whether the build that runs uses it,
and whether using it for Bathys is sound, are what this step records.

### Results

| Step | What | Result | Pass |
|---|---|---|---|
| 0 | Platform commit pinned | | |
| 1 | Time to healthy; manual fixes | | |
| 2 | Records valid; unresolved ids; hand-filled fields | | |
| 3 | Build time; text in HTML | | |
| 4 | 43, 602 and 2,000 pages: time, memory, size | | |
| 5 | Rows; second run; delete; tamper | | |
| 6 | Route 8 and 17; hosts called; platform stopped | | |
| 7 | Six runs of the job table | | |
| 8 | Routes answered; headers; compression | | |
| 9 | Route 3 size and latency; schema differences | | |
| 10 | Names found of 43; search status codes | | |

## Alternatives considered

- **No spike; find out during the build.** Set aside: the build is one
  pass (ADR-011), so a blocking fact found late has no earlier slice to
  have caught it.
- **Extend prototype 02 only, without pages.** Set aside: it leaves the
  import, the prerender and the page's call unrun, which is most of what
  is new.
- **A spike per question.** Set aside: the seams between the parts are
  what is unproven, and separate spikes each assume them.
- **Carry a data kind (events) instead of missions and assets.** It would
  test more of the job side. Set aside: it needs detection and sources
  that are not chosen. The mock-up's missions and assets exist, and the
  path to build names them.
- **Build the spike as the first part of the real application.** Set
  aside: code written to find something out is not written to be kept,
  and the file shapes are not fixed until RFC-004.

## Trade-offs

- The route step joins on a relation and an event that the spike writes
  itself; it proves the path and not the data.
- Sources other than OISST are not touched.
- Nothing runs on a phone or on deployment hardware.

## Open questions

1. Which platform commit does the spike pin, given that the readings are
   on a batch branch?
2. Who approves the dependencies it needs, and on which list do they go?
3. Is there a build time above which prerendering every language is
   reconsidered (ADR-003 names build time as a reason to revisit)?

## Closing evidence

The filled results table, with the pinned commit, produced by the spike.
A failed row is evidence too: it names the document that changes.

## How this closes

An ADR records what the run established and what it changed: the seams
Bathys relies on, and any platform change to be proposed. The results
also close or revise [RFC-001](RFC-001-scheduled-jobs-and-run-record.md)
and give [RFC-002](RFC-002-pages-api-conventions.md), RFC-004 and RFC-012
their first evidence.

## Links

- [TA](../adr/BA_TA.md)
- [RFC-001](RFC-001-scheduled-jobs-and-run-record.md),
  [RFC-002](RFC-002-pages-api-conventions.md)

## Changelog

- v0.1 · 2026-12-24 · First draft, from path to build §4.2 and the checks
  the other documents need.
