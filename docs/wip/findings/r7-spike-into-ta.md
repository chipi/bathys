# Revision 7: the spike's findings folded into TA, RFC-004 and the register

**Date:** 2026-12-25. Sources: the eight spike notes, the results table of
[RFC-017](../../rfc/RFC-017-the-spike.md) and the code the spike left. Versions:
[TA](../../adr/BA_TA.md) v0.12, [RFC-004](../../rfc/RFC-004-content-model.md)
v0.5, and D79, D80, O99 to O101 in the
[register](../2026-12-24-owner-decisions.md). No code was run or changed.
"Left out" means not written into any of the three.

## Step 2: the files

| Finding | Where it went |
|---|---|
| `intl` has no organization entry, so the first exit line fails | Register O98 (already open); TA open-points; RFC-004 closing evidence |
| `pic` is a picture id, not an asset id | TA curated-files; RFC-004 §4 |
| Organization and picture ids come from `_schema/external-ids.json` | TA curated-files; RFC-004 §3 |
| No label is shared, so each entry has a `card` list and no descriptor exists | TA curated-files; RFC-004 §2 |
| `links` become `sources`, ids `s1` on | TA curated-files; RFC-004 §3 |
| What counts as a fact: `specs` and unmatched mission titles; `years`, `status`, `depth`, prose carry no source of their own | TA curated-files (unmatched titles), constraints (164 of 164); the rest of the point left out: it restates the file shape |
| Titles match ignoring punctuation and case | Left out: a rule of the one-off converter |
| `org` and `orgs` both become `run_by`; `runBy` is the first one's note | TA curated-files |
| `kind` in a file is the sub-kind | TA curated-files, data-dictionary |
| `checked` optional and absent | TA curated-files; RFC-004 §3 |
| A `sample` mark fails the source check | RFC-004 §3 |
| `links` kinds are a free string | TA curated-files |
| Story art and beats are objects | TA curated-files |
| `track` is kept and no check reads it | TA curated-files (the field); the unread note left out |
| `pointer` sources count as sources, some Wikipedia | Left out: D11 already allows it |
| A renamed fact key is caught only where referred to | RFC-004 §3 |
| The relation phrases and sub-kind values were written by hand | Left out: visible in the files |
| 164 facts, 3 entries and 43 `checked` still to be written | TA constraints/every-fact-has-a-source; `checked` in curated-files |
| No date fields | TA curated-files "Dates"; RFC-004 §3; O100 |
| Secrets scan: 7 false positives on fact keys | RFC-004 trade-offs |
| No source fetched or read against a fact | RFC-004 §3 |
| The converter rewrites the two folders and loses hand edits | Left out: a property of a one-off script. Worth a task before anyone edits those files and runs it again |

## Steps 3 and 4: prerender and build time

| Finding | Where it went |
|---|---|
| The build succeeds with no platform and no network | TA constraints/hermetic-build |
| Versions | TA stack |
| 7 audit findings; fixes are new majors | TA open-points; O101 |
| Build times and sizes | Left out: RFC-017's results table holds them |
| The loader checks little; no schema library approved | TA components/web-app, open-points; RFC-004 §3 |
| An organization's relation reads as the bare id | TA components/web-app |
| Only own relations are shown | TA components/web-app; RFC-004 §4 |
| No catalogue link; `/atlas/{kind}` does not exist | TA components/web-app, by the list of what is built |
| The summary is `curio` | Left out: page detail |
| Client script on; data written twice | Left out: RFC-015's to decide |
| Adapter settings; `BATHYS_CONTENT_DIR`; no Node pin; own styles | Node pin in TA stack; the rest left out (code detail) |
| `tsc` 3 errors, `svelte-check` absent | TA open-points |
| Two builds not compared | TA constraints/hermetic-build |

## Step 5: the import

