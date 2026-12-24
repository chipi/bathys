# Findings: wave 2, RFC-001, RFC-002 and RFC-017

**Date:** 2026-12-24. Gaps (G) are things missing, drift (D) is two sources disagreeing, challenges (C) are places
the design looks weak. "TA" is `docs/adr/BA_TA.md` v0.5. Platform paths are relative to `src/podcast_scraper/` at
commit `d518d9317` unless they start with `docs/` or `docker/`.

## RFC-001: scheduled jobs and the run record

### Gaps, RFC-001

1. **G1.** TA §contracts/data-dictionary gives `ocean_run.status` no values, and no uniqueness beyond `id`.
2. **G2.** No command name exists for the worker or the one-shot run; no schedule file is named, and nothing says
   whether the schedule lives in this repository.
3. **G3.** No route returns a source's cadence or a job's freshness, so a page cannot say "late".
4. **G4.** The raw store and the scheduler's state file need writable volumes for the worker. No document lists
   what the worker process is given.

### Drift, RFC-001

1. **D1.** TA §map gives RFC-001 the closing slice "the part that builds it (not yet named)"; its evidence is the
   spike's, and the RFC says RFC-017.
2. **D2.** BA-04 §14.3.1 marks preliminary records superseded. TA's `ocean_observation` is keyed by day and cell
   with no current flag, and prototype 02 overwrites the values.
3. **D3.** BA-04 §14.2 says jobs run "on the platform scheduler as extension job kinds"; in a public deployment no
   scheduler exists (`server/app.py:929-934`, `:1032`). The sister product's player does not use the scheduler in
   its public deployment; it runs a container of its own.

### Challenges, RFC-001

1. **C1.** Running `SchedulerService` from the extension depends on an internal class with no stated contract.
2. **C2.** Prototype 02 looks back three days for a file and upserts. A longer outage is never healed, and a cell
   absent from a final file keeps its preliminary value. The build should not carry either over.

## RFC-002: the pages' API

### Gaps, RFC-002

1. **G5.** TA gives no format for `bbox`, no bounds for `limit`, and no inclusivity for `from` and `to`. RFC-002
   proposes them.
2. **G6.** Routes 10 to 15 have no row cap, no field saying an answer is cut, and no aggregated form for a low zoom.
3. **G7.** No route answers a map finer than 5 degrees in a form a browser can take, and the currents, chlorophyll
   and water-column views have no route at all.
4. **G8.** Figures without evidence: route 1 `events_open`, route 6 `changes[].count`. TA
   §constraints/every-number-has-evidence has no exception for counts of Bathys's own runs and events.
5. **G9.** Nothing says where the rights check of a route reads `show` for `conditional` sources, or what the
   condition is.
