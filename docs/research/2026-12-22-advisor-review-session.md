# Second advisor review: all work of the session

> Research note · 2026-12-22 · Review
> Fable advisor review of everything committed since `3adb788`, the
> uncommitted `docs/research/` notes and the refocus brief. Saved
> verbatim. Line numbers refer to the files as they were before the
> fixes; what was applied and decided is in the refocus brief §17.

---

## Review of the Bathys session work (read-only)

Scope read: `git diff 3adb788..HEAD` (BA-00..BA-06, brief), all 10 files in `docs/research/`, `docs/wip/2026-12-22-refocus-brief.md`. Checked locally: OISST arithmetic, Orrery `messages/`, `podcast_scraper` `extensions.py` + `server/scheduler.py` + ADR statuses, OceanCanvas `tasks/fetch.py`, `tasks/obis.py`, `backfill.py`.

**First-review fixes:** all 14 landed and I found no regressions except one (item 1). Locale list equals Orrery `messages/` exactly; the 12-layer list is identical in BA-02 §3, BA-04 §3.1, BA-05 §6.2; extension-first Observation/Place/Event is consistent in BA-00/03/04/06; the species diagram now says "platform API". Method block: BA-02 §5, BA-05 §8, BA-06 §3.10, the §6 checklist and the §7.2 gate agree on seven parts, order, field names (`robustness`↔Data robustness, `not_claimed`↔What it's not), ratings and source fields; the CSV rule matches §4.2.

### Must-fix

1. **Browser-runtime ingest mode reintroduced.** `docs/concept/BA-04-technical-architecture.md:849-850` ("platform job, build-time, browser runtime"), `docs/concept/BA-06-provenance.md:199` (`ingest_mode` enum), brief `:116`. Contradicts BA-03 §0.1 and BA-04 §4.1 LOCKED. Fix: "platform job / platform on demand / build-time" in all three.

2. **The governing brief contradicts the docs it governs.** Brief `:3-4` says a doc that disagrees with the brief is wrong. Yet brief `:68` Orchestration PROPOSED and `:151` Prefect open vs BA-04 §14.2 LOCKED no Prefect; brief `:89` language set PROPOSED/OQ-25 reopened vs §15 closed; brief `:154` climatology open vs §15 closed for slice 1. Fix: update §5.4, §5.10, §10.1, §10.4 to match §15, with a date.

3. **LOCKED marks the operator did not make.** Operator decisions are brief §3 and §15 only. `BA-04:777` "Extension first, platform later ✅ LOCKED" (operator's §3 says platform PRs with ADRs), `:784` curated-entity import LOCKED, `:856` no-Prefect LOCKED, `:1000` "MCP server ✅ LOCKED" while the operator deferred MCP. BA-00 §5 turns LOCKED into "ADRs accepted from day one", so this matters. Fix: mark the three review-driven ones "PROPOSED, applied from the advisor review 2026-12-22, operator go pending" (or add a confirming row to brief §15); §16.2 → PROPOSED.

4. **BA-03 stale against the second-round decisions and the CRW work.** `docs/concept/BA-03-data-catalog.md:50` "climatology is not chosen"; `:861` Prefect still open; `:864` `anom` "is believed" (it was read); `:37` "None were [read]" and `:844` "none is [redistribution yes]" are now false (CRW §1.11 is yes); `:93,98` OISST "via NOAA ERDDAP" vs BA-04 §14.3.1 "fetch the NCEI files, not ERDDAP". Fix each line.

### Should-fix

1. **Row-count error in the storage calc.** `BA-04:929` "~75,000 Postgres rows" for the 365-day backfill. 1,800 rows/day × 365 ≈ 657,000 rows (~80 MB). "75" is the 5° grid's MB/year growth mislabelled. Everything else checks: 1,547,778 × 16,549 = 25.61 GB; 1981-09-01→2026-12-22 inclusive = 16,549 days; 1.65M / 28.1M / 695M rows; 137.5 GB ERDDAP; 23 GB cube.

2. **OceanCanvas reuse overstated for slice 1.** `oceancanvas: pipeline/src/oceancanvas/tasks/fetch.py:27-31` fetches `sst` only, cropped to a processing region, from ERDDAP. Slice 1 needs global `anom` from NCEI: the fetch task is new code; what carries over is retry/backoff, processing and render. `BA-03:102` "Live in OceanCanvas" and BA-04 §14.1/§14.3.1 should say so. Also OBIS in OceanCanvas is per-species (`tasks/obis.py:29-36`), not "by region" (`BA-03:339`).

3. **OISST preliminary files (not verified; I believe).** NCEI posts a preliminary daily file replaced by a final one about two weeks later. If true, "immutable raw file + sha256" and "idempotent re-run" (BA-04 §14.2, §14.3) need a product-state field and a re-fetch rule, and BA-06 §3.5 needs `product_state`. Verify on the NCEI directory listing before writing the fetch job.

4. **"Spot an error?" has no write path and no home for most corrections.** `docs/concept/BA-05-design-system.md:503-507` files a correction against a record id, but BA-04 §16.1 says Bathys reads only from `public-api`, and `correction_history` exists only on the machine-made Claim record (`BA-06:406`, `machine_made: true`), while the link sits on stories, method blocks and curated Atlas pages (web-repo JSON). Fix: name the endpoint (a `bathys-ocean` POST route on the app plane, rate-limited, or mailto) and add `correction_history` to §3.10 and curated entries.

5. `BA-06:198` `refresh_cadence` enum lacks weekly (CRW Outlook), hourly (NDBC), quarterly (WOD), event-driven, on demand used in BA-03. Widen or point at BA-03 §0.1.

6. `BA-06:907` climatology question still open; closed for slice 1.

7. **CRW storage is the slice-2 risk.** 5 km grid = 7200 × 3600 = 25.9M cells/day, 25× OISST; ~15,300 days since 1985; five daily products. At even 10 MB/day/product compressed (unmeasured) the full raw archive exceeds 2 TB vs OISST's 25.6 GB. Before CRW is "second Globe layer" (`BA-03:215`), choose the subset (reef-pixel mask, daily alert CSV stats, regional virtual stations, or a recent window) and measure one file. Also: CRW is missing from the BA-03 §9 Globe row (`:835`, only Pulse secondary), and its Status should be "Specced in OceanCanvas" per the §0.1 enum.

8. **One merged layer, two baselines.** "Marine Heatwaves and Bleaching Alerts" (`BA-02:136`, `BA-04:168`, `BA-05:326`) combines OISST-derived heatwaves (1971–2000) and CRW alerts (1985–1990+1993) while `BA-03:246-250` forbids one scale. Fix: two layers, or categorical only with both baselines in the legend.

9. `docs/concept/BA-02-project-concept.md:851` "Never needs an account" asserts an outcome OQ-15/OQ-17 defer. Soften.

10. GEBCO reads as runtime third-party tiles: `BA-03:69` "GEBCO tile service (WMS/WMTS) preferred", `BA-04:146` "GEBCO tiles". State tiles are cut by the pipeline/build and served from Bathys's origin.

### Consider

 1. `BA-03:244` "use CRW's wording, never Bathys's own", but `BA-02:267` and `BA-06:491` use "severe heat stress" (Ocean Data Bank's phrase). Use "Alert Level 2 (DHW ≥ 8)".
 2. `BA-03:230-234`: preface "each with HotSpot ≥ 1" is false for the Bleaching Watch row, which also sits under a "DHW" column header.
 3. `BA-02:374` "fifty-six years… Sentinel 2027": 1969+56 = 2025.
 4. `BA-04:575` OQ-10 keeps the old question text after "Closed for slice 1".
 5. `BA-04:1128` `a local path` is a local path; name the repo.
 6. Research notes: no secrets, emails, IPs or personal names found. `docs/research/2026-12-22-noaa-coral-reef-watch.md:108` sample citation path (`pub/sod/…/v3.1/`) differs from `:67` (`pub/socd/…/v3.1_op/`); say the sample is 2020's. `docs/research/README.md:14` says the finance concept note is "Used in: brief"; the brief never mentions it. The close-listening note carries prod corpus metrics and private internals: fine while private, so add "scrub docs/research" to OQ-19. Orrery note calls Orrery "no-backend" then lists lab-api and MCP servers.
 7. `BA-05:37` "Reef content is rich blue-green": no reef register exists.
 8. Reuse kit offers PNG/SVG from non-redistributable sources (`BA-05:499-501`) while §4.2 says derived values inherit the strictest redistribution; state why a rendered chart counts as display.

### OISST recommendation and CRW-as-second-layer

Sound. NCEI native files over ERDDAP (5.4× smaller, compressed, carries `anom`) is right; 5° grid plus ~100 regions in Postgres is right-sized; textures are cheap. Verified the platform side: `podcast_scraper: src/podcast_scraper/server/scheduler.py:57-64,610` runs extension `job_kinds` from `scheduled_jobs:` entries; ADR-174 is Accepted and in code. Gaps: items 5–7 above; the 1.55 MB is one day's file (size varies with ice cover) and the ocean-cell count is assumed. CRW as layer two is the right story choice but needs item 11 decided first.

### Verdict

**Partial.** The slice-1 architecture is sound and rests only on Accepted seams, so creating `bathys-ocean` and `bathys-integration` is not blocked by design. But the brief is what the first `bathys-ocean` ADRs will cite, and today it contradicts BA-03/BA-04 in four places and the docs carry LOCKs the operator has not given. Minimum before scaffolding: items 1–4 (an hour of edits), 5 and 6 (they change slice-1 effort estimates), and verify item 7 before writing the fetch job. Items 8–14 can follow in the slice-1 docs pass.

### Not covered

Web facts (CRW thresholds, Outlook cadence, public-domain wording, Ocean Data Bank) were checked only for internal consistency, not re-fetched. OISST preliminary/final behaviour not verified. CRW file sizes not measured. Did not re-read the private MCP/OAuth code this round (the first review did). Did not check whether an extension router on the `public-api` plane can serve static textures (ADR-116). Did not verify the BA-02 historical facts (Cousteau, Sealab, Tektite, DEEP), Orrery ADR numbers beyond the first review, or the four subagent notes against their repos beyond the spot checks named above (OBIS, fetch, backfill, scheduler, locales).