| Finding | Where it went |
|---|---|
| The canonical form | TA curated-import |
| The hash covers the whole file | TA curated-import |
| Verify compares every column and the relations | TA curated-import; RFC-004 §5 |
| Relations to something with no record are stored and counted | TA curated-import |
| Relations to a deleted record stay | TA curated-import; RFC-004 §5 |
| Dates null | TA curated-files, data-dictionary |
| `depth_m` holds two meanings; `depthNote` not stored | TA data-dictionary |
| Bounds: not from a point, wrong across 180°, two geometry types refused | TA point-lookup covers the cut at 180°; the importer's bounds left out: no file has a geometry. To revisit with the first place file |
| Folders are kinds; no descriptor | TA curated-import; RFC-004 §2 |
| Vocabulary read; a folder without it refused | TA curated-import |
| The same relation twice fails; `on` not in the key | TA curated-files, curated-import; RFC-004 §4 |
| Reconcile is a difference; `import_id` is the last writer | TA curated-import, data-dictionary |
| A failed run leaves a row | TA curated-import, route 17 |
| `commit` is `HEAD`, nullable | TA curated-import, route 17 |
| `--verify` writes nothing and compares with disk | TA curated-import |
| Two imports at once not tried | TA curated-import |
| Columns and nullability | TA data-dictionary |

## Step 6: route 8, route 17 and the page

| Finding | Where it went |
|---|---|
| `kind` of an entry is any record kind | TA routes 8 |
| No date, no entry: none on real content | TA route 8, curated-files; O100 |
| Events by region; no place-to-region relation, no regions file | TA route 8, open-points; RFC-004 §4 |
| Retracted left out; `merged_into` unread; baseline | TA route 8 |
| `state` always `current` | TA routes 3, 5, 8 |
| Join on `dataset_id` alone | TA evidence-record, open-points |
| Only `show` = `yes` returned | TA route-table |
| Cap 200, no `truncated` | TA route 8 |
| `commit` can be null; 404 with no succeeded import | TA route 17 |
| Errors and cache headers; 422 has none | TA route-table |
| A commit is not the content | TA curated-import |
| The place schema needs a split; `where`, `photo` missing | TA curated-files; RFC-004 §3 |
| The place page is the entry page | TA components/web-app |
| Route 8 gives an id and a day only, so the page cannot name an event | TA: no change. The page shows the id; whether route 8 adds the event's kind is RFC-002's |
| 8 s limit, "Try again", baseline not read from the address, scripts off | TA components/web-app |
| The downgrade of 0003 deletes record evidence | TA data-dictionary |
| `npm run dev` has no way to the platform | Left out: RFC-016 §4 proposes the proxy |

## Step 7: the scheduled job

| Finding | Where it went |
|---|---|
| The six runs | TA scheduled-jobs; RFC-017 holds the table |
| The run record exists only because our wrapper writes it | TA scheduled-jobs |
| Seams 1 to 6, and the platform's later answer | TA scheduled-jobs, by D77, which answers them; left out as superseded otherwise |
| Key format, no summary, pipeline URL, retries, stale marking | TA scheduled-jobs |
| The narrower role and the not-configured warning left out by the platform | TA scheduled-jobs |
| A schedule file naming an unknown kind is rejected whole | TA scheduled-jobs says the worker has its own file; the parse behaviour left out |
| `job`, `scheduled_for`, `newest_value_day`, `error` rules | TA data-dictionary (`newest_value_day`); the rest left out: the wrapper is deleted |
| A day not published is `succeeded` with 0 | Left out: RFC-001 §3 already says it |
| `OCEAN_JOB_DAY`, `OCEAN_TEST_FAIL_FIRST_ATTEMPT` are in shipped code | Left out: `ocean/README.md` has them. They go with the wrapper, or should |
| Not run: two workers, database outage, roles, heartbeat, missing days, upsert not replace, download on every fire | TA data-dictionary (upsert); the rest left out: the trigger is on hold |

