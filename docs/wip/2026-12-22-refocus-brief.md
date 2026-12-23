# Refocus brief: Bathys on the intelligence platform (v0.3)

The decisions every concept document is rewritten against, recorded on 2026-12-22. A document that
disagrees with this brief is wrong until the brief changes.

> **Superseded in part by scope v0.4** (`docs/wip/2026-12-22-scope-v0.4.md`, §18 below). Where they
> differ, scope v0.4 wins: no news, no text corpus, no incidents from news, no Close Listening
> enrichers or private dependencies; one public `chipi/bathys` repo; deployment in the private infrastructure repository;
> MCP last. Sections 1–17 are kept as the record of how the decisions were reached.

## 1. What changed

Bathys v0.2 was a static, client-only learning site: curated JSON built at development time, tile
services and a few live APIs called from the browser, no backend (BA-04 §1).

Bathys v0.3 is two things joined:

1. **An ocean intelligence platform as the core.** It ingests, stores and enriches ocean data on a
   schedule: observations (temperature, floats, species occurrences), reference geometry (protected
   areas, regions), events (storms, heatwaves, bleaching, spills) and a text corpus (papers,
   expedition reports, agency notices, news, ocean podcasts). Every record and every claim keeps its
   evidence.
2. **A feature-rich narrative interface on top**, built the way Orrery was: guided tours, timelines,
   story arcs, a globe, entity pages, a science lens, credits and library. It tells stories with the
   platform's data instead of with hand-maintained JSON alone.

## 2. Naming the platform

"The platform" means the intelligence platform MVP the operator already runs: the public
`chipi/podcast_scraper` repo **plus** the Close Listening repos built on it (a private intelligence package
with the MCP server, a player app and an integration repo). The operator plans to **rename
`podcast_scraper` within days**. Concept documents therefore call it "the platform" and name the repo
only where a path or ADR number is cited, as `podcast_scraper` with a note that the name is changing.
Never write the name into a schema, route or identifier.

## 3. Operator decisions (2026-12-22)

| Question | Decision |
|---|---|
| Audience | **Public first, data open.** The same three audiences as v0.2 (curious non-specialist, diver, student/researcher), plus open data for researchers and developers: an API, an MCP server and dataset releases. No analyst workspace, no multi-tenancy, no paid tiers. |
| Content scope | **All three** from the ocean knowledge base: ocean change over time (daily temperature and anomalies since 1981, marine heatwaves, bleaching alerts, sea ice, sea level); events and incidents (storms, spills, pollution, closures) with evidence and verification status; a text corpus enriched into the knowledge graph. |
| Information architecture | **Restructure.** The six fixed tabs give way to an architecture built on the platform's objects (places, species, vessels, expeditions, people, events, stories). The v0.2 content is kept and re-homed, not dropped. |
| Platform base | **The platform** (public `podcast_scraper`, to be renamed, plus the Close Listening intelligence layer). Bathys adds to it through an installed extension, the same way the private intelligence package does (podcast_scraper ADR-168). |
| Repo layout | Close Listening's layout: `chipi/bathys` (concept docs and the web app), a separate repository (not created) (the platform extension), a separate repository (not created) (lock file pinning each repo, compose stack, stack tests). All **private** (operator, 2026-12-22; `chipi/bathys` switched from public to private the same day), so Bathys may depend on the private the private intelligence package. Open data is published through the platform's API, MCP and dataset releases, not through repo visibility. |
| OceanCanvas | Its ingestion code is **copied without history** into `bathys-ocean` as the start of the ingestion layer. `chipi/oceancanvas` stays as it is (the art project). |
| Platform changes | Ocean needs that the platform lacks go to **`podcast_scraper` itself, as PRs with an ADR**: an `Observation` node, emitted `Place` nodes, and evidence that points at a dataset, variable, time and area instead of a character range. |

## 4. What already exists (evidence for the docs)

