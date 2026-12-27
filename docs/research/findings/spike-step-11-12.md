# Spike steps 11 and 12: a point lookup and the database plane

Steps 11 and 12 of [RFC-017](../../rfc/RFC-017-the-spike.md), run on 2026-12-25 on a development laptop under
heavy other load (load average 27 to 69), with the platform at `096aa54ef223` (`PLATFORM_REF`).

**Read this first.** A server in the public posture refuses every route of the extension with 503 unless
`PODCAST_CORPUS_SERVED_FROM_ROWS=1` is set. Every result below that says "over HTTP, public posture" was
obtained with that setting.

| Exit line of RFC-017 | Result | Observed |
|---|---|---|
| 11: inside point returns name and category, no geometry | Pass | 200, one area, no coordinates |
| 11: outside point returns an empty list | Pass | 200, `"areas":[]` |
| 11: both work with no database extension | Pass | no spatial extension installed or used |
| 12: schema, processes' plane and checked planes named | Pass | `player` for all three |
| 12: a row the command line wrote is returned by the public server | Pass, on a condition | only with the setting |

## The public posture refuses the extension

Public posture (`PODCAST_SERVE_APP_ONLY=1`), database migrated, the setting absent:

```text
/api/health 200
/api/app/ocean/release 503
/api/app/ocean/oisst/2026-07-31 503
/api/app/ocean/protected-areas/at?lat=0&lon=0 503
/api/app/ocean/places/x/timeline 503
/og/episode/x.png 503
{"detail":"This deployment serves the corpus from files, which hold no show audience, so it cannot serve a
listener. Set PODCAST_CORPUS_SERVED_FROM_ROWS=1."}
```

The guard is a platform rule for its own corpus: it covers every path under `/api/` and `/og/` in a listener
posture, except health, version, sign-in and account paths (`server/files_listener_guard.py:30-46`, `:71-82`,
added at `server/app.py:895`). Bathys has no corpus, and an extension has no way to say that a router serves
none (`RouterMount`, `extensions.py`). Steps 1 to 7 did not meet it because their route calls ran in the full
posture.

With the setting, the routes answer. Two costs were seen and one is open:

- `/api/health` logs two warnings with tracebacks, because it then reads corpus rows and
  `PODCAST_DATABASE_CORPUS_RO_URL` is not set. It still answers 200.
- The setting states that a corpus cut-over has happened, which means nothing for Bathys and changes how the
  platform's own readers work.
- Not run: a public server with the setting and the corpus URL both set.

## Step 11: one point-in-polygon lookup

Built: migration `ocean_0005_area` (`ocean_protected_area` with the columns of TA
§contracts/data-dictionary), `ocean/bathys_ocean/geometry.py` (the ring test in plain Python),
`areas.py` (route 14) and `ocean/tests/test_areas.py`.

The polygon is test data: six corners drawn by hand in the open South Pacific, with a notch, named
`TEST DATA: an invented area`, category `test-category` (`ocean/tests/synthetic.py`).

```text
GET /api/app/ocean/protected-areas/at?lat=-37&lon=-126
200  cache-control: public, max-age=3600, s-maxage=86400
{"state":"current","areas":[{"id":"test-area","name":"TEST DATA: an invented area",
  "iucn_category":"test-category","evidence_id":32}],"evidence":[{"id":32,"kind":"record", ...}]}

GET /api/app/ocean/protected-areas/at?lat=-37&lon=-100
200  {"state":"current","areas":[],"evidence":[]}
```

| Lookup of one point, one stored polygon | Inside | Outside |
|---|---|---|
| Over HTTP, first call | 11.8 ms | 13.7 ms |
| Over HTTP, median of 20 | 6.9 ms | 8.2 ms |
| In process (query and ring test), first call | 4.1 ms | 3.2 ms |
| In process, median of 20 | 2.1 ms | 2.3 ms |

The ring test alone takes 3 µs for six corners. The times say nothing about thousands of real outlines: there
is one row, no index on the bounds, and the load on the machine was high.