## Steps 8, 13 and 14

| Finding | Where it went |
|---|---|
| Only `ocean` routes through the edge; other paths 404 | TA public-posture |
| Cross-origin headers for local origins; `Vary` leaves | TA public-posture |
| No compression by the platform | TA public-posture |
| `HEAD` passes and gets 405 | TA public-posture |
| The prototype route sends no cache headers | TA route-table (the prototype route) |
| Route 5: `lon`, `lat`, `day_count` nullable; lists missing | TA route 5 |
| `baseline` on an id that carries one | TA served routes, 5 |
| A retracted event is answered | TA served routes, 5 |
| The shell shows stored names | Left out: wording waits for a UXS |
| The one shell, `atlas/event.html` | TA components/web-app, public-posture |
| The seam cannot draw the card or add the tags | TA event-share-picture; D79 |
| What a platform change would add | TA event-share-picture names it as a later convenience; the four items stay in the note |
| The choices without the platform | TA event-share-picture, route 24 |
| The platform's card carries its own wordmark | Left out: moot under D79 |
| Not covered: rate limit, TLS, shared cache, real preview bot | TA public-posture (the first three) |

## Step 9

| Finding | Where it went |
|---|---|
| The scheme, tile, ramp, grids, layout, revision | TA daily-map-files |
| The ramp clips | TA daily-map-files, open-points |
| `tile_url_template` not in TA | TA route 3: taken into the contract |
| Rights: a row at `to_verify`, `dataset-show`; the prototype route checks nothing | TA data-dictionary, route-table; O99 |
| Two DOIs | TA open-points |
| `err` not in rows or `variables` | TA evidence-record, data-dictionary, open-points |
| Grids uncompressed against RFC-011 §4 | TA daily-map-files |
| Route 18 reads the database | TA served routes, 18 |
| Old revisions stay | TA daily-map-files |
| Library versions in the revision | TA daily-map-files |
| A removed day at either end | TA served routes, 20 |
| 422 without `no-store` | TA route-table |
| The read-only line is partial | TA daily-map-files, open-points |
| Level 0 and 1 sample rather than average | TA daily-map-files ("takes the cell its centre falls in") |
| WebP 16 % smaller; times; sizes | Left out: RFC-011's to take; sizes of a day are in TA |
| Sea under ice has the colour of 0 °C | TA daily-map-files, as the ramp's clipping |

## Steps 11 and 12

| Finding | Where it went |
|---|---|
| Every route answers 503 without the served-from-rows setting | TA public-posture, read-api |
| The setting's costs | TA public-posture |
| Edge, hole, 180° rules | TA point-lookup |
| No spatial extension in the image | TA point-lookup |
| `state` of route 14 and its `evidence[]` | TA served routes, 14 |
| Cap 50, no `truncated` | TA served routes, 14; point-lookup |
| Rights rule applies to areas | TA route-table |
| Columns not null | TA data-dictionary |
| Plane `player`; wrong plane not caught at start | TA data-dictionary |
| `test_oisst.py` writes to the development database | Left out: a test fault for a task, not a contract |

## For the writers who follow: what now contradicts TA