| Asset | Where | What it gives Bathys |
|---|---|---|
| Platform | `chipi/podcast_scraper`, 2,214 commits to 2026-11-21 | Postgres as source of truth (ADR-169); content types and transports as seams (ADR-177, news is the second type); ontology v3, still **Proposed** (2026-11-11), with `Source`, `ContentItem`, Person, Organization, Topic, Insight, Quote; no Observation node; grounding contract (ADR-053: a claim is grounded only with a supporting evidence edge); enrichment framework; hybrid search; scheduler and jobs; operator API; extensions by entry point (ADR-168); LLM providers including local vLLM and a LiteLLM gateway; model pinning and registry |
| Intelligence layer pattern | the private intelligence package | MCP server with OAuth, MCP tools (timelines, arcs, profiles, trending, briefing packs), enrichers (topic similarity, consensus, clusters, temporal velocity, organisation web) |
| Ocean ingestion | `oceancanvas/main/pipeline` (Python, Prefect) | Working daily fetch and processing of NOAA OISST (daily since 1981, 0.25°), Argo floats and OBIS occurrences; GEBCO bathymetry is read from a hand-placed subset file (`data/gebco/gebco_subset.nc`), not fetched; 15 more sources specced in its OC-03 and `docs/data-sources.md` |
| Map and time UI | `oceancanvas/main/gallery` | React, deck.gl and MapLibre gallery with a timeline scrubber |
| Narrative UI | `chipi/orrery`, 3,876 commits, v0.9.14 | SvelteKit 2 + Svelte 5 + TypeScript, static prerender; Three.js scenes; Paraglide i18n in 14 locales with RTL; audio curator tour; mission arc timeline with narrated phases (events keyed by id, ADR-107); essays and site stories; Science Lens; entity list/card/hero pattern; credits, library and provenance pipeline with a licence allowlist; Capacitor native builds; Umami and GlitchTip |
| Release and ops | the private integration repo, the private infrastructure repository | Lock file of repo commits, release manifests of image digests, compose stack on a VPS, VictoriaMetrics/Logs/Traces, Langfuse, GlitchTip, a GPU host for local models |
| Dive physics | Abyss, the operator's private dive app (Swift, iOS) | Decompression, gas and exposure logic and encyclopedia content; engine flagged unvalidated. Ideas and content transfer, code does not. |

## 5. Architecture decisions for BA-04 (v0.3)

These replace the v0.2 "no backend" decisions. Mark each **✅ LOCKED** or **🔶 PROPOSED** as written.

1. **Three layers** ✅ LOCKED: platform (podcast_scraper) → ocean extension (`bathys-ocean`) → web
   app (`bathys`). Dependencies run one way; the platform never imports the extension.
2. **The platform hosts the data** ✅ LOCKED: Postgres is the source of truth for entities, events,
   claims, evidence and region-level observation series. Raw source files (NetCDF, JSON, HTML) are
   kept immutable on disk or object storage with checksums, so everything can be rebuilt.
3. **Gridded data stays as files** 🔶 PROPOSED: full-resolution grids are not loaded into Postgres.
   The pipeline stores raw grids, derives region aggregates and anomalies into Postgres, and renders
   map tiles or images for the web app. ClickHouse or a lake query engine is added only if region
   time-series queries outgrow Postgres (open question).
4. **Orchestration** 🔶 PROPOSED: ingestion jobs run on the platform scheduler as extension job kinds,
   no Prefect (BA-04 §14.2). The operator set this back to proposed on 2026-12-22 (§15); the first
   `bathys-ocean` ADR decides.
