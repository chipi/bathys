# Advisor review of the v0.3 concept package

> Research note · 2026-12-22 · Review
> Fable advisor review of the staged v0.3 docs against the platform, Close Listening, OceanCanvas and Orrery code and ADRs.
> Saved verbatim from the session's analysis report; not re-verified
> since. All findings applied except sourcing the BA-01 vision figures; see the refocus brief §14.

---

Review of Bathys concept v0.3 (staged, the bathys repo). Verified against podcast_scraper ADR-053/116/168/169/174/177/178/179/182/183, ontology-v3.md, `src/podcast_scraper/extensions.py`, a private intelligence package, a private integration repo, OceanCanvas (ADR-001/004/005/009/010, docs/concept/03-data-catalog.md, pipeline/tasks), Orrery (package.json, docs/adr/ADR-012..107, components, messages/). Most platform/Orrery citations check out (ADR numbers, Extension fields, pins, component names, 64 MCP tools, 2,214/3,876 commits). Findings below are what does not.

## Findings (ordered)

1. **must-fix — locked rule contradicted.** `BA-04:230-232` locks "No third-party API is called from the browser", but `BA-03:28` keeps a "browser runtime" ingest mode, `BA-03:86` (CMEMS tiles), `BA-03:191` (Open-Meteo), `BA-04:186-188` (currents "browser runtime or platform job"), `BA-04:589-590` (OQ-01 "raw NetCDF client-side"), `BA-02:836` and `BA-03:800` (OBIS/FishBase live for the long tail). Fix: delete the browser-runtime mode from BA-03 §0.1 and every row using it; long-tail lookups go through an extension route.

2. **must-fix — same contradiction inside BA-04.** `BA-04:242-243` diagram still reads "IUCN API, cached 24h / WoRMS API, cached 24h" while `BA-04:228` says platform jobs. Fix the diagram to "platform API".

3. **must-fix — first slice depends on unaccepted platform PRs.** `BA-04:800,825,832-835` and `BA-03:810` make Observation/Place/record-evidence platform PRs a hard dependency of every observation source; `BA-06:270-271` instead says bathys-ocean stores them in its own tables until then. Pick the BA-06 path for all three (Observation, Place geometry, Event) using `Extension.corpus_migrations` (ADR-174, Accepted, in code) and write the platform ADR from the shape that worked. Otherwise the slice waits on review of a public, ocean-neutral ADR. Also note `BA-04:768-769`: ontology v3 is Proposed; ADR-178 (Accepted) says only R3a ships in the core release and podcasts stay on GI 3.x until R3b, so v3 readers must handle both.

4. **must-fix — factual self-contradiction.** `BA-02:422-425` "From Sealab III in 1969 to Vanguard in 2025: no new underwater habitat was built… fifty-six year gap" vs `BA-02:395-397` Aquarius since 1987 and `BA-00:331-335` "first new subsea habitat in nearly 40 years". Rewrite the DEEP section around the Aquarius gap.

5. **should-fix — where curated entities live.** `BA-03:426-429` says curated content "lands in the platform as Entity and Place objects"; `BA-06:50-52,67-71` says it stays as JSON in the web repo; `BA-04:225` has prerender read "curated JSON and a platform read at build". Atlas timelines/related-objects need joins between platform events and curated vessels/places, so decide: JSON in web repo is the source, a bathys-ocean import job loads it into the platform, the app reads platform ids. State it once in BA-04 §13.4.

6. **should-fix — WebGL fallback.** `BA-04:521` "No 2D canvas fallback — the 3D globe is core" vs `BA-02:790-791` "Every scene has a 2D, text and keyboard equivalent (BA-05 §10)" and `BA-05:477` "view as 2D". `/` is the entry route; a no-WebGL visitor is locked out. Give `/` a static image + list fallback and drop the sentence at 521.

7. **should-fix — i18n base locales wrong and LOCKED.** `BA-04:613-632` claims Orrery's 14 are en, es, fr, de, it, pt, nl, ru, zh-CN, zh-TW, ja, ko, ar, pl. Orrery `messages/` actually has ar, de, en-US, es, fr, hi, it, ja, ko, nl, pt-BR, ru, sr-Cyrl, zh-CN. zh-TW and pl are not carried, hi is not "new", sr-Cyrl is missing. The doc says "(confirm from orrery i18n docs)"; nobody did. Also reconsider Tier 1 = 10 languages before launch for a one-person build.