**Spatial extension in the database image.** `postgres:18`, the image of our compose file and of the
platform's (`compose/docker-compose.stack.yml:20`, `:41`), offers 46 extensions. PostGIS is not one of them.
`cube` and `earthdistance` are offered and not installed; neither tests a polygon. Installed: `plpgsql` and
`pg_trgm`. A spatial extension therefore means another image.

**The three cases.**

- **A point on an edge or a corner** is inside. Tested on a vertical, a horizontal and a slanted edge, a corner
  and a corner of the bounds, with a tolerance of 1e-9 degrees.
- **A hole:** a point in it is outside, a point on its edge is inside. Tested on the function, not through the
  route.
- **The 180° meridian:** an outline stored cut in two there (a `MultiPolygon`, RFC 7946 §3.1.9) answers
  rightly; tested on the function. **Not handled:** an uncut outline. It is read the other way round the world
  and answers wrongly without an error: for a square from 170 to -170, the point at longitude 175 reads as
  outside and the point at longitude 0 as inside. Whatever loads real outlines must cut them. The bounds of a
  cut outline span -180 to 180, so they do not narrow the rows.

Also not handled: an edge is straight in degrees and not a great circle, an outline around a pole, and any
geometry that is not a `Polygon` or `MultiPolygon` (the function raises an error).

## Step 12: the database plane

### Schemas after the migration

From `information_schema.tables` in the development database:

| Schema | Tables | The extension's among them |
|---|---|---|
| `player` | 24 | 10: the nine `ocean_` tables and `alembic_version_ocean` |
| `corpus` | 87 (sixteen of them partitions of `segments`) | 0 |
| `shared` | 3: `alembic_version`, `app_releases`, `schema_history` | 0 |

The nine are `ocean_curated_record`, `ocean_curated_relation`, `ocean_dataset`, `ocean_event`,
`ocean_evidence`, `ocean_import`, `ocean_observation`, `ocean_protected_area` and `ocean_run`. The platform's
own tables in `player` are its 14 account and kernel tables. Step 7's run record is in
`corpus.ingestion_runs`.

### Which plane each process opens

`PODCAST_DB_PLANE` selects it, `player` when unset (`db/settings.py:12`, `:225`). The engine maps tables with
no schema into that schema (`db/engines.py:164-170`).

| Process | Engines | How it is known |
|---|---|---|
| Public server | one app engine, at start (`server/app.py:169-187`, `:867`) | run: log and `pg_stat_activity` |
| `curated-import` | the same, on first use (`db/engines.py:380-390`) | run: on `operator`, below |
| `jobs-run` worker | the app engine, and `pipeline_rw` for the platform's run record | read, and step 7; not run here |

The server's log reads `database engines ready (plane=player)` and `pg_stat_activity` shows one connection of
its own. The read engine is the write engine unless `PODCAST_DATABASE_RO_URL` names another database
(`db/engines.py:239-240`); routes read through it (`read_with_retry`, `:462-470`). The corpus engine opens
only with its own URL, which was not set.

### Planes on which the extension's history is checked at start

Those in `DbModule.planes`: `("player",)` (`db/engines.py:181-194`, `db/migrate.py:148-158`). Confirmed in a
throwaway database, dropped afterwards: `db upgrade` for both planes put `ocean` tables in `player` only, and
the extension's version table was then set back to `ocean_0004_run`.

| Process started on | Server | `curated-import --verify` |
|---|---|---|
| `player` | refused: `module ocean on plane 'player' is at revision ocean_0004_run` | refused, the same |
| `operator` | started; `/api/app/ocean/release` answered 500 | exit 1: `operator.ocean_curated_record` does not exist |

So a wrong plane is not caught at start. The routes are mounted whatever the plane, and fail on first use.

### The round trip

`curated-import` of the repository's content wrote `ocean_import` row 10 while the public server ran; route 17
then returned that row's time:

```text
release before: {"commit":"58ba816d...","imported_at":"2026-12-25T14:24:10.327245Z", ...}
{"import_id": 10, "commit": "58ba816d...", "files": 43, "inserted": 0, "updated": 0, "unchanged": 43}
release after:  {"commit":"58ba816d...","imported_at":"2026-12-25T14:24:38.860516Z", ...}
```

The scheduler was not run. The same public server also returned the 2,028 cells of 2026-07-31 that step 7's
scheduled runs stored (`/api/app/ocean/oisst/2026-07-31`, 200).

### A second plane (read, not run)

With `planes=("player", "operator")`, `db upgrade --plane operator` would create the same tables in the
`operator` schema with a version table of its own (`db/migrate.py:148-158`, `:361-378`), and each plane's start
would check its own (`db/engines.py:192`). The two sets hold separate rows: a process reads and writes only the
schema of its `PODCAST_DB_PLANE`, so an import or a job on one plane is invisible to a server on the other. A
second plane buys nothing for one Bathys deployment. The default of `DbModule.planes` is both
(`extensions.py:171`), so naming one is a choice that must stay written.

## What the documents should settle

1. **The public posture.** Set `PODCAST_CORPUS_SERVED_FROM_ROWS=1` for Bathys, or propose a platform change so
   that an extension's routes are outside the guard. TA and RFC-002 say nothing of it. It decides step 8.
2. **The plane:** `player`, one only, and the same `PODCAST_DB_PLANE` for the server, the worker and every
   command.
3. **`state` of route 14.** Taken here: `unavailable` when no area of a cleared dataset is held at all,
   `current` otherwise, so an empty list means "no area here" only when there are areas to look in. `late`
   waits for the run record.
4. **Evidence of route 14.** TA's row lists `state` and `areas[]`; its rule for responses with values asks for
   `evidence[]`. Taken here: both.
5. **The cap of route 14** (D13): 50 areas, lowest ids first, with no `truncated` mark. TA gives neither.
6. **The rights rule** applies to areas as to events: only a dataset with `show = yes` is returned.
7. **Outlines that cross 180°** are stored cut, and the loading job does the cutting.
8. **`ocean_protected_area`:** `name`, `geometry`, the bounds and `evidence_id` are not null here; TA marks
   only `iucn_category` as nullable.

## What blocks the next steps

**Step 13** (the event page's shell, fed by route 5): nothing in the platform beyond the setting above. Route 5
does not exist yet, and TA has it read five tables besides `ocean_event` that do not exist either, so the step
needs a decision on the smallest shape. The local web server of step 6 was a scratch script and is not in the
repository.

**Step 14** (the share picture, through `Extension.share_cards`): by reading, not run, it fails.

- The seam supplies data to the platform's own cards only: trends, a person's picture and an organization's
  logo (`extensions.py:142-148`, `:215`).
- The kinds are a closed set with no `event` (`server/og/build.py:33`), the card route answers 404 for any
  other (`server/routes/app_og.py:36-37`), and the builders are a fixed table (`server/og/build.py:82-90`).
- The preview tags are injected only for the platform's own page paths (`server/spa.py:42-49`, `:147-153`), so
  `/atlas/event/{id}` gets none, and none at all without the setting (`server/spa.py:128`).

The choices are a platform change (an extension declares a card kind and its page path) or a card route and
tags of the extension's and the web server's own, which is not the seam the step asks about.

## Test data and what is left

The polygon is kept only in the tests: it was removed from the development database. That database is migrated
to `ocean_0005_area`, has two more rows in `ocean_import` (9 and 10), and otherwise holds what it did: 43
records, 79 relations, step 7's cells and run rows, and no area, event or dataset row. The throwaway databases
were dropped and the servers stopped.

```text
$ python -m pytest ocean/tests -q      38 passed
$ python -m podcast_scraper.cli curated-import --content content --verify
verify: 43 files, 79 relations, 0 differences
```

Seen on the way, not changed: `ocean/tests/test_oisst.py` writes to the development database, not to one of its
own, and deletes only its own day (1999-03-04).