5. **Web app framework** ✅ LOCKED: **SvelteKit 2 + Svelte 5 + TypeScript**, the Orrery stack. This
   reverses v0.2's React lock, whose stated reason ("consistent with orrery") no longer holds: Orrery
   moved to SvelteKit. Static prerender for content pages (stories, entity pages, science), live calls
   to the platform API for data that changes (today's anomalies, events, search).
6. **Globe and maps** 🔶 PROPOSED: Three.js globe (Orrery's approach) for the entry experience;
   MapLibre + deck.gl (OceanCanvas's approach) for analytical maps with time scrubbing. Prototype
   decides whether one engine can serve both.
   **Superseded 2026-12-23:** CesiumJS is the engine for the globe and the explorer, Three.js and
   MapLibre are not used for the globe (BA-04 §3.1, ADR-001). 2D analytical maps are open: BA-04 OQ-34.
7. **Open data surfaces** ✅ LOCKED: the platform's app API (read-only public plane), the MCP server
   with ocean tools, and periodic dataset releases built only from sources whose terms permit
   redistribution.
8. **LLM use** ✅ LOCKED: enrichment of the text corpus (entities, events, claims with quotes,
   summaries) runs on the platform's providers, local vLLM first. No LLM output is shown without its
   evidence and a label that it is machine-generated. LLM self-reported confidence is never shown as
   a probability.
9. **Deployment** 🔶 PROPOSED: one compose stack (platform + extension + web) pinned by
   `bathys-integration`, on a VPS like Close Listening; the static web build may additionally ship to
   a CDN. Observability on the existing stack (VictoriaMetrics/Logs/Traces, GlitchTip, Langfuse,
   Umami).
10. **i18n** ✅ LOCKED (Paraglide-js, RTL from day one; language set: English only until stable, then
    the orrery's 14 locales, operator 2026-12-22, §15, BA-04 OQ-25 closed). The
    Svelte adapter replaces the React one. Corpus content keeps its original language; translation
    uses the platform's translation path.
11. **Decompression engine** ✅ LOCKED (carried): client-side TypeScript, validated against published
    profiles. Abyss is a reference for analysis and test vectors, not a code source.

## 6. Information architecture for BA-02 (v0.3)

Proposed top-level surfaces. Each is a section of BA-02 and a surface description in BA-05.

| Surface | Route | What it is | v0.2 content re-homed here |
|---|---|---|---|
| **Globe** | `/` | Entry point. Real bathymetry, layers fed by the platform, a time scrubber from 1981 to today. Every feature opens its entity page. | Tab 1 Ocean Globe |
| **Pulse** | `/pulse` | The ocean today and this year: temperature anomalies, marine heatwaves, bleaching alerts, storms, incidents. Each event carries evidence and a verification status (confirmed / reported / disputed / retracted). | new |
| **Stories** | `/stories` | Narratives built on platform data: guided tours, audio episodes, timelines, long-form essays, data stories ("the Atlantic in 2023"). Curated, citing their evidence. | Cousteau (as a story collection), the four habitat sections, expedition arcs |
| **Atlas** | `/atlas/{kind}/{id}` | One page per object: places (regions, sites, MPAs, vents, trenches), species, vessels, habitats, fleets, expeditions, people, institutions, events. Each with a timeline, evidence, related objects and data panels. | Tab 2 cards, Tab 6 species cards, dive sites |
| **Science** | `/science` | The six pillars, now with live charts from the platform. | Tab 4 Science |
| **Lab** | `/lab` | Interactive instruments: decompression simulator, freediving model, physics explorers. | Tab 5 Dive Lab (sites move to the Atlas) |
| **Data** | `/data` | Open data: datasets with rights, API, MCP, downloads, plus Credits and Library. | Credits, Library |

Cross-cutting: depth registers, Science Lens, search (platform hybrid search), evidence drawer on every
claim, verification badges on events, audio tour.

The v0.2 audiences' journeys are rewritten against these surfaces.

## 7. Data catalog rules for BA-03 (v0.3)

Every source entry gains these fields: **ingest mode** (platform job / platform on demand / build-time; never browser runtime, BA-04 §4.1),
**cadence**, **status** (live in OceanCanvas / specced / new), **redistribution** (may appear in open
data releases: yes / no / to verify), and **object types produced** (Observation, Place, Event,
SourceDocument, Entity). Rights are "to verify" unless the provider's terms were read; never inferred.

Groups: observations (gridded and point); reference geometry; biodiversity; events and incidents; text
corpus; curated content (v0.2 schemas kept); photography; algorithms.

MVP source rule from the knowledge base: start with one temperature anomaly product with a named
climatology, one authoritative storm-track feed, one curated incident source and one stable
ocean-region geometry set, end to end, before widening.

## 8. Provenance rules for BA-06 (v0.3)

The v0.2 asset provenance (images, datasets, algorithms, institutions) stays. Added:

- **Claim provenance.** Bathys publishes only grounded claims. This is stricter than the platform: ADR-053 labels ungrounded insights and keeps them. Every claim in the graph is grounded: a text claim
  links to a verbatim quote with its character range in a stored source document; an observation
  claim links to dataset, product version, variable, time and area.
- **Machine-made content.** Model and prompt version recorded on every enriched record; shown labelled.
- **Verification status** for events: confirmed by an authoritative source / reported (single source)
  / disputed / retracted. Syndicated copies are not independent corroboration.
- **Redistribution rights** decide what enters open data releases. Open access is not permission to
  redistribute.
- **Corrections.** A retraction or correction updates the record and is visible, not silently
  replaced.

## 9. Out of scope (v0.3)

Multi-tenancy, customer-private data, paid tiers, analyst watchlists and alerts, cyber/brand/finance
domains, a graph database, Kubernetes. These come from the general intelligence platform notes and
do not apply to Bathys.

## 10. Open questions (carry into BA-04 §11 and BA-03)

1. Prefect inside the extension, or the platform scheduler. Proposed: platform scheduler, no Prefect (first `bathys-ocean` ADR decides).
2. Region time series in Postgres, or ClickHouse later (benchmark trigger).
3. Which storm-track feed and which incident source for the MVP.
4. ~~Which named climatology for anomalies~~ Closed for slice 1 (2026-12-22): OISST `anom`, 1971–2000 (§15). Open for later sources.
5. One globe engine or two (Three.js and MapLibre/deck.gl). Closed 2026-12-23: CesiumJS (ADR-001); 2D maps are BA-04 OQ-34.
6. Which ocean podcasts and news sources enter the corpus, and their rights.
7. Whether the Lab's decompression work waits for Abyss's engine validation.
8. ~~Private intelligence layer vs public Bathys repos~~ Resolved 2026-12-22: the Bathys repos are
   private, so `bathys-ocean` may depend on the private intelligence package (MCP server, enrichers) the way
   the private player app does.

## 11. Constraints found while writing v0.3 (2026-12-22)

From the platform and Close Listening docs, read by the BA-04 and BA-06 writers:

- **Platform PRs are ocean-neutral.** The public platform repo never names anything private
  (a rule of the platform family). The ADRs and PRs for
  Observation, Place, Event and non-text evidence must be written as general platform features and
  must not mention Bathys.
- **Event is a platform gap too.** Ontology v3 declares `Place` as a kind that is not emitted and has
  no `Observation` or `Event` kind. Either platform kinds or extension-owned tables (platform ADR-174).
- **Article text is stored, never served** (platform ADR-179): surfaces show title, summary,
  metadata, short snippets and a link out. Stories and the evidence drawer must respect this for news
  and other third-party text.
- **Open access is not settled.** Anonymous versus authenticated reads on the platform API are an
  open sub-decision (platform ADR-116); the private intelligence package's MCP server requires OAuth sign-in;
  the `Extension` interface has no field for MCP tools (ADR-168). BA-04 OQ-15 to OQ-17.
- **Evidence anchors** are segment ranges with the character range alongside (platform ADR-169,
  ADR-178), not character ranges alone.
- **Grounding is stricter in Bathys** than in the platform (ADR-053 keeps ungrounded insights,
  labelled; Bathys does not publish them).

## 12. Operator direction: the two halves (2026-12-22)

"On one side ocean intelligence, graphically intensive with amazing 3D models and textures, the
ocean version of Orrery, educational as Orrery; on the other side all the data: an ocean
intelligence platform." Both halves carry equal weight. Consequences written into v0.3: BA-01's ninth
idea "Built in three dimensions"; BA-02 §9 "3D scenes" (globe, descent, vessel and habitat viewers,
seafloor sites, species models, site reconstructions, data in 3D); BA-04 §19 (glTF/KTX2 pipeline,
LODs, budgets, model sources, OQ-21 to OQ-24); BA-05 §5.3 and the 3D viewer pattern; BA-06 §3.9
model records; BA-03 §7.4. Orrery builds its craft from code (Orrery ADR-040), so the real-model
pipeline is new work, not reuse.

## 13. Build order and the first slice (after the advisor review, 2026-12-22)

The concept package is not a build plan, but one person cannot build seven surfaces, ~26 languages,
a 3D model pipeline, a text corpus, MCP, dataset releases and four validated deco models at once.
Both halves carry equal weight in intent; each slice ships one piece of each half, not all of either.

**Slice 1 — "Today's anomaly, on the globe, with evidence."**
OISST, one day plus a short backfill → a `bathys-ocean` job kind on the platform scheduler → raw
NetCDF stored with sha256 → region aggregates (Marine Regions or a fixed coarse grid) and one global
equirectangular anomaly image per day (OceanCanvas already renders colourised images) →
extension-owned Observation and evidence tables (`corpus_migrations`, ADR-174) → one extension
route on the app plane plus a static texture route → SvelteKit app: a CesiumJS (ADR-001; was an
Orrery-pattern Three.js globe) globe draped with the day's texture, the time scrubber over the backfilled range, one Atlas region
page with a series chart, the evidence drawer (dataset, version, variable, time, area, sha256) and
a freshness stamp. English only. No LLM, no corpus, no 3D models, no MCP.

It touches all three layers and both halves, uses the one source live in OceanCanvas, depends on no
Proposed platform work, and gives the ocean-neutral Observation ADR a shape that has run.

**Then, one slice at a time:** a first 3D viewer (one vessel, e.g. Calypso or Alvin) with its
Atlas page and model provenance; Pulse with one derived heatwave event and its verification badge;
the descent scene; one story collection; one storm-track feed; the text corpus (after News 1.0 is
confirmed); MCP tools; more languages; dataset releases.

## 14. Advisor review (Fable, 2026-12-22) — applied

Must-fix, applied: no third-party API from the browser anywhere (BA-03 §0 ingest modes, BA-04
§4); Observation, Place and Event are extension-owned first (BA-04 §13.4, BA-03, BA-06 §3.5, BA-00);
the habitat-gap fact rewritten around Aquarius (BA-02). Should-fix, applied: curated entities are
authored as JSON in the web repo and imported into the platform (BA-04 §13.4); 2D fallback for
no-WebGL visitors (BA-04 §10.1); the base locale list corrected from Orrery's `messages/` and the
language set reopened (BA-04 §12, OQ-25); OQ-16/17 restated from Common's code; no Prefect (BA-04
§14.2, OQ-07 closed); one globe layer list (BA-04 §3.1); licence claims removed from the glossary;
the WDPA count written as approximate with an as-of date; News 1.0 marked unconfirmed; "reef"
register replaced; Cousteau rights wording; GEBCO is a hand-placed file; Hobday et al. (2016) named;
the OISST `anom` variable noted for the climatology question; raster serving named; build input is a
platform snapshot, not a live read; storage budget as OQ-26. Not applied: the vision's figures are
not yet sourced (flagged in BA-01).

## 15. Operator decisions, second round (2026-12-22)

| Question | Decision |
|---|---|
| Languages | English only until Bathys is stable; then exactly the orrery's 14 locales. v0.2's 26-language plan is withdrawn (BA-04 §12.1, OQ-25 closed). |
| Who may call the API and MCP | Decided later (BA-04 OQ-15, OQ-17 deferred). |
| MCP | Worked out after the core capabilities exist (BA-04 OQ-16 deferred; MCP stays out of the early slices). |
| Data storage | Start with a calculation: done for OISST in BA-04 §14.3.1 (measured 1.55 MB per NCEI daily file; ~35–50 GB for 1981–2026; ~1 GB/year). Climatology for slice 1: OISST `anom`, 1971–2000 OI.v2 baseline (OQ-10 closed for slice 1). |

## 16. Outside inspiration: Ocean Data Bank (reviewed 2026-12-22)

Oceanographic x Kanaloa's Ocean Data Bank (oceandatabank.com): static, dated chart and map entries
by topic, CC BY 4.0, PNG and SVG downloads. Read: the home page and one entry ("El Niño and the
corals burnt before", 15.12.2026), through a summarising fetch tool. Taken into the docs:

| Idea | Where |
|---|---|
| Fixed seven-part method block, including "What it's not" | BA-02 §5, BA-05 §8, BA-06 §3.10 |
| Robustness table rated by a person | BA-05 §8, BA-06 §3.10 |
| Thresholds as numbers; own choices marked apart from the provider's | BA-02 §5, BA-06 §3.10 |
| Versioned, dated source citations | BA-06 §3.10 and checklist |
| Reuse kit (PNG, SVG, CSV, caption, alt text, credit line), no form | BA-05 §6.8 and §8 |
| "Spot an error?" feeding correction history | BA-05 §8 |
| Past-and-forecast story format | BA-02 §5 |
| NOAA Coral Reef Watch as the second Globe layer candidate | BA-03 §1.11 |
| Source line on story cards | BA-05 §6.4 |

Not taken: static images (Bathys charts are live with freshness stamps); downloads gated behind a
name-and-email form. Not checked: other entries' structure, whether "open-source" covers the
underlying data, and their toolchain.

**Coral Reef Watch checked against NOAA's own pages (2026-12-22).** The 8 °C-week severe threshold is
confirmed and is CRW Alert Level 2; CRW added Alert Levels 3–5 (12, 16, 20) in December 2023. The
Outlook is updated weekly, not monthly, and forecasts only to Alert Level 2. Use is free with credit to
NOAA/NESDIS STAR (STAR disclaimer); no licence name is given. CRW's baseline (1985–1990 + 1993) differs
from OISST's (1971–2000). BA-03 §1.11 updated.
Then read in full: CRW's citation page and its 2011 citation recommendations PDF. CRW content is
public domain ("may be distributed freely"), credit "NOAA Coral Reef Watch". Its IPY-based citation
form (dates used plus access date) is adopted for every method-block source (BA-03 §1.11, BA-06 §3.10).

## 17. Second advisor review and third-round decisions (2026-12-22)

A second Fable review covered all work of the session (saved as
`docs/research/2026-12-22-advisor-review-session.md`). Operator decisions, taken through a survey:

| Question | Decision |
|---|---|
| Extension-first tables, curated-content import, no Prefect (applied as LOCKED after the first review) | **Back to PROPOSED.** The first `bathys-ocean` ADRs decide. MCP server: deferred (§15). |
| What to keep of NOAA Coral Reef Watch | Reef pixels only for DHW and alert level, full record; full global files for the last 90 days for the Globe texture. Measure one file first (BA-03 §1.11). |
| Heatwaves and bleaching alerts on the Globe | Two layers, each with its own legend and baseline (BA-02 §3, BA-04 §3.1, BA-05 §6.2). |
| Where "Spot an error?" reports go | A small rate-limited POST route in `bathys-ocean`; accepted reports append to `correction_history`, which every record type carries (BA-05 §8, BA-06 §3.10). |

Fixes applied from the review: browser-runtime ingest mode removed everywhere; this brief aligned
with §15; BA-03 brought up to date (climatology, OISST access via NCEI, redistribution count, OBIS
query shape, GEBCO served from Bathys); the slice-1 row count corrected to ~657,000; OceanCanvas reuse
stated precisely (the global NCEI fetch is new code); "Alert Level 2" replaces "severe heat stress";
refresh-cadence values widened; the account promise softened; the reuse-kit display rule stated.

Checked 2026-12-22: NCEI posts OISST days first as `_preliminary.nc` and later as final files (December
directory: final to the 5th, preliminary 6th–20th). BA-04 §14.3.1 and BA-06 §3.5 now carry a
`product_state` field and a 30-day re-check rule.

Also decided (operator, 2026-12-22): there is no target server yet. The environment is sized after
the solution and its requirements exist; storage rows in BA-04 §14.3.1 feed that sizing.

**Remaining review items, decided by survey (2026-12-22):** reefs use Register 1, the "reef blue-green"
sentence is dropped (BA-05 §1.2); Recce is named as the owner's photogrammetry engine (BA-04 §19); BA-01's figures are
sourced now (BA-03 Appendix A, "Figures in BA-01"; three were corrected: oxygen, species described,
the Mars comparison dropped); NOAA Coral Reef Watch measured (BA-04 §14.3.2: DHW 4.6 MB/day, alert
area 0.69 MB/day, all five products ~38.9 MB/day, ~0.6 TB full record, not 2 TB); next step is a
slice-1 brief (`docs/wip/2026-12-22-slice-1-brief.md`) before any repo is created.

**Slice-1 decisions (survey, 2026-12-22):** keep the raw Coral Reef Watch DHW and alert-area files for
the full record (~53–81 GB), replacing the 90-day window; regions are the 5° grid first, then IHO sea
areas from Marine Regions (CC-BY, read) in the same slice; OceanCanvas functions are ported as needed,
the NCEI fetch is new; `bathys-ocean` and `bathys-integration` carry MIT like `bathys`.

## 18. Scope v0.4 (operator, 2026-12-22)

Decided in conversation; the full rules are in `docs/wip/2026-12-22-scope-v0.4.md`.

- **What Bathys is:** Orrery for the ocean (educational, 3D, stories) on a platform that holds the
  ocean data with its evidence.
- **Out:** news of any kind, news-derived incidents, a text corpus (papers, reports, podcasts as
  ingested content), LLM claim extraction, Close Listening's enrichers. Papers stay as cited sources.
  These came from the uploaded knowledge base and the survey options, not from the operator's own
  words, and are withdrawn.
- **In, new:** six ocean-specific structured sources: live expeditions (NOAA Ocean Exploration,
  Schmidt Ocean Institute, Ocean Exploration Trust), new WoRMS species, IUCN Red List changes, WDPA
  changes, Coral Reef Watch alerts and outlooks, research vessel positions.
- **Repos:** `chipi/bathys` is to be made public again (operator decision, 2026-12-22) and is the code repo: `docs/`, `ocean/`, `web/`, `stack/`.
  No `bathys-ocean`, no `bathys-integration`. Deployment config in the private the private infrastructure repository, as
  Close Listening's; that is the only private part. `docs/research/` stays and is public.
  a separate repository (not created) (created by mistake) is to be deleted by the operator.
- **Dependency:** the public platform only. Nothing from the private intelligence package.
- **MCP:** last. The platform maintainers (the `public` session) assessed moving Common's MCP server
  and tools to the public platform: doable, medium to large; 7 tool modules move as they are, most
  others need a seam, `trending` and the sign-in routes stay private; public gets a verifier hook
  and a tool-registration seam extensions can use; RFC first, queued behind their database work.
- **Next (step 4):** align with the operator on what to build next, what to test and which
  prototypes, before any code; the slice-1 brief is a draft for that conversation.