8. **should-fix — OQ-16 misstates the blocker.** `BA-04:576,962-965`: the Extension lacking an MCP field is not the problem; the private package mounts its MCP server as ordinary routers and registers tools with no plug-in seam.py::build_server` registers tools through hard-coded `_register_*` helpers with no plugin seam. Options: add a tool-registration seam to Common, or bathys-ocean mounts a second FastMCP router. Also its MCP route requires a session plus `mcp_access` entitlement, confirming OQ-17.

9. **should-fix — Prefect.** `BA-04:866-873`: OceanCanvas ADR-001 brings a Prefect server with its own Postgres for a six-task flow. `Extension.job_kinds` exists (`extensions.py:216-217`). Decide now: no Prefect; the OceanCanvas task functions run as job kinds. One orchestrator, one database.

10. **should-fix — chlorophyll layer.** `BA-04:164-165` says it is absent until BA-03 lists a source; `BA-03:109-121` lists NASA Ocean Colour; `BA-02:137` and `BA-05:324-326` show the layer. BA-05's toggle list also omits Heatwaves/Bleaching and Places that `BA-04:149-157` has. Make BA-04 §3.1 the single layer list.

11. **should-fix — glossary asserts licences BA-03 marks "to verify".** `BA-00:432` GEBCO "Open and free", `:620` OBIS "License: CC-BY", `:792` WDPA "Open with attribution", `:801` WoRMS "License: CC-BY", `:294-297` CMEMS "via WMS endpoints" (v0.2 leftover). Strip licence claims from the glossary or point to BA-03.

12. **should-fix — a monthly-changing count as a constant.** "14,830" at `BA-01:53`, `BA-02:139`, `BA-03:211`, `BA-04:445`, `BA-00:577,791`. The project's premise is live data with freshness stamps; write "~15,000 (WDPA, as of <date>)".

13. **should-fix — news is partly shipped.** `BA-04:902-904` treats news as a built-in type. RFC-134 is Draft (2026-11-11); ADR-177 decision 5 makes News 1.0 "a release of its own after"; code exists (`search/news_index.py`, `routes/corpus_news.py`, `serveable` in `rss/feeds_spec.py`). Mark "verify News 1.0 release state", and soften `BA-06:305-307` "the platform already carries licence, paywalled, serveable, mineable".

14. **consider.** Audiences: `BA-01:59` four, `BA-02:50-52` "the three of v0.2". `BA-04:369,372` "reef" register does not exist in BA-05 §2.1. `BA-03:780` "Cousteau Society archives (rights open)" reads as a grant; §6.2 says No. `brief:49`/`BA-04:843-845` "daily fetch… GEBCO": OceanCanvas does not fetch GEBCO; `process.py:218-220` expects a hand-placed `data/gebco/gebco_subset.nc`. `brief:167` cites ADR-170 (Proposed); the accepted statement is Common's ADR-166 decision 10. `BA-01:15,19` states numbers (half the oxygen, 90% of heat, 700k–1M species) with no source in a package promising every number traced. `BA-04:888` "served to the web app": no component serves rasters; an extension static route or object storage must be named. `BA-04:225` build-time platform read makes CI depend on a running platform; export a snapshot JSON as the build input (as `datasets.json` already is).

## Gaps

- No phasing. `BA-00:64` disclaims a build plan, but nothing orders seven surfaces, 26 languages, a 3D model pipeline, a text corpus, MCP, releases and four validated deco models. Add a slice order to the brief.
- Storage: OISST daily since 1981 is ~16k NetCDF files plus textures on a server; name a disk budget and the backfill window (OceanCanvas has `backfill.py`).
- Climatology (OQ-10): the ERDDAP dataset OceanCanvas already uses (`ncdcOisst21Agg_LonPM180`) carries an `anom` variable with its own climatology, I believe; verify on the dataset page, and it closes OQ-10 for the slice.
- Heatwave method: name the candidate (Hobday et al. 2016) in `BA-03:400`.

## Two halves and scope

The platform half is coherent and buildable on Accepted seams (routers, job_kinds, corpus_migrations, content_types/transports, config_model). The 3D half is content production: `BA-04:1077` makes "built for Bathys from drawings" the main path for Calypso, SP-350, Trieste, Alvin, Shinkai, Limiting Factor, Conshelf II, Sealab II, Aquarius, Vanguard, plus species at scale, a descent and Recce reconstructions (5 of 12 prototypes proven). For one person that half swamps the other unless each slice ships one scene. Equal weight in intent is fine; equal weight per slice is not.

## First slice

"Today's anomaly, on the globe, with evidence": OISST one day plus a short backfill → bathys-ocean job kind on the platform scheduler → raw NetCDF stored with sha256 → region aggregates (Marine Regions or a fixed coarse grid) and one global equirectangular anomaly PNG per day (OceanCanvas already emits colourised PNGs) → extension-owned Observation/evidence tables (ADR-174) → one extension route on the app plane plus a static texture → SvelteKit app: Orrery-pattern Three.js globe draped with the day's texture, time scrubber over the backfilled range, one Atlas region page with a series chart, evidence drawer (dataset, version, variable, time, area, sha256) and freshness stamp. English only, no LLM, no corpus, no models, no MCP. It touches all three layers and both halves, uses the only source that is live in OceanCanvas, depends on no Proposed platform work, and yields the concrete shape the ocean-neutral Observation ADR needs.