| File | Section | What it says | What TA says |
|---|---|---|---|
| RFC-001 | header, The question, §1, §2 | Our process triggers the jobs on their cron until the platform schedules them | Nothing is scheduled until the platform's data jobs land; jobs run by hand (D80) |
| RFC-001 | §1, §3 | Kinds in `Extension.job_kinds`; record through a wrapper; data jobs "not built and has no date" (Alternatives) | `data_jobs`, job rows with `job_kind`, being built (D77) |
| RFC-001 | §1, open question 1 | Whether an extension's job can write the run record is not verified | Run: only through our wrapper calling `record_run` |
| RFC-001 | §2 | The job fills missing or not-final periods | Not built; the job takes one day |
| RFC-001 | §4 | A period's rows are replaced, not upserted | The code upserts |
| RFC-002 | §10, Changelog v0.3, header of the edge list | Share pictures are drawn by the platform under `/og/`, which the edge forwards | `/og/` is 404; the picture is route 24 (D79) |
| RFC-002 | §10 | `GET` only | The local edge also passes `HEAD` |
| RFC-002 | (nowhere) | Says nothing of the served-from-rows setting | Without it every route is 503 |
| RFC-002 | §6 | Errors are `no-store` | A 422 carries no cache header |
| RFC-002 | §6 | `stale-while-revalidate` covers the daily classes | The served routes send none |
| RFC-002 | §9 | A committed schema and a contract test | Neither exists |
| RFC-002 | §4 | Every list capped with `truncated` | Routes 8 and 14 cap with no mark |
| RFC-011 | §3 | The daily job renders, and renders again on the final file | A command run by hand renders; no job (D80) |
| RFC-011 | §3 | Route 18 answers with what the job wrote | It also reads the database |
| RFC-011 | §4 | Grids need compression in blocks | Uncompressed as run |
| RFC-011 | §3 | The public server mounts the directory read-only | Not shown |
| RFC-015 | §1 table, §3, Trade-offs | The platform draws a share picture per event and seeds the tags | The seam cannot; Bathys's extension does (D79) |
| RFC-015 | §1 | A file that fails its schema fails the build | The web build validates no schema |
| RFC-015 | §3 "three things of the platform and the server" | The picture is the platform's, its address forwarded like the `ocean` routes | Route 24 under the `ocean` prefix |
| RFC-016 | §1, §5 | A lock file in `stack/` holds the pin | `PLATFORM_REF` at the repository root |
| RFC-016 | §4 item 5 | A small process of ours triggers jobs, beside the server and in the compose stack | Nothing is scheduled (D80); the stack holds no server or worker |
| RFC-016 | §4 item 4 | The web app's dev server forwards `/api` | `vite.config.ts` has no proxy |
| RFC-016 | Constraints | Says nothing of Pillow, Caddy | Both approved (D78) and in use |
| RFC-017 | Step 14, "Proposed approach" | The extension contributes a share card through the platform's seam | Superseded by D79; the step and its Fail stand as the record |
| RFC-017 | header of results, Open questions 1 and 2 | Which commit to pin, which libraries to install, are open | Answered (D72, D78) |
| RFC-017 | Step 7 | The job is triggered by our process | To be run again against the platform's worker (D77, D80) |

Also outside those six, not read for this revision: UXS, PRD and RFC-014 text
that says a daily job renders or that the platform draws the share picture.

## Still disagrees

- **Route 5 and TA's rule for `place_id`.** `ocean/bathys_ocean/events.py` gives
  the first place by id; TA curated-import gives none when several relate to a
  region. TA keeps the rule and says the code differs. The code needs the fix.
- **D36 and the code.** `ocean_observation` has no `err_mean`.
- **D13 and the rights rule against `/oisst/{day}`.** The prototype route is
  served and forwarded by the local edge with no rights check.
- **The register's O98.** D62 says "Closes O98" of where living things are
  explained; the Open table uses O98 for the operator keys. One number, two
  questions. Not renumbered here.
- **"Unread" OISST rights.** This revision was asked to record the rights as
  unread. BA-03 §1.3 and §0.2 record them as read on 2026-12-23, so TA and O99
  say that, and ask whether they are read again.

## Not read or checked

- No test, build, server or import was run; every "run" is taken from the notes.
- Platform line numbers are those of the notes and of the earlier TA. The
  installed platform package matches the `extensions.py` lines; its commit was
  not established, and the other files were not re-read at `096aa54ef223`.
- PRDs, UXS documents, RFC-003, RFC-007, RFC-010, RFC-012, RFC-013, RFC-014,
  RFC-018 and the concept package were not checked against the new TA.