6. **G10.** Who may call the routes (the owner's question, 2026-12-24): no document says what is and is not
   possible, what the edge limits, or what "not an API hub" means in practice. RFC-002 now has a section, "Who may
   call the routes", with a proposed default. The one thing to hold on to: with no accounts, routes a page calls
   from the browser cannot be private. The control that holds is what a route is able to return.

### Drift, RFC-002

1. **D4.** The register's D8 (every layer from a route) against TA §components/rendered-assets and
   §contracts/texture-route, which still call daily layers open, and BA-04 §14.3 and §14.3.1, which recommend daily
   textures as static files.
2. **D5.** Route 14 returns protected-area shapes; BA-04 §3.5 (locked) offers no way to fetch them as data (open
   as O13).
3. **D6.** The mock-up captions the Pulse anomaly map "0.25° grid"; a route carries 5 degree cells.
4. **D7.** TA §constraints/own-origin-only and ADR-003 keep the browser on one origin, while the platform's
   application answers cross-origin for a configured web list and three local native-shell origins, with
   credentials (`server/app.py:570-586`, `:600-625`). The edge has to strip these headers, or the platform has to
   make them optional.

### Challenges, RFC-002

1. **C3.** "No public data API" rests on undocumented routes with no gate. Rate limits do not change what can be
   taken, only how fast. Routes 10 to 14 are the exposed ones.
2. **C4.** One evidence record per point, which the Evidence shape allows (`provider_record_id`), can make the
   evidence larger than the layer.
3. **C5.** D8 and a time scrubber back to 1981 mean one request per day shown, and the database holds only what has
   been backfilled (first window 365 days, BA-04 §14.3.1). The scrubber's range in the mock-up is not what V1 has
   data for.

## RFC-017: the spike

### Gaps, RFC-017

1. **G11.** Path to build §4.2 asks for "one read route that joins a mission to stored data". TA's route table has
   no route keyed by a mission.
2. **G12.** The mission shape in TA §contracts/curated-files has no link to a place, so route 8 has no `mission`
   entry to return from the files as they are.
3. **G13.** No build-time budget exists against which the prerender measurement can pass or fail.

### Drift, RFC-017

1. **D8.** Path to build §3.4 reports that a sister project found no way for an extension's rows to enter search.
   One hook passes an extension's text rows to an index builder under the storyline type
   (`search/groupings.py:109`, `search/two_tier_indexer.py:484`), and `Extension.content_types`
   (`extensions.py:253`) exists. Neither is run; whether either serves Bathys is not verified.
2. **D9.** The platform checkout used for reading is one commit past TA's `d518d9317` on a batch branch; that
   commit adds lines to `extensions.py`, so the spike's pin must be chosen and the line numbers re-read.

### Challenges, RFC-017

1. **C6.** The spike proves the join with rows it writes itself. A join on real data (a place against OISST cells,
   route 7) would prove more, and needs one place with a position.

## Proposed changes to TA §contracts

1. **data-dictionary, `ocean_run`:** `status` is `running`, `succeeded`, `failed` or `stale`; unique on `job`,
   `scheduled_for`, `attempt`, `source_period`.
2. **route-table, conventions paragraph:** `bbox` is `west,south,east,north` in decimal degrees, west and south
   inclusive, east and north exclusive, west greater than east crossing the antimeridian; `from` and `to` are
   inclusive days.
3. **route-table, routes 10 to 13 and 15:** add parameter `zoom` int? to the parameters; add response fields
   `truncated` bool and `cells[]`: `lat0` number, `lon0` number, `cell_deg` number, `count` int, `evidence_id`
   int[] (given in place of the records below a zoom that RFC-002's measurements set).
4. **route-table, route 14:** add `truncated` bool.
5. **curated-files, Mission:** add optional `places` [] (place ids), under "Links by id", so route 8's `mission`
   entries have a source.
6. **evidence-record:** say that one evidence record may serve every record taken from one raw file, and that
   `provider_record_id` is then null and the record's own `id` names it at the provider.
7. **route-table:** state that a record or value of a dataset with `show` `no` or `to_verify` is never returned.
8. **map:** RFC-001's closing slice is RFC-017.
9. No mission-keyed route is proposed. If the owner wants a mission page to show data, that is a new route and a
   new content decision.

## Questions for the owner

1. **How far on access control?** The proposed default (own origin only at the edge, caps and counts, the rights
   check, shared caching, a per-address limit; no token or bot challenge), or more: bot rules, a token, or record
   layers as counts only.
2. **Maps finer than 5 degrees in V1?** If yes, a route that answers an image or packed form, or an exception to
   "everything from routes" for a daily file.
3. **Protected-area outlines:** through a route, or tiles as BA-04 §3.5 has them (O13)?
4. **Jobs:** run our own worker now and move to the platform's later, or offer to build the platform's data jobs
   first?
5. **A late or failed source:** is the date on the value enough, or does the page say the data is late?
6. **The time scrubber:** does V1 offer only the days it has data for, or does the full record since 1981 get
   backfilled before release?
7. **The spike's dependencies:** may it install SvelteKit, its static adapter and what the extension needs, in a
   folder of its own?

## Not read or checked

- Nothing was run: no platform, no prototype, no mock-up in a browser, no request. Payload sizes in RFC-002 are
  calculated from synthetic values.
- The platform at `d518d9317`: the extension seam, the scheduler, the public posture, CORS, the cross-site check
  and parts of RFC-141 (§7 to §9 and Rollout) were read. The rest of RFC-141, the search read path, the metrics
  and access-log middleware, the deployment compose files and nginx configuration were not. "No compression" and
  "no read rate limit" are searches of the server code that found nothing; a front web server may add both.
- The sister product's player: its job registration, the scheduler container's source and its decision record on
  scheduling were read in part; whether that container is deployed was not checked.
- BA-04 was read in the sections on the data tiers, protected areas, routing, performance, deployment, ingestion,
  storage, the API and section 21; not whole. PA was searched, not read. IA, ADR-012, RFC-007 and the research
  notes were not read.
- The FastAPI default schema address and the behaviour of `HEAD` are from knowledge of the library, not checked.
- What any delivery network offers was not read, on purpose: it is deployment.
