# Spike step 6: the route and the page that calls it

Step 6 of [RFC-017](../../rfc/RFC-017-the-spike.md), run on 2026-12-25 on a development laptop with the
platform at `e7f64d117a61` (`PLATFORM_REF`). All four exit lines pass.

| Exit line of RFC-017 | Result | Observed |
|---|---|---|
| Route 8: 200, a `mission` entry (file's id) and an `event` entry | Pass | `titanic-1985` and the test event |
| Route 17's commit equals the commit the site was built from | Pass | both `da6b513130be709135eca9a145f0cf831263a968` |
| The page makes 0 requests to another host | Pass | 17 requests, 0 to another host |
| With the platform stopped: authored content and "data unavailable" | Pass | 502 on route 8; both shown |

The exit lines pass on test data: one hand-written relation and one synthetic event. They show the path, not the
data.

## What was built

- Migration `ocean_0003_events`: `ocean_event`, `ocean_dataset`, the added columns of `ocean_evidence`, and
  four of its columns made nullable.
- `ocean/bathys_ocean/timeline.py`: routes 8 and 17, with response models. `curated.py` now stores the records
  per kind in `ocean_import.counts`.
- `ocean/tests/test_timeline.py`, `ocean/tests/synthetic.py` (test data, also a command) and
  `ocean/tests/conftest.py` (the database fixture, moved from the import's tests).
- `content/_schema/place.schema.json`. `scripts/content_check.py` needed no change.
- `web/`: `src/lib/api.ts` (the one module that calls a route), `src/lib/Timeline.svelte`, the place branch of
  the entry page, the content's commit in the loader and `src/routes/release.json/+server.ts`, which writes
  `build/release.json`.

## The test data and where the commit comes from

A script in the scratch folder copies `content/` to `SCRATCH/site/content`, adds `place/test-place.json`, a
`visited` relation from `titanic-1985` with `on: 1985-09-01`, a relation `in_region` from the place to
`test-region` (with that relation in the copy's vocabulary and the region id in its `external-ids.json`), and
makes `SCRATCH/site` a throwaway git repository with one commit. A repository was chosen over passing a commit
by hand: the build and the import then each read `git rev-parse HEAD` of the folder they read, so the
comparison tests something. Nothing was committed in this repository.

The page is served by a small Node server in the scratch folder, not by a proxy in `vite.config.ts`: it serves
the built files on port 18771 and forwards `/api/` to the platform on 18770, answering 502 when it cannot.
`vite.config.ts` is unchanged, so `npm run dev` has no way to the platform.

## Commands and outputs

`SCRATCH` replaces the scratch folder and `REPO` the repository root. The environment is that of
`ocean/README.md`.

### Migration

Before it, opening the database with the new code was refused: `module ocean on plane 'player' is at revision
ocean_0002_curated, behind head ocean_0003_events`.

```text
$ python -m podcast_scraper.cli db upgrade --plane player
module ocean on plane player: ocean_0003_events (head ocean_0003_events)
applied: ocean_0003_events
EXIT=0
```

### The copy, its check, the build and the import

```text
$ python SCRATCH/make_content.py
da6b513130be709135eca9a145f0cf831263a968
$ python scripts/content_check.py --no-source-check --content SCRATCH/site/content
content/mission/go-ship.json: relation 'run_by' -> organization/intl: no such record
content/mission/ocean-drilling.json: relation 'run_by' -> organization/intl: no such record
44 files, 165 facts, 93 links by id; faults: 2 (...)
$ BATHYS_CONTENT_DIR=SCRATCH/site/content npm run build
EXIT=0
$ cat build/release.json
{"commit":"da6b513130be709135eca9a145f0cf831263a968"}
$ python -m podcast_scraper.cli curated-import --content SCRATCH/site/content
{"import_id": 7, "commit": "da6b5131...", "files": 44, "inserted": 1, "updated": 1, "unchanged": 42,
 "relations": 81, "records_by_kind": {"asset": 32, "mission": 11, "place": 1}, "seconds": 0.229}
$ python -m podcast_scraper.cli curated-import --content SCRATCH/site/content --verify
verify: 44 files, 81 relations, 0 differences
$ python ocean/tests/synthetic.py insert
synthetic test data: insert done
```

The two `intl` faults are those of step 2 (O98).

### Status, time and size over HTTP

```text
$ curl -w "%{http_code} %{time_total}s %{size_download}B" .../places/test-place/timeline   (and .../release)
route8  200 0.044433s 762B
route17 200 0.005696s 199B
route8  200 0.006477s 762B
route17 200 0.003725s 199B
route8  200 0.006793s 762B
route17 200 0.003696s 199B
```

The first call of route 8 is the first after the server started. Six calls on a local machine are not a latency
measurement. The built page `atlas/place/test-place.html` is 3,053 bytes.

```text
GET .../timeline with If-None-Match set to its ETag   304 0B
GET .../places/nowhere/timeline                       404 {"detail":"no place nowhere"}
GET .../timeline?baseline=1971-2000                   422
```

### The response of route 8

```text
cache-control: public, max-age=300, s-maxage=900
etag: "e4febc2b49a37728ba232f3b6c6a61c8"
vary: Origin

{"baseline":"1982-2011","state":"current","entries":[
  {"day":"1985-09-01","kind":"mission","ref_id":"titanic-1985","evidence_id":null},
  {"day":"2000-07-01","kind":"event","ref_id":"test-synthetic-heatwave","evidence_id":7}],
 "evidence":[{"id":7,"kind":"record","dataset_id":"spike-test-synthetic","dataset_version":"test",
   "credit_text":"TEST DATA: a synthetic event, not an observation","licence":"none: test data",
   "variables":[],"product_state":null,"retrieved_at":"2000-01-01T00:00:00Z", ...}]}
```

### The response of route 17

```text
cache-control: no-store

{"commit":"da6b513130be709135eca9a145f0cf831263a968","imported_at":"2026-12-25T11:48:18.683095Z",
 "counts":[{"kind":"asset","records":32},{"kind":"mission","records":11},{"kind":"place","records":1}]}
```

### The browser

A script with the repository's Playwright and its Chromium loads `/atlas/place/test-place` in a new context,
records every request and reads the page.

```text
requests:
  200 127.0.0.1:18771 /atlas/place/test-place
  200 127.0.0.1:18771 /_app/immutable/entry/start.DDBsP5N-.js
  200 127.0.0.1:18771 /_app/immutable/chunks/BRevdE9o.js
  200 127.0.0.1:18771 /_app/immutable/chunks/AQZuByiw.js
  200 127.0.0.1:18771 /_app/immutable/chunks/DO-IlXOJ.js
  200 127.0.0.1:18771 /_app/immutable/chunks/DJn4uR4E.js
  200 127.0.0.1:18771 /_app/immutable/entry/app.xI_aFgIs.js
  200 127.0.0.1:18771 /_app/immutable/chunks/scA3jIRd.js
  200 127.0.0.1:18771 /_app/immutable/chunks/Cs5jyM2Q.js
  200 127.0.0.1:18771 /_app/immutable/chunks/B9DPT1yF.js
  200 127.0.0.1:18771 /_app/immutable/chunks/CqpwqJj3.js
  200 127.0.0.1:18771 /_app/immutable/nodes/0.DDaDxqZw.js
  200 127.0.0.1:18771 /_app/immutable/nodes/2.rG7qXXlR.js
  200 127.0.0.1:18771 /_app/immutable/assets/0.CTtKDl40.css
  200 127.0.0.1:18771 /_app/immutable/assets/2.JoMY5zx4.css
  200 127.0.0.1:18771 /_app/immutable/nodes/1.C3ewPXRw.js
  200 127.0.0.1:18771 /api/app/ocean/places/test-place/timeline?baseline=1982-2011
requests: 17, to another host: 0
h1: Test seamount (spike test data)
authored summary and facts: A place that does not exist, made up to test a route. | Depth 1,000 m
timeline section:
Timeline
1985-09-01 mission: Finding the Titanic
2000-07-01 event: test-synthetic-heatwave TEST DATA: a synthetic event, not an observation (none: test data)
Data: current
mission link: /atlas/mission/titanic-1985
page says "data unavailable": false
errors: []
```

With the platform stopped (its process killed; nothing listening on 18770), the same script lists the same 17
addresses, the last with status 502:

```text
  502 127.0.0.1:18771 /api/app/ocean/places/test-place/timeline?baseline=1982-2011
requests: 17, to another host: 0
h1: Test seamount (spike test data)
authored summary and facts: A place that does not exist, made up to test a route. | Depth 1,000 m
timeline section:
Timeline
Data unavailable
Try again
page says "data unavailable": true
errors: ["Failed to load resource: the server responded with a status of 502 (Bad Gateway)"]
```

### After the runs

```text
$ python ocean/tests/synthetic.py remove
$ python -m podcast_scraper.cli curated-import --content REPO/content
{"import_id": 8, "commit": "17115376...", "files": 43, "updated": 1, "deleted": 1, "relations_deleted": 2}
$ python -m podcast_scraper.cli curated-import --content REPO/content --verify
verify: 43 files, 79 relations, 0 differences
$ python -m pytest ocean/tests -q -p no:cacheprovider --basetemp=SCRATCH/pytest
13 passed, 1 warning
$ npm run build        (real content)
EXIT=0
```

The database holds the 43 records and 79 relations, no event, dataset or evidence row, is migrated to
`ocean_0003_events`, and has two more rows in `ocean_import`. Both servers were stopped by their process ids.

## What the documents did not settle, and what was decided

1. **The kinds of route 8.** TA gives `kind` as `event` or `mission`. Every curated record that relates to the
   place is listed with its own kind (`asset` through `dived_at`, for one).
2. **The day of a curated entry.** TA requires `day`. It is the relation's `on`, else the record's
   `date_start`; with neither, the entry is not listed. No mission or asset file has a date, so **on the real
   content no curated entry would appear** until files or relations carry dates.
3. **Which events belong to a place.** An event whose `region_id` is a region the place relates to (the data
   dictionary's `to_kind` `region`). The vocabulary has no relation from a place to a region and there is no
   regions file. `other_region_ids` is not read. A test of the point against the event's extent was not used:
   heatwaves and bleaching carry a point only.
4. **Retracted events** are left out. `merged_into` is not read.
5. **Baseline.** Events of the chosen baseline and those with an empty one.
6. **`state` is always `current`.** `late` needs `ocean_run` and the rule of RFC-001. This is a placeholder and
   says nothing about the data.
7. **Credit and licence.** `Evidence` requires them and they live in `ocean_dataset`, so that table was
   created. Evidence names a `dataset_id` but no provider, and the table's key is both; the join is on
   `dataset_id` alone and would double a line if two providers used one id.
8. **Rights.** Only `show` = `yes` is returned. No dataset row, `to_verify`, `no` and `conditional` are left out.
   The OISST route of the prototype does not check `show`, and no `ocean_dataset` row exists for it.
9. **The cap** on route 8 is 200 entries, newest kept, with no `truncated` field in the shape.
10. **`commit` can be null** (an import from outside git), where TA says `string`. With no succeeded import
    route 17 answers 404.
11. **Errors.** 503 when the database is not reachable (tested by forcing the error, not by stopping the
    database). The 404s and 503 say `no-store`; the 422 has no cache header, against RFC-002 §6.
12. **A commit is not the content.** The build and the import both report `HEAD`, also when the content folder
    has uncommitted changes. The real build and import of this run happened with `place.schema.json`
    uncommitted. A deploy check needs a clean tree or a hash of the content.
13. **The place schema** extends the shared entry, which requires `status`, `years` and `type`. The mock-up's
    places have none of `status` and `years`, so real place files need the shared schema split. `where` and
    `photo`, required by TA, are not in the smallest schema.
14. **The place page is the entry page.** A route of its own would not build from the real content: a
    prerendered route with no entries fails the build.
15. **What the page can say about an event.** Route 8 gives an id and a day. The page shows the id, with no
    link (no event page exists before step 13). The entry needs the event's kind, or the page calls route 5.
16. **The call.** Time limit 8 s; "Try again" is the only retry. The page always sends `baseline=1982-2011`;
    reading the reader's choice from the address is not built.
17. **Scripts off.** The page shows the "Timeline" heading over an empty space, not "data unavailable".
18. **The downgrade** of migration 0003 deletes record evidence, as the columns it restores cannot hold it.

## What steps 7 and 8 meet

- Step 7 is not blocked: `ocean_run` is its own migration, and the OISST writer needs no change for the new
  `ocean_evidence` columns (its tests pass).
- Step 8 is not blocked by these routes. Both answers carry `vary: Origin`: the platform's cross-origin
  middleware is installed, and no request with a foreign `Origin` was made. Routes 8 and 17 are far under the
  10 KB of the compression exit line, so step 8 needs another route or more rows for it.
- A local web server in a container may be a problem on the machine used: the shell's guard refused a
  `docker exec` for naming no development engine, and `docker --context dev` reports no such context. The
  database was read over its port instead.

## Not verified

- The downgrade of migration 0003 was never run. No migration ran on an empty database outside the tests.
- A real browser cache: the answer of route 8 may be reused for 5 minutes, so a reader who loaded the page
  before the platform stopped would be expected to see it still. Only new browser contexts were used.
- A platform that hangs (the 8 s limit), the "Try again" button, the "Nothing is recorded" state and client-side
  navigation between two places.
- Route 8 with more than one place, with many rows, or under load. No index was added for its lookups.
- Accessibility of the timeline, other browsers, phone widths.
- `svelte-check` is not installed, so no type check of the web code ran. `make docs-check` was not run.
- Another session committed in this repository during the run (`1711537`) and has uncommitted changes under
  `docs/research/`, `web/mockup/` and `mkdocs.yml`; none of them was touched.
