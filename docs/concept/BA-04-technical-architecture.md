# Bathys — Technical Architecture

## BA-04 · Technical Architecture

> v0.16 · Draft · December 2026
> What changed in v0.16 (2026-12-31): OQ-50, no page shows a date of checking.
> What changed in v0.14 (2026-12-26): the owner's photographs are all
> rights reserved (D202; §10.3, §21).
>
> What changed in v0.13 (2026-12-25): ADR-016 in place of ADR-010,
> and D94's reading is confirmed. See the Changelog.
> What changed in v0.12 (2026-12-25): V1 loads data from 2020, a
> day's map is one data file, and the web build tools moved (D89, D93
> to D95). See the Changelog.
> What changed in v0.11 (2026-12-25): the consolidation; statements that
> later decisions settled. See the Changelog.
> What changed in v0.10 (2026-12-25): a private repository's name is
> left out.
> What changed in v0.9 (2026-12-25): who draws an event's share picture
> and who runs the jobs. See the Changelog.
> What changed in v0.8 (2026-12-25): two rows of §21, on scheduled jobs.
> See the Changelog.
> What changed in v0.7 (2026-12-25): the owner's answers D23 to D59
> are written in where a statement was wrong. See the Changelog.
> What changed in v0.6 (2026-12-25): the owner's answers D1 to D22
> are written in. See the Changelog.
> What changed in v0.5 (2026-12-24): the owner's decisions of
> 2026-12-24 are written in (static pages and tiles, extension tables
> shaped to the platform's accepted design, V1 in one pass, platform
> search, species as curated cards, no accounts), the platform's RFC-141
> is recorded as accepted and not built, and §21 names the RFCs. See the
> Changelog.
> What changed in v0.4: the scope is measured ocean data, ocean
> objects, events detected from data, stories and 3D (scope note,
> 2026-12-22). Removed: news, incidents taken from text, the text
> corpus with its claim and entity extraction (§14.4), the LLM rules
> (§17) and any dependency on a private repo. Repos: the public
> `chipi/bathys` holds `ocean/`, `web/` and `stack/`; deployment
> config is in the private infrastructure repository (§1.1, §8, §13.1). MCP moves
> to the end (§16.2). Six ocean-specific structured sources are added
> (§14.1). Section numbers do not change; removed sections keep their
> number. §5, §10, §11 and §12 keep their v0.2 numbers.
> Phase 1 close (2026-12-23): every open question moved to §21 with
> its context, decider and kind; every ✅ LOCKED decision has its
> rationale and alternatives in §20; locked decisions that lacked
> either were set back to 🔶 PROPOSED (listed at the end of §20).
> Owner decision, 2026-12-23: Bathys is not an API hub. No public data
> API and no dataset downloads; the API is the internal contract for
> Bathys's own pages; MCP explains and does not export. §1.2, §3.5,
> §4.1, §4.2, §7.1, §8, §10.3, §16, §20 and §21 are updated; §16.3 is
> removed and keeps its number.

---

## 1. Architecture Philosophy

Bathys v0.2 was a static client: curated JSON built at development
time, tile services and a few live APIs called from the browser, no
backend and no database. v0.3 joins two things: an ocean
intelligence platform that ingests, stores and enriches ocean data
on a schedule, and a narrative interface on top of it. Every record
keeps its evidence.

"The platform" in this document means the intelligence platform
MVP the operator already runs: the public `podcast_scraper`
repository. Bathys depends on that public repo only (operator,
2026-12-22); no private package is a dependency.
`podcast_scraper` is being renamed; this document cites that name
only for paths and ADR numbers, and no schema, route or identifier
in Bathys may contain it.

What stays from v0.2: the interface is UI-first, the web app is
auditable, content pages are statically prerendered, and the
performance budget (§10.2) is a gate. What changes: data is no
longer only a build-time artefact. The platform stores it, keeps
the source files it came from, and serves it.

### 1.1 The three layers ✅ LOCKED

| Layer | Repo | Role |
|-------|------|------|
| Platform | `podcast_scraper` (public, to be renamed) | Pipeline, Postgres, search, scheduler and jobs, enrichment framework, operator and app APIs |
| Ocean extension | `bathys`, folder `ocean/` (public) | Ocean ingestion, ocean job kinds, ocean enrichers and API routes, installed into the platform |
| Web app | `bathys`, folder `web/` (public) | The SvelteKit app; the concept documents live in the same repo |
| Stack | `bathys`, folder `stack/` (public) | Lock file pinning the platform commit, the compose stack, stack tests. No product code |

Dependencies run one way. The extension imports the platform; the
platform never imports the extension. The web app talks to the
platform over HTTP and imports neither.

Deployment configuration lives in the existing private infrastructure
repository. It is the only private part of Bathys.

### 1.2 What is out of scope ✅ LOCKED

Multi-tenancy, customer-private data, paid tiers, analyst
watchlists and alerts, cyber, brand and finance domains, a graph
database, Kubernetes. These come from the general intelligence
platform notes and do not apply to Bathys. There are no accounts and no
sign-in: everything is open (owner, 2026-12-24; ADR-013).

Also out of scope from v0.4 (scope note, 2026-12-22): news of any
kind and anything derived from it; incidents extracted from news or
agency text; a text corpus of papers, reports, news or podcasts;
ocean podcasts; LLM claim and entity extraction and machine-made
claims; enrichers built for text and news; any dependency on a
private repo. Papers and reports appear only as cited sources.

Also out of V1 (owner, 2026-12-23): a community layer of SDKs,
contributed content and moderation. V1 has no error report: the "Spot an
error?" link and its route are not in it (D9). User-contributed content stays out. Example
notebooks on an open API and datasets, planned in the earlier
decision on OQ-41, are dropped: Bathys offers no public data API and
no datasets (owner, 2026-12-23).

---

## 2. Frontend Stack

Versions below are the ones pinned by Orrery v0.9.14
(`package.json`, 2026-12-22). Bathys pins its own at scaffold time,
starting from these. The Node floor is Orrery's (`>=22`). Bathys's own
pins are no longer Orrery's: its build tools are at their current major
versions (SvelteKit 3.7, adapter 4.0, Vite 8.4, Vitest 5.1, TypeScript
6.0), Node 22.17 or later of the 22 line, 24, or 26 and later is needed,
and the source is `web/package.json` (D89; TA §stack).

### 2.1 Core framework ✅ LOCKED

| Technology | Orrery pin | Rationale |
|-----------|-----------|----------|
| **SvelteKit** | 2.70.4 | Application framework, file-based routing, `adapter-static` prerender. Orrery ADR-012. |
| **Svelte** | ^5.55.6 | Compile-time reactivity; no virtual DOM to reconcile against a Three.js loop (Orrery ADR-012). |
| **TypeScript** | 6.0.3 | Type safety for decompression modules is non-negotiable. |
| **Vite** | 8.1.7 | Dev server and build; used by SvelteKit. |
| **@sveltejs/adapter-static** | ^3.0.10 | Static prerender for content pages. |
| **@vite-pwa/sveltekit** | ^1.1.0 | Service worker, as in Orrery ADR-029. |

This reverses the v0.2 React lock. Its stated reason, "consistent
with orrery", no longer holds: Orrery moved to SvelteKit. Tailwind
is dropped for the same reason: Orrery has no Tailwind dependency
and styles with plain CSS files built on a token file
(`src/lib/styles/tokens.css`), which fits the depth-gradient token
system (§6.1).

Alternatives rejected: React with R3F (the v0.2 choice; no longer
consistent with Orrery, and Orrery ADR-012 records the Three.js
reconciliation argument against it), Next.js (SSR overhead, no
benefit for a prerendered site).

### 2.2 3D and visualisation layer

| Technology | Purpose | Mark |
|-----------|--------|------|
| **Globe and explorer engine**: CesiumJS (ADR-001, 2026-12-23) | The globe and the seafloor and water explorer. Chosen by the owner after prototype 01; no Cesium ion. Svelte owns the shell, the engine owns the canvas (Orrery ADR-012). | ✅ LOCKED |
| **Three.js** (Orrery pin 0.185.1) | Was LOCKED for the globe; unlocked (owner, 2026-12-22) in favour of an engine built for terrain. Candidate for smaller scenes (depth-zone cross-sections, the dive transition, later models). | 🔶 PROPOSED |
| **Custom GLSL shaders** | Depth gradient, bioluminescence. The current particle system is 🔶 PROPOSED: prototype 01 built it on the CPU (§3.3); a GPU path is open | 🔶 PROPOSED |
| **MapLibre GL JS + deck.gl** | One candidate for 2D analytical maps with a time scrubber, as in the OceanCanvas gallery (OceanCanvas ADR-009). Dropped from the explorer (ADR-001); for 2D maps it is one option in OQ-34 | 🔶 PROPOSED (OQ-34) |
| **D3.js** | Custom scientific charts | 🔶 PROPOSED |

React Three Fiber and `@react-three/drei` are dropped with React.
Recharts is dropped (React library). Orrery's dependency list has no
charting library, so the chart choice for the Science surface and
the Pulse surface is decided in the prototype. D3 is carried from
v0.2; OceanCanvas also has an ADR for Observable Plot (its
ADR-010), which is the alternative to weigh.

CesiumJS renders the globe and the explorer (ADR-001).

The seafloor and water explorer is built from data tiles (§19A).
Real 3D models go through the asset pipeline in §19.1 to §19.5: wrecks
and reefs at places of interest (owner, 2026-12-24), vessels, habitats and
animals after. V1 shows the wrecks, reefs and vents that have entries; the
models come after V1, each when its source and licence are read (D29).

### 2.3 Build and tooling 🔶 PROPOSED

| Tool | Purpose | Orrery pin |
|-----|--------|-----------|
| **ESLint + Prettier** | Code quality, enforced in CI | ESLint ^10.7.0, Prettier ^3.9.4 |
| **Vitest** | Unit tests; required for decompression modules | ^5.0.5 |
| **Playwright** | E2E tests for critical UI paths | 1.64.0 |
| **svelte-check** | Type check of Svelte files | ^4.7.7 |

Decompression module unit tests are non-negotiable. Scientific
computation must be verified against known published dive profiles.
See §5.

### 2.4 State ✅ LOCKED

Zustand is dropped. State lives in Svelte 5 runes in `.svelte.ts`
modules (Orrery has e.g. `audio-state.svelte.ts`). Global display
modes that CSS must react to, such as the Science Lens, use the
attribute-on-`<html>` pattern of Orrery ADR-055 (it also keeps the
state SSR-safe under static prerender). The state shapes of v0.2
(§7.2) carry over as module interfaces.

---

## 3. Globe Architecture

### 3.1 Globe engine ✅ LOCKED (ADR-001)

> Unlocked (owner, 2026-12-22): the globe is also the way into the
> seafloor and water explorer (§19A), so the engine must stream
> terrain and let the camera go below the sea surface. Prototype 01
> compared CesiumJS and MapLibre GL JS; CesiumJS was chosen
> (ADR-001, 2026-12-23).

A globe with GEBCO terrain and a bathymetric texture. Orbit controls
for drag, zoom, tilt. Auto-rotation on load, stops on first
interaction. The globe module is lazy-loaded (§7.3).

```text
GlobeScene
  ├── CesiumJS globe (ADR-001)
  │     ├── BathymetricLayer (GEBCO tiles cut by the pipeline, served from Bathys)
  │     ├── AtmosphereShader (custom GLSL) 🔶 to be decided in the mock-up
  │     └── DepthGradientMaterial (custom GLSL) 🔶 to be decided in the mock-up
  ├── LayerManager            — every layer reads a route; protected areas are tiles
  │     ├── AnomalyLayer      (daily temperature anomaly, time scrubber)
  │     ├── EventLayer        (storm tracks from NOAA IBTrACS; terms to read)
  │     ├── ArgoLayer         (float positions)
  │     ├── MPALayer          (protected-area polygons)
  │     ├── BiodiversityLayer (species occurrence hotspots)
  │     ├── CurrentFlowLayer  (particle system, carried from v0.2)
  │     ├── DepthZoneLayer    (epipelagic/meso/bathy/abyssal/hadal)
  │     └── PlaceLayer        (sites, vents, trenches, regions)
  └── InteractionManager
        ├── MarkerRaycaster
        ├── PolygonRaycaster
        └── HighlightCard         (a press opens a card; its button opens the Atlas panel)
```

This list is the single list of globe layers; BA-02 §3 and BA-05
§6.2 describe the same set. Every layer comes from a route of the `ocean`
extension, a day's map as one data file coloured in the browser (D8, D95);
protected-area outlines are drawn into static tiles (D15, §3.5). A press on the Globe
opens a small card (name, one line, one picture) whose button opens the
Atlas panel over the Globe; there is no separate side panel (D17), and an
event's button opens its page (D6). Layers not shown in the tree: SeaTemperatureLayer (daily SST wash),
ChlorophyllLayer (NASA ocean colour, observed, for the surface;
Copernicus biogeochemistry for chlorophyll at depth in the explorer,
labelled as a model; owner, 2026-12-23; BA-03 §1.2, §1.4; after the
MVP sources; in V1 a global daily surface layer once its source's terms are
read, D30), SeaIceLayer (NSIDC sea-ice extent, with the time
scrubber; BA-03 §1.9), SeaLevelLayer (Copernicus sea-level anomaly,
with the time scrubber; BA-03 §1.2), HeatwaveLayer (marine heatwaves from OISST,
detected against 1982–2011 or 1991–2020 as the reader chooses, 1982–2011 by
default; D37, D59), BleachingAlertLayer (NOAA Coral Reef Watch alert levels,
its own 1985–1990 + 1993 baseline), DiveSiteLayer (Atlas dive sites), VesselLayer (research vessel
positions; 🔶 PROPOSED, its source is to verify, OQ-32).
Heatwaves and bleaching alerts are separate layers with separate
legends because their baselines differ (operator, 2026-12-22; BA-03
§1.11). A layer ships when its source has a
platform job; one with no source, or with unread terms, is absent from V1
until it has one (D19). Surface currents and chlorophyll are global daily
layers; the water column comes after V1 (D30). The bulk wreck and vent record
layers come after V1 too (D29).

Sea ice and sea level are Globe layers, not only charts in Pulse and
Science (owner, 2026-12-23, OQ-62). The list holds sixteen layers.

### 3.2 Bathymetric depth gradient 🔶 PROPOSED

The colours below are a starting point. They stay 🔶 PROPOSED until
design tokens exist, after the moodboard (BA-05 §2.1, §3).

| Depth | Colour |
|-------|--------|
| 0–200m (epipelagic) | Warm turquoise — #00B4D8 to #0077B6 |
| 200–1000m (mesopelagic) | Rich blue-green — #0077B6 to #023E8A |
| 1000–4000m (bathypelagic) | Deep indigo — #023E8A to #03045E |
| 4000–6000m (abyssal) | Near-black blue — #03045E to #010018 |
| 6000m+ (hadal) | True black — #010018 to #000000 |
| Land | Satellite imagery, fading to a muted tone below 35 km so the sea stays the subject |

### 3.3 Ocean current particle system 🔶 PROPOSED (rewritten from prototype 01)

The approach below is what prototype 01 built. It is not locked until
the V1 spike (§19A). In V1 surface currents are a global daily layer (D30),
a daily map served as a data file (D95); RFC-011 proposes that the map
colours the speed and draws no moving particles, so the particle system is not
in V1 as proposed.

1. The current field is packed Copernicus u/v grids (BA-03 §1.2),
   cut by the pipeline for one depth level and one day.
2. A CPU ring buffer advances the particle positions each frame; the
   particles are drawn as instanced trails in CesiumJS.
3. Particles have a lifetime: fade in, travel, fade out.
4. Gulf Stream, Humboldt, Antarctic Circumpolar, Indonesian
   Throughflow immediately legible.

The v0.2 plan (CMEMS WMS tiles and a GLSL vertex shader) is dropped.
Copernicus Marine is the explorer's source (owner decision D2, 2026-12-23, as amended on 2026-12-24; §19A). A platform job
fetches the grids and a route serves them to the layer (D8; the browser
never calls CMEMS directly, §4.1). Data fidelity is decided by prototype (OQ-01). Open:
whether a GPU path is needed on low-end phones.

### 3.4 Map engine for analytical views 🔶 PROPOSED

The globe is the entry experience. Views that need precise spatial
comparison and a time scrubber (anomaly maps, event density) may need
a 2D map. OQ-11 closed on the globe and explorer engine only
(ADR-001, CesiumJS); it did not decide the 2D analytical maps. That is
OQ-34: CesiumJS 2D or Columbus mode, MapLibre GL JS with deck.gl (as
the OceanCanvas gallery does with a 0.25° grid, OceanCanvas ADR-009),
or no 2D map in V1. The mock-up decides.

### 3.5 Protected-area polygon layer ✅ LOCKED

1. Protected-area geometry (WDPA) is ingested by the platform as
   `Place` records with geometry (§13.4), not processed in the web
   build.
2. The pipeline simplifies polygons (Douglas-Peucker) and publishes
   region tiles; the simplification tolerance is a tuning parameter
   (OQ-05).
3. The web app loads the tiles for the viewport as the user zooms
   and pans.
4. Colour-coded by IUCN category; the MPA Atlas effectiveness layer
   is an opacity modifier.

WDPA geometry is shown on the globe only, never in downloads, an API
or datasets, with the credit the provider requires (owner,
2026-12-23; BA-03 §2.1). Its terms bar redistribution and
sub-licensing, so the tiles carry the credit and offer no way to
fetch the shapes as data. This is the one exception to the rule that
every Globe layer comes from a route: the outlines are drawn into tiles and
the browser never receives the shapes, while a route gives the name and
category of the area under a click (D15; TA §contracts/route-table, route
14). The layer is absent until the provider's current terms are read in full
and the reading is written down (D51).

---

## 4. Data Layer Architecture

### 4.1 Data tiers ✅ LOCKED

| Tier | Content | Access pattern |
|------|---------|----------------|
| **Prerendered content** | Stories, Atlas pages, Science, glossary, curated entities | Built at deploy time from files authored in the web repository (owner, 2026-12-24) and a snapshot JSON exported from the platform (like `datasets.json`, which is generated from the platform's dataset records; owner, 2026-12-23, OQ-51), so CI does not need a running platform. No API call at runtime for the content. |
| **Platform API** | Today's anomalies, events, region time series, every Globe layer (a day's map as one data file; D8, D95), data panels of Atlas objects, evidence. Platform search over data-held places and events comes after V1 (D7) | Live calls from Bathys's own pages to the platform's read plane (§16). The API is the internal contract for those pages, not a public data service (owner, 2026-12-23). |
| **Tiles and images** | Bathymetry and protected-area tiles, rendered images | Rendered by the platform pipeline (§14.3); static files on the site's origin behind a content delivery network (owner, 2026-12-24); loaded on demand. A day's map is one data file from a route (D95; ADR-016). |
| **Platform jobs for reference APIs** | IUCN Red List status, WoRMS taxonomy (browser calls in v0.2) | Fetched by platform jobs (BA-03 §3.3, §3.4); the IUCN token stays server-side. The browser reads them through the platform API. |

Orrery's ADR-016 forbids any runtime fetch from a third party. Bathys
relaxes that rule to one exception: the browser calls its own origin,
where the site and the `ocean` routes are served (owner, 2026-12-24).
No third-party API is called from the browser. A video in a gallery plays
in an embedded player, which loads when the reader chooses it (owner,
2026-12-24).
The web app uses no browser storage at all, as Orrery does: no
cookies, no localStorage, no sessionStorage (✅ LOCKED, owner,
2026-12-23, OQ-18). The quality tier is detected again on each visit.
Rationale and alternatives are in §20.

### 4.2 Species data architecture ✅ LOCKED

```text
SpeciesCard component
  ├── StaticData (curated entity, prerendered, instant)
  ├── Occurrences (platform API: occurrence counts and map)
  ├── ConservationStatus (platform API; IUCN fetched by a platform job)
  └── TaxonomyTree (platform API; WoRMS fetched by a platform job)
```

In V1 species are curated cards only: a card for each species that a
feature article, a place or a story names, written and reviewed by the
recipe, with no on-demand long tail and no bulk cards (owner,
2026-12-24; ADR-011; OQ-46).

v0.2 loaded OBIS occurrences from the browser. OBIS occurrences are
now an ingested source (OceanCanvas already fetches them daily,
§14.1), so the card reads them from the platform. Occurrence records
are stored in Darwin Core, the vocabulary OBIS and GBIF use (owner,
2026-12-23, OQ-38). The export half of that decision is dropped:
Bathys exports no data (owner, 2026-12-23).

### 4.3 Image pipeline 🔶 PROPOSED

Cloudflare is the image CDN, as for Orrery (owner, 2026-12-23, OQ-45):
the pipeline produces sized WebP and AVIF files and Cloudflare serves
them. The section stays proposed until its alternatives are recorded
(§20).

Our own drawings, the owner's photographs and finished pictures we rendered
for a page are committed after their rights are checked, a render with its
sources credited; tile sets and data grids never are. Other people's pictures
are fetched by a separate command from their recorded source, checked against
a stored checksum and kept beside the repository (D24, D56; TA
§constraints/hermetic-build).

Build-time pipeline (same approach as Orrery):

1. Source images ingested from owner archive and licensed sources
2. Metadata extracted (photographer, license, source URL, date)
3. Resized to 400/800/1200/2400px, converted to WebP and AVIF with JPEG fallback
4. No watermark on any image; the credit line travels in the caption and the image metadata (owner, 2026-12-23, OQ-54)
5. Content-addressed filenames for cache-busting
6. Metadata JSON written — maps image IDs to paths and credit lines
7. Credits page generated from metadata JSON (§9)

---

## 5. Decompression Engine Architecture

The engine is client-side TypeScript and does not depend on the
platform. The operator's private dive app (Swift) is a reference for analysis
and test vectors; its code does not transfer, and its engine is
flagged unvalidated. The Lab's decompression simulator waits for the
validation of that engine; the Lab ships its other tools first (owner,
2026-12-23, OQ-13). The simulator and dive planning come after V1 (D4):
the Lab's tools in V1 are the ones the mock-up shows. In V1 its two
instruments, light and pressure at depth, sit in the science sections on light
and pressure; the top bar has no Lab item, and the Lab surface returns with the
simulator (D44).

### 5.1 Module structure ✅ LOCKED

```text
/src/deco/
  ├── constants/
  │     ├── buhlmann-zh16c.ts    — ZHL-16C coefficients (cited to Bühlmann 2002)
  │     ├── vpm-b.ts             — VPM-B parameters (cited to Yount 1986)
  │     └── rgbm.ts              — RGBM parameters (cited to Wienke 2002)
  ├── models/
  │     ├── buhlmann.ts          — ZHL-16C dissolved gas model
  │     ├── vpm-b.ts             — Varying permeability bubble model
  │     ├── rgbm.ts              — Reduced gradient bubble model
  │     └── haldane1908.ts       — Historical reference model (educational only)
  ├── freediving.ts
  ├── gases.ts
  ├── profile.ts
  ├── engine.ts
  └── __tests__/
        ├── buhlmann.test.ts
        ├── vpm-b.test.ts
        ├── gases.test.ts
        └── profile.test.ts
```

### 5.2 Bühlmann ZHL-16C implementation ✅ LOCKED

```typescript
// Haldane equation — exponential gas loading
function loadCompartment(
  currentPressure: number,
  alveolarPressure: number,
  halfTime: number,
  intervalMinutes: number
): number {
  return currentPressure +
    (alveolarPressure - currentPressure) *
    (1 - Math.pow(2, -intervalMinutes / halfTime));
}

// M-value ceiling — minimum safe depth for a compartment
function compartmentCeiling(
  compartmentPressure: number,
  a: number,
  b: number
): number {
  return (compartmentPressure - a) * b;
}
```

Unit tests validate against published profiles from Baker (1998) and PADI Technical Diving materials. Any deviation from published expected outputs fails the test suite.

### 5.3 Gas handling ✅ LOCKED

| Gas | Definition | Key constraint |
|-----|-----------|----------------|
| Air | 21% O₂, 79% N₂ | MOD: 56m (1.4 ppO₂) |
| Nitrox | 22–40% O₂, balance N₂ | MOD calculated per mix |
| Trimix | O₂ + He + N₂ (user defined) | Narcotic equivalent depth calculated |
| Heliox | O₂ + He, no N₂ | Extreme technical use |
| Pure O₂ | 100% O₂ | Deco gas only, max 6m |

No dive plan saving. Simulator is stateless by design. See BA-01 §The diver.

---

## 6. Visual Theme System Architecture

### 6.1 Depth-gradient multi-register system 🔶 PROPOSED (the register idea stays; the values wait for the tokens)

The hex values below are carried from v0.2. They are not final: BA-05 §3 settles colour after the moodboard, and the tokens replace these values. The accent values are superseded: the owner chose an amber accent and no turquoise in the interface (owner, 2026-12-24; UXS-002).

CSS custom property token system. Active register set at section level, cascades to all child components.

```css
[data-depth="surface"] {
  --color-bg-primary: #CAF0F8;
  --color-text-primary: #03045E;
  --color-accent: #00B4D8;
}
[data-depth="mesopelagic"] {
  --color-bg-primary: #023E8A;
  --color-text-primary: #90E0EF;
  --color-accent: #48CAE4;
  --biolum-color: rgba(0,255,200,0.1);
}
[data-depth="abyssal"] {
  --color-bg-primary: #010018;
  --color-text-primary: #90E0EF;
  --color-accent: #0096C7;
  --biolum-color: rgba(0,255,200,0.6);
}
```

Full token specification in BA-05.

Surface-to-register mapping (v0.2 mapped tabs; the surfaces are
defined in BA-02):

| Surface | Depth register | Mark |
|---------|---------------|------|
| Globe `/globe` | Register 1 by default; shifts from surface to abyssal as the camera goes down (BA-05 §2.1, §6.2) | 🔶 PROPOSED (carried from Tab 1) |
| Stories `/stories` | Register 2 (mesopelagic) by default; a collection may set its own, and Cousteau uses Register 5 (BA-05 §6.4) | 🔶 PROPOSED |
| Atlas `/atlas/{kind}/{id}` | follows the object's depth zone (carried from Tab 6 filter) | 🔶 PROPOSED |
| Science `/science` | mesopelagic (Register 2), deeper registers for deep content (BA-05 §2.1) | 🔶 PROPOSED (carried) |
| Lab `/lab` (after V1, D44) | epipelagic → bathypelagic (follows dive profile) | 🔶 PROPOSED (carried) |
| Pulse `/pulse` | Register 1 (BA-05 §6.3) | 🔶 PROPOSED |
| Data `/data` | Register 3 (BA-05 §6.8) | 🔶 PROPOSED |

### 6.2 Typography 🔶 PROPOSED (until the tokens exist)

| Use | Font | Weight |
|-----|------|--------|
| Display / Hero | Inter | 300 Light |
| Body | Inter | 400 Regular |
| Scientific data | JetBrains Mono | 400 |
| Section labels | Inter | 600 SemiBold + wide letter-spacing |

---

## 7. Application Architecture

### 7.1 Routing ✅ LOCKED

The six fixed tabs give way to surfaces built on the platform's
objects (brief decision, 2026-12-22). BA-02 defines each surface.

```text
/                      → Home
/globe                 → Globe
/pulse                 → Pulse (ocean today and this year; events)
/stories               → Stories
/atlas/{kind}/{id}     → Atlas (one page per entry, shown as the panel)
/atlas/{kind}/{id}/story → the entry's feature article
/science               → Science, with the Lab's two instruments (D44)
/lab                   → Lab (decompression simulator, physics), after V1 (D44)
/data                  → Sources and credits (sources, licences, links to providers, Credits, Library; MCP last, §16.2)
```

Atlas kinds: place, species, asset, mission, organization, person,
event (BA-00 §7, the owner's C5 of 2026-12-24); person and event have no
catalogue in V1 (D6). Home answers `/` and the Globe is at `/globe` (D2;
the mock-up's Home page is mockup plan C11). Every entry has its own
prerendered page, shown as the panel, and its feature article is at
`/atlas/{kind}/{id}/story` (D3). Deep links carry over
as Atlas paths: `/atlas/asset/calypso`, `/atlas/place/malpelo`,
`/atlas/species/architeuthis-dux`. Atlas ids for objects that exist
in the platform are the platform's stable ids, so a link survives a
re-ingest. For curated objects authored as files, the file's slug is the key
and the address, and stays so when the platform gives the object an id of its
own, which is stored beside the entry as a second key (D41).

Content routes (stories, Atlas pages for curated entities, Science)
are prerendered. Routes that depend on data that changes (Pulse,
event pages) fetch from the platform API at runtime. All events share one
prebuilt page filled in the browser, and each event has a share picture, so a
shared link previews properly (D33). Bathys's own extension makes the picture
and the preview tags, since the platform's share-card seam cannot (D79;
ADR-013; TA §contracts/event-share-picture). It is not built.

The Science page has seven openers: Light, Pressure, Temperature, Currents,
Chemistry, Life and Sound (D45, D58).

V1 search is a static index of the curated content, built with the site
(D7; TA §components/search-index). It is full text: every word of every article
and entry is searchable (D27). Search words are never sent anywhere (D50). Platform search over places and events
held as data follows after V1, when the platform can index an extension's
content. By a reading of the platform's code, not verified by a run, it has
no way in for an extension's own records. RFC-012 covers what each part
holds.

V1 is in English and has no language button; it appears when a first translated
language goes live (D1, D26). A language's address is `/{locale}/...`, with
English unprefixed (D52).

### 7.2 State management ✅ LOCKED

State uses Svelte runes (§2.4). The shapes below carry over from
v0.2 as module interfaces, with `activeTab` replaced by the route. Whether
the Science Lens is on also travels in the address, `lens=on` (D5; TA
§components/science-lens). The reader's choice of heatwave baseline travels
in the address too: Pulse, an event's page and the Globe's heatwave layer open
on 1982–2011, and the Globe follows a choice of 1991–2020 (D37, D59).

```typescript
interface GlobeState {
  activeLayer: LayerType[];
  viewportDepth: number;
  selectedFeature: Feature | null;
  timeCursor: Date;          // the scrubber, 2020 to today (D93)
}
interface DecoState {
  divePlan: DivePlan;
  gasMix: GasMix[];
  activeModel: DecoModel;
  tissueState: TissueState[];
  decoSchedule: DecoStop[];
}
interface UIState {
  activeScienceLens: boolean;
  depthRegister: DepthRegister;
}
```

### 7.3 Performance strategy 🔶 PROPOSED

| Concern | Mitigation |
|---------|----------|
| Globe initial load | Progressive tile loading, coarse-first |
| Current particle system | Configurable particle count, reduced on mobile. 🔶 PROPOSED: CPU ring buffer in prototype 01, a GPU path is open (§3.3) |
| ~15,000 MPA polygons | Pre-simplified, pre-tiled, loaded by viewport only |
| Species images | WebP with JPEG fallback, responsive sizes, lazy loading |
| Globe engine bundle | Dynamic import: the engine loads only on routes that show the globe or the explorer |
| Charts | Canvas-based for large datasets, SVG for small |
| Platform calls | Never block first paint; each panel shows prerendered content first and fills from the API |
| Platform unavailable | Prerendered surfaces still work; live panels show a stated "data unavailable" state. Every data block shows its state, current, late or unavailable (D35) |

---

## 8. Deployment Architecture 🔶 PROPOSED

v0.2 locked a static deployment on Cloudflare Pages. That no longer
holds: the web app needs the platform behind it.

| Component | Platform |
|-----------|----------|
| Web app | A container serving the `adapter-static` bundle with nginx (Orrery ADR-063) |
| Platform and extension | Platform containers with the `ocean` extension installed, one Postgres |
| Stack definition | One compose stack; the host is sized after requirements (§14.3.1) |
| Release | `stack/` in `chipi/bathys`: a lock file pinning the platform commit, the compose stack, stack tests (§13.1) |
| Deployment config | The existing private infrastructure repository |
| Tiles | Static files beside the site, on the same origin, served by the same web server (owner, 2026-12-24; §14.3) |
| Edge | A content delivery network in front of the origin, and only the `ocean` routes of the platform forwarded to the public (owner, 2026-12-24), with a limit per address (D13) |

Development runs on Bathys's own branches of the repositories it builds
on. A change to the platform goes through a GitHub issue and a review,
and Bathys then makes it (owner, 2026-12-24; RFC-016).

CI/CD: GitHub Actions. Vitest decompression module tests remain a
blocking deployment gate; the mobile Lighthouse score (§10.2)
remains the gating performance metric. The stack tests in
`stack/` gate a release.

Backup and restore testing is defined in the private infrastructure
repository at the first deployment. This repository records only that
a restore test passed, and when (owner, 2026-12-23, OQ-42).

`chipi/bathys` is public (operator decision 2026-12-22; public since 2026-12-22): its code, docs and
ADRs are open. Bathys publishes no provider data through an API or
dataset releases (owner, 2026-12-23; §16). Only the deployment config
in the private infrastructure repository is private.

---

## 9. Credits & Attribution Architecture ✅ LOCKED

Curated attribution stays as structured JSON in the web repo:

```text
/src/data/credits/
  ├── institutions.json
  ├── papers.json
  ├── photography.json
  └── people.json

/src/data/credits/generated/   (exported from the platform at build time; not edited by hand)
  └── datasets.json
```

New in v0.3: the Credits and Library pages also render from the
platform. Datasets and their rights are platform records; cited papers and
reports are curated entries in `papers.json`, never ingested
content. The web build reads the platform records and merges them
with the curated JSON, curated entries winning on a conflict. A platform record that
lacks a rights statement renders as "rights to verify", never as
open. Full schema in BA-06, including evidence and provenance.

A Colophon page lists Bathys's own work and says that its illustrations
are generated (owner, 2026-12-24), once per section and with no briefs (D49).
The Library groups every source by kind; Credits lists pictures and datasets
with licence and credit (D47).

A picture, model or record licensed for non-commercial use is shown, marked
on its credit line and recorded, so all can be removed in one pass (D16). A
non-commercial video, and a picture whose licence forbids derivatives, are
shown like any other; a crop for layout is treated as display (D48).

Orrery's pattern is the model: a licence allowlist checked in the
build (Orrery ADR-047, `scripts/license-allowlist.ts`).

---

## 10. Browser Support, Performance & Project License

### 10.1 Browser support matrix 🔶 PROPOSED

Bathys requires WebGL 2.0, for the globe and the explorer.

| Browser | Minimum version |
|---------|----------------|
| Chrome / Chromium | 88+ |
| Firefox | 85+ |
| Safari | 15+ (WebGL 2.0 from Safari 15) |
| Edge | 88+ |
| Mobile Chrome (Android) | 88+ |
| Mobile Safari (iOS) | iOS 15+ |
| Samsung Internet | 14+ |

Decided (owner, 2026-12-23, OQ-35): CesiumJS 1.148 ships an ES2022
build, so the floors rise to browsers from about the last three years,
for example Safari 16.4+ and Chrome 110+. The build is not transpiled
for older browsers; they get the static fallback below. The exact
floors are checked against Cesium's build before the table is
rewritten, so the table above still shows the earlier floors and the
section stays 🔶 PROPOSED until then.

WebGL 2.0-incapable browsers get the 2D equivalent of every scene (BA-02 §9, BA-05 §10): `/globe` shows a static globe image, the layer list as text and links into Pulse, Stories and the Atlas, with a note that the 3D globe needs WebGL 2.0. Every other surface works without WebGL.

### 10.2 Performance budget ✅ LOCKED

Mobile is the primary performance target. Desktop is secondary.

| Metric | Mobile target | Desktop target | Critical threshold |
|--------|--------------|----------------|-------------------|
| First Contentful Paint | < 2s | < 1.5s | 4s |
| Time to Interactive | < 4s | < 3s | 6s |
| Globe initial render | < 3s (mid-range mobile) | < 2s | 5s |
| Lighthouse performance | ≥ 80 (mobile) | ≥ 85 | 70 |
| JS bundle (initial, gzipped) | < 150KB | < 150KB | 300KB |
| Globe module (lazy-loaded) | < 1.2MB 🔶 PROPOSED (a target to confirm; owner re-baseline, 2026-12-23) | same | 1.5MB (owner re-baseline) |
| Image load (hero, above fold) | < 1.5s on 4G | < 1s | 3s |
| Decompression calculation | < 100ms per update | < 100ms | 500ms |

Bathys is for everyone (owner, 2026-12-23): every result holds on all
current phones and browsers.

- **Gating device:** mid-range Android, Samsung Galaxy A54 class, in
  Chrome. A budget row that fails here fails.
- **Test matrix:** iPhone 15 Pro (Safari), an older iPhone (Safari),
  mid-range Android in Chrome and in Samsung Internet, Firefox, and on
  desktop Safari, Chrome and Edge.

Mobile Lighthouse score is the gating CI metric. The owner's iPhone
15 Pro is the real device. Until the first real app build, throttled
desktop Chrome stands in for the rest; at that build a paid
device-cloud session covers an older iPhone and a mid-range Android
(owner, 2026-12-23, OQ-56).

The globe module row was first set for Three.js (< 500 KB). The owner
re-baselined it on 2026-12-23 for CesiumJS: the globe module (main JS,
workers and assets fetched by the globe, gzipped) may be up to 1.5 MB,
lazy-loaded on globe routes only. The 1.5 MB is the critical threshold. The < 1.2 MB target is a proposal, so that the target and the threshold differ; shrinking the module stays a goal. The row
is not silently exceeded.

These numbers were set for the React build and have not been
measured on a SvelteKit build; the first scaffold re-baselines
them.

### 10.3 Project license 🔶 PROPOSED (the content licence is decided; the code licence waits for its rationale)

Codebase: **MIT License**. Covers the code and tooling: `ocean/`, `web/`, `stack/`, `scripts/` and `src/`.

Content: Bathys's own text, stories and illustrations, including the
documentation under `docs/`, are **CC BY 4.0** (owner, 2026-12-23,
OQ-19).

The owner's own photographs are under no open licence (D202). All rights are
reserved by the photographer; Bathys shows them with the photographer's
permission, which is for Bathys only. Each has its credit line.

Neither licence covers: the owner's own photographs, institutional photography (per institution terms), CC-licensed photography from others (per image terms; CC-BY-SA images keep their licence and are shown unmodified), scientific data (per dataset terms).

`LICENSE` at repo root for code. [`CONTENT-LICENSE.md`](https://github.com/chipi/bathys/blob/main/CONTENT-LICENSE.md) at repo root explains the content licensing separately and points to the Credits page for per-asset detail. Full provenance system in BA-06.

`chipi/bathys` is public under MIT for code (operator,
2026-12-22). Provider data keeps its own licence per source and is
not redistributed by Bathys (owner, 2026-12-23; BA-03 §0.2).

---

## 11. Open Questions

Every open question of the concept package is listed in §21, "Open
questions for Phase 2", with its context, its decider and its kind.
The v0.2 questions (OQ-01 to OQ-06) and the later ones (OQ-07 on) are
all there.

---

## 12. Internationalisation (i18n) ✅ LOCKED

### 12.1 Language targets ✅ LOCKED (operator, 2026-12-22)

**English only until Bathys is stable; then the orrery's set** (V1 goes
public in English, D1; "stable" is one month public with no change beyond
corrections, D52). The
set is exactly what the orrery's `messages/` folder holds (checked
2026-12-22), 14 locales:

`ar`, `de`, `en-US`, `es`, `fr`, `hi`, `it`, `ja`, `ko`, `nl`,
`pt-BR`, `ru`, `sr-Cyrl`, `zh-CN`

Translation happens at build time, through the owner's own translation
service with the glossary as fixed terms, and is disclosed (ADR-002).
What is translated, when, and how a page falls back is RFC-013.

v0.2's 26-language plan, with its ocean-rationale additions and
tiers, is withdrawn. Adding languages beyond the orrery's set is a
later decision. RTL (Arabic) is still built in from day one (§12.4),
so the switch from English to the full set needs no layout work.
This closes OQ-25.

### 12.2 i18n framework 🔶 PROPOSED

**Paraglide-js** (Inlang ecosystem) — consistent with the orrery
(`@inlang/paraglide-js` ^2.21.0 there). Same toolchain:
`project.inlang` + `messages/` folder structure. The React adapter
is gone: Paraglide 2 compiles through its Vite plugin
(`paraglideVitePlugin`, as in Orrery's `vite.config.ts`) and
Orrery keeps one shared options file for the plugin and the CLI
compile step (`scripts/paraglide-options.mjs`). Bathys copies that
arrangement.

### 12.3 Translation file structure 🔶 PROPOSED

```text
messages/
  en-US.json                       — the only file until Bathys is stable
  ar.json  de.json  es.json  fr.json  hi.json  it.json  ja.json
  ko.json  nl.json  pt-BR.json  ru.json  sr-Cyrl.json  zh-CN.json
                                   — added together, the orrery's set

project.inlang/settings.json
```

English is the source language. All others translate from English.

### 12.4 Script and layout requirements ✅ LOCKED

| Script family | Languages | Key requirement |
|--------------|-----------|----------------|
| Latin | en-US, es, fr, de, it, nl, pt-BR | Standard. |
| Cyrillic | ru, sr-Cyrl | Full Cyrillic range in the font, including Serbian forms. |
| Arabic | ar | **RTL layout required.** Full page layout mirrors. |
| CJK | zh-CN, ja, ko | CJK-compatible font stack. Different line break rules. |
| Devanagari | hi | Requires Devanagari font support. |

**RTL must be built in from day one** using CSS logical properties throughout:
`margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `border-inline-start`, `text-align: start`.

### 12.5 Scientific content translation 🔶 PROPOSED

**Translate:** UI chrome, navigation, explanatory prose, 101 cards, section headers.

**Names:** names of seas and common names of animals are translated where an
official one exists, with the scientific name always beside an animal (D53).

**Do not translate:** Scientific names, names of ships and expeditions (D53),
algorithm names (Bühlmann ZHL-16C, VPM-B, RGBM), institution abbreviations (MBARI, JAMSTEC), measurement values and units.

**Translate with care:** Depth zone names (use oceanographic standard per language). Decompression terminology (use diving federation standard per language). The name *Bathys* is not translated.

### 12.6 Translation completeness policy 🔶 PROPOSED

A language may go public before its text is reviewed, and each of its pages
says so (D53). None while Bathys is English only. When the orrery's set is added,
Bathys copies the orrery's own completeness rules rather than v0.2's
tiers.

---

## 13. Three Layers, Repo Layout and the Platform Data Model

### 13.1 Repositories ✅ LOCKED (operator, 2026-12-22)

| Repo | Holds |
|------|-------|
| `chipi/bathys` (public) | Concept documents and ADRs (`docs/`), the platform extension (`ocean/`, a Python package registered as a platform extension), the SvelteKit web app (`web/`, with the clickable mock-up in `web/mockup/`), `stack/` (a lock file pinning the platform commit, the compose stack and the stack tests), and `prototypes/` (throwaway prototypes kept as evidence for decisions, (owner, 2026-12-22)) |
| Private infrastructure repository (existing) | Deployment configuration. The only private part |

The folder names `ocean/`, `web/`, `stack/`, `prototypes/` and
`web/mockup/` are 🔶 PROPOSED.
Bathys depends on the public platform only. There is no
`bathys-integration` repo and no `bathys-ocean` repo. The `stack/`
pattern (a lock file, the compose stack, stack tests, no product
code) is the one the platform's own deployments use.

`chipi/oceancanvas` stays as it is (the art project). Its
ingestion code is copied without history into the `ocean` extension as the
start of the ingestion layer.

### 13.2 How the extension plugs in ✅ LOCKED

A package registers in the `podcast_scraper.extensions`
entry-point group and exposes one `EXTENSION` object (ADR-168).
The `ocean` extension does this through the same entry point.
An extension may carry: routers per serve plane, lifecycle and
server hooks, scheduled-job kinds, CLI subcommands, sign-in
providers, groupings, share-card extras and cache stats (ADR-168),
and since later ADRs corpus migrations (ADR-174) and a settings model (ADR-182). With
no extension installed the platform runs on its own, so Bathys
changes nothing for a platform without it.

Platform changes that Bathys needs (§13.5) are written as
ocean-neutral PRs and ADRs in `podcast_scraper`: they describe
observations, places and datasets and do not name Bathys. Each goes
through an issue and a review first (owner, 2026-12-24).

### 13.3 What the platform already stores

From `podcast_scraper` ontology v3 (`docs/architecture/corpus/ontology-v3.md`)
and ADR-169. Ontology v3 is **Proposed**, not accepted.

- Postgres 18 is the source of truth (ADR-169).
- Node kinds Bathys may reuse: `Person`, `Organization`, `Object`,
  `Topic`.
- `Place` is declared as a kind name and is **not emitted** in v3.
- No `Observation` or `Event` kind exists in the files read for
  this document.

The platform also stores a text corpus. Bathys does not use it and
ingests no text as content (§14.4).

### 13.4 Ocean objects on the platform ✅ LOCKED (extension tables), 🔶 PROPOSED (the mapping)

The platform's RFC-141 on non-text content types is accepted
(2026-12-23) and not built. Bathys reviewed it
(`docs/research/2026-12-23-rfc-141-review.md`). The `ocean` extension
keeps its data in its own tables, shaped to that design, while its
phases are unbuilt (owner, 2026-12-24; ADR-014). As the review records it, the
accepted design holds places and events as `object` entities and adds no
new entity kinds. Nothing in it has been run for Bathys.

| Bathys object | Platform representation | State today |
|---------------|------------------------|-------------|
| **Entity** (person, organization, research asset, species, mission) | Authored as files. `Person`, `Organization`, `Topic` or `Object` where they fit; species, research assets and missions have no named platform kind. | Partly exists. OQ-14. |
| **Place** (region, site, MPA, vent, trench) | Extension-owned table with geometry and an identifier scheme, via `Extension.database` (a `DbModule` with its own Alembic history, ADR-172; proven by prototype 02). | Platform `Place` declared, not emitted. Under RFC-141 an `object` entity (accepted, not built). |
| **Observation** (a measured value for a variable, at a time, over an area) | Extension-owned table: dataset, product version, variable, time, area, value or aggregate, via `Extension.database` (a `DbModule` with its own Alembic history, ADR-172; proven by prototype 02). | Does not exist in the platform. Designed in RFC-141 as data items with values in the type's table (accepted, not built). |
| **Event** (storm track, marine heatwave, bleaching alert), detected from data or taken from a structured feed | Extension-owned table: type, period, place, source, `verification_status` (confirmed, detected, retracted; BA-06 §3.11), links to evidence, via `Extension.database` (a `DbModule` with its own Alembic history, ADR-172; proven by prototype 02). | Does not exist in the platform. Under RFC-141 an `object` entity (accepted, not built). |
| **Cited source** (a paper or report cited in a method block, the Library, Appendix A) | Curated entry in `papers.json` in the web repo (§9). A reference with a DOI or URL, never ingested as content. | Exists as curated JSON. |

**Extension first, platform later** ✅ LOCKED (owner, 2026-12-24). The `ocean` extension owns
the Place, Observation, Event and their evidence tables through
`Extension.database` (a `DbModule` with its own Alembic history, ADR-172; proven by prototype 02), so no
part of V1 waits on the platform. The tables follow the columns of the
platform's RFC-141, so a later move onto its mechanism is a column
mapping that keeps ids. Platform content types are used where one fits
(owner, 2026-12-24); by two readings, not verified by a run, a new
content type needs a platform change. The platform takes a shape as an
ocean-neutral ADR if it wants it.

**Curated entities** ✅ LOCKED (files and import, owner, 2026-12-24;
ADR-013, ADR-004).
Curated content (missions, research assets, organizations, people,
species, places including dive sites; BA-03 §6) is authored as files in
the web repository, which is its source of truth, and reviewed by
commit. Pages are prerendered from those files. The `ocean` extension
imports them into tables so search and data panels can join a curated
object to events and observations; links between curated entries need no
table, because the build resolves them by id. 🔶 PROPOSED, to be settled
in RFC-004: the import runs one way, rows hold keys and not prose, it
reconciles in full and verifies, and it runs from the same commit as the
site build (path to build §3.3). The file's slug is the id and the address,
and a platform id is a second key beside it (D41).

Rules for the mapping:

- Ids of objects that exist in the platform are the platform's
  ids. A Bathys-only identifier scheme is added only for objects
  the platform has no kind for, and never contains the platform's
  repo name. A curated record keeps its file's slug as key and address when
  the platform gives it an id (D41).
- Every Observation and Event has at least one evidence record
  (§13.5). A record without evidence is not shown.
- Region-level observation series are stored in Postgres.
  Full-resolution grids are not (§14.3). Postgres stays until a
  benchmark shows region reads over the RFC targets at real volume;
  only then are ClickHouse or a lake query engine considered (owner,
  2026-12-23, OQ-08). No graph database is added (§1.2).

### 13.5 Evidence types ✅ LOCKED (the rule), 🔶 PROPOSED (the shapes)

The rule: every Observation and every Event has at least one
evidence record, and a record without evidence is not shown.
Curated content and stories cite their sources (BA-06). Two locator
shapes serve data.

| Evidence type | Locator | Used for | State |
|---------------|---------|----------|-------|
| **Observation** | Dataset, product version, variable, time and area | Measured values, anomalies, trends, and the heatwaves derived from them | New. Extension-owned first; the platform's dataset evidence (RFC-141) is accepted, not built. |
| **Record** | A structured source record: provider, record id, retrieval time, checksum of the raw file | Events and places taken from a structured feed (a storm-track feed, a protected-area list, an expedition log, a species or Red List register, vessel positions) | New. Extension-owned first. |

An evidence record also carries the retrieval time and a checksum
of the stored raw source (§14.3), so a displayed number can be
traced back to the file it came from.

The observation and record locators start in the `ocean` extension's own
evidence tables (§13.4, "extension first"). RFC-141 is the platform's
design for evidence on data and for places and events (accepted, not
built); it adds no `Observation` or `Event` entity kind, as the review
records. Changes beyond it follow from what ran, as ocean-neutral PRs
with an ADR to `podcast_scraper`.

---

## 14. Ingestion and Orchestration

### 14.1 Sources and the MVP rule 🔶 PROPOSED

Working code exists in OceanCanvas (`pipeline`, Python and Prefect)
for four sources: NOAA OISST (daily since 1981, 0.25°), Argo floats
and OBIS occurrences are fetched; GEBCO bathymetry is read from a
hand-placed subset file (`data/gebco/gebco_subset.nc`), not fetched. Fifteen more sources are
specified in OceanCanvas's OC-03 and `docs/data-sources.md`.

V1 is one release, built in three parts (D20); the sources belong to the
second, the data side. "This month in the ocean" carries six sources, each
shipping when its terms are read (D34, D19). The first source in each
slot is (BA-03 carries the full catalog and its per-source fields):

1. one temperature anomaly product with a named climatology
   (OISST `anom`, 1971–2000, always named; owner, 2026-12-23, OQ-10).
   Marine heatwaves are detected against two baselines the reader switches
   between, 1982–2011 and 1991–2020, with 1982–2011 the default (D37, D59);
2. one authoritative storm-track feed: NOAA IBTrACS (owner,
   2026-12-23, OQ-09; its terms are read before use, BA-03 §4.1);
3. one stable ocean-region geometry set.

Every source records its ingest mode (platform job, platform on
demand, build-time), cadence, status (live in OceanCanvas, specced,
new), redistribution (what may be shown and the credit: yes,
conditional, no, to verify; owner, 2026-12-23) and the object types it
produces (Observation, Place, Event, Entity).
Redistribution is "to verify" until the provider's terms are read;
it is never inferred.

Six ocean-specific structured sources join the catalog in v0.4. All
are public. BA-03 has an entry for each; access, licence and
redistribution stay "to verify" unless BA-03 records that the terms
were read.

| Source | Gives | Open question |
|--------|-------|---------------|
| Expeditions: NOAA Ocean Exploration (*Okeanos Explorer*), Schmidt Ocean Institute (*Falkor (too)*), Ocean Exploration Trust (*Nautilus*) | Dive logs and highlights | OQ-28 |
| WoRMS new species | Species described this month | OQ-29 |
| IUCN Red List changes | Status changes for marine species | OQ-30 |
| WDPA changes | New or changed protected areas (30x30 progress) | OQ-31 |
| NOAA Coral Reef Watch | Bleaching alerts and outlooks; storage in §14.3.2 | none new |
| Research vessel positions | Where the major research ships are now | OQ-32 |

### 14.2 Orchestration 🔶 PROPOSED (from the advisor review; operator set back to proposed, 2026-12-22)

Ingestion jobs run on the platform scheduler as extension job kinds
(`Extension.job_kinds`, ADR-168; `src/podcast_scraper/extensions.py`).
**No Prefect.** OceanCanvas chose Prefect for a six-task daily flow
(its ADR-001), which brings a Prefect server with its own database.
Bathys keeps one orchestrator and one database: the OceanCanvas task
functions are lifted out of their Prefect decorators and run as job
kinds. The jobs are the platform's job definitions and write its run records
(D54), and the platform's own worker runs them once its data jobs are on the
branch Bathys is pinned to (D77; ADR-014). Until then nothing is scheduled: the
jobs are run by hand (D80).

The platform's RFC-141 designs a worker process, a job declaration and
run records, which answer most of the question; it is accepted and not
built at the pinned commit, and its data jobs are being built (D77). A
scheduled extension job does not run in the public process today (run, step 7
of RFC-017).

Every job:

- is idempotent on re-run for the same source and period;
- writes the raw file first, then derived records;
- records a run, its source versions and its outcome where the
  platform's job and run records can see them (§18).

Prototype 02 found two gaps in the platform's seams (read from code,
not tested on a deployment shape):

- The cron scheduler starts only with `--enable-jobs-api`, which also
  mounts the privileged jobs routes. A public deployment forces that
  flag off, so a scheduled extension job cannot run inside the public
  app-only process.
- A job runner gets `(name, corpus_root, app)` only: no run record, no
  retry, no status. A failure shows only in the log.

Nothing is scheduled until the platform's data jobs land; until then the jobs
are run by hand, and no process of ours triggers them (D77, D80; ADR-014). The
owner's direction is the platform's own worker. RFC-001 carries what is left open,
among it how a run by hand is recorded once Bathys's wrapper is deleted.
The platform requirement is R7 in
`docs/research/findings/2026-12-23-platform-data-types-requirements.md`.

### 14.3 Storage layers ✅ LOCKED (raw files, Postgres), 🔶 PROPOSED (grids)

| Layer | Content | Rule |
|-------|---------|------|
| Raw sources | NetCDF, JSON, HTML as fetched | Immutable, checksummed, on disk or object storage. Everything can be rebuilt from them. (OceanCanvas ADR-004: raw files are regenerable and not in git.) |
| Postgres | Entities, events, evidence, region-level observation series, aggregates and anomalies. Region means are area-weighted (cosine of latitude), ocean pixels only (owner, 2026-12-23, OQ-36) | Source of truth (ADR-169). |
| Rendered rasters and tiles | Map images and tiles derived from grids | Rebuilt from raw sources. Ground and protected-area tiles are static files on the site's origin, behind a content delivery network (✅ LOCKED, owner, 2026-12-24; ADR-016; D15). A day's map is one data file written by the daily job and served by a route; no picture tiles are made per day (D95). |

Full-resolution grids stay as files. The pipeline stores raw grids,
derives region aggregates and anomalies into Postgres, and renders
tiles or images for the web app. This replaces OceanCanvas's
"no database" decision (its ADR-005) for the Bathys deployment: the
platform's Postgres holds application data, and the raw files remain
the rebuild path.

Ground and protected-area tiles are served by the web server that serves
the site, as plain files under a versioned path with long-lived cache headers (owner, 2026-12-24;
ADR-016, RFC-011). Prototype 01's served tiles for the globe and 29 regions are
4.9 GB.

#### 14.3.1 Storage calculation: sea surface temperature (first source)

Calculated 2026-12-22 for OISST v2.1, the first source (brief §13).
Measured: one global day from NCEI's archive
(`oisst-avhrr-v02r01.YYYYMMDD.nc`) is **1.55 MB** (1,547,778 bytes;
compressed NetCDF-4 with `sst`, `anom`, `err`, `ice`). The same day
from ERDDAP as `.nc` (`sst` and `anom` only, global) is **8.3 MB**,
uncompressed. The record runs from 1981-09-01: **16,549 days** to
2026-12-22. Grid: 1440 × 720 = 1,036,800 cells, about 695,000 ocean
cells (assumed two-thirds; to be counted from the land mask).

| Store | What | Size, 1981 to 2026 | Growth | Basis |
|-------|------|--------------------|--------|-------|
| **Raw archive** | NCEI daily files, unchanged, with sha256 | **25.6 GB** | 0.57 GB/year | Measured file size × days |
| ERDDAP copies instead | Uncompressed `.nc` | 137.5 GB | 3 GB/year | Measured; **not used**: fetch the NCEI files, not ERDDAP subsets |
| **Postgres, named regions** | Daily mean, min, max, mean and max anomaly, coverage per region (~100 seas, Marine Regions/IHO) | **1.7 M rows, ~0.2 GB** | ~4 MB/year | ~120 B/row with index (estimate) |
| **Postgres, 5° grid** | The same statistics per 5° ocean cell (~2,000 cells; 2,028 measured in prototype 02) | **28 M rows, ~3.4 GB** | ~75 MB/year | Same estimate |
| Postgres, 1° grid | Per 1° ocean cell (~42,000) | 695 M rows, ~83 GB | 1.8 GB/year | **Not stored in Postgres** |
| Postgres, full grid | Per 0.25° cell | 11.5 B rows | — | **Never** |
| **Daily textures** | One global anomaly image per day for the globe (and one SST image) | **3–10 GB** per variable | 0.07–0.2 GB/year | 0.2–0.6 MB per image, an estimate to measure when the job first runs |
| Analysis cube (later) | `anom` as int16 (0.01 °C steps), ocean cells, chunked (Zarr or Parquet), read with DuckDB | ~23 GB raw, ~12 GB compressed | ~0.25 GB/year | Computed; only if finer-than-5° series are needed |

**Recommendation** 🔶 PROPOSED

1. Keep the **NCEI native daily files** as the raw store (25.6 GB for
   the full record). They are the rebuild path and the evidence: each
   observation's evidence names the file and its sha256.
2. Put **named regions and the 5° grid** in Postgres (~3.6 GB). That
   serves the Atlas region pages, Pulse numbers and region time
   series. Finer than 5° stays out of Postgres.
3. Write **the day's anomaly and SST map** as one data file per day, coloured
   in the browser and served by a route (D95; RFC-011 §3). The 6–20 GB above
   was estimated for one image per variable and day, not for such a file.
4. Add the compressed **analysis cube** only when a feature needs
   point-level or 1° series; until then the raw files answer those
   questions in batch.

V1 loads the days from 2020 only (D93), so the table's sizes are those of the
whole record, which is V2.

Total for the full record: **about 35–50 GB**, growing about
1 GB a year. There is no target server yet (operator, 2026-12-22):
the environment is sized once the solution and its requirements
exist, from these storage rows.

**Backfill:** V1 is an MVP on real data from 2020: those days are loaded once
before release, and a day is added each day after it (D93, which replaces D31's
whole record since 1981 for V1; the long record is V2). The heatwave baseline
years are fetched once and reduced to the thresholds (D94). The server keeps
the raw daily files from 1 January 2016, and a comparison record of 1982 to
2019 is kept (decided on 30 December 2026; RFC-003 §4). For scale,
365 days are ~0.6 GB raw, ~657,000 Postgres rows for the 5° grid and regions
(~1,800 rows a day), about 80 MB, and 365 map files. The other layers are
loaded from 2020 too, and heatwaves are detected from 2020; how far back either
goes in V2 is open (O96, O97). The load runs once the
daily job works, as a background job
with OceanCanvas's skip-existing and backoff logic (`backfill.py`,
`tasks/fetch.py`). The fetch itself is new code: OceanCanvas reads
`sst` only, cropped to a North Atlantic processing region, from
ERDDAP; Bathys reads global `sst` and `anom` from NCEI's files. What
carries over is retry and backoff, processing and rendering.

**Preliminary and final files (checked 2026-12-22).** NCEI first posts
a day as `oisst-avhrr-v02r01.YYYYMMDD_preliminary.nc` and later
replaces it with the final `oisst-avhrr-v02r01.YYYYMMDD.nc`. On
2026-12-22 the December directory held final files for the 1st to the
5th and preliminary files for the 6th to the 20th: about a two-day lag
for preliminary data and about two and a half weeks for final. So:

- each raw file is stored under its own name with its sha256; a
  preliminary file is never overwritten, the final file is stored
  beside it;
- every observation and evidence record carries `product_state`
  (`preliminary` or `final`) and names the file it came from;
- a daily job re-checks the last 30 days and, when a final file
  appears, recomputes that day's aggregates and textures and marks
  the preliminary records superseded;
- Pulse and the Globe show "preliminary" on any number from a
  preliminary file (BA-05 freshness stamp).

#### 14.3.2 Storage calculation: NOAA Coral Reef Watch (second source)

Measured 2026-12-22: one day (2026-12-20) of each Version 3.1 5 km
daily product, downloaded from NOAA STAR. The newest day (2026-12-21)
was not yet posted at 08:00 UTC; files appear about 14:30 UTC the
next day.

| Product (file) | One day, 2026 | Notes |
|----------------|---------------|-------|
| DHW (`ct5km_dhw_v3.1_YYYYMMDD.nc`) | 4,595,209 B (4.6 MB) | 1.4 MB in 1985, 4.0 MB in 2005 (listing sizes): files grow with the stress they record |
| Bleaching Alert Area (`ct5km_baa_…`) | 687,002 B (0.69 MB) | |
| HotSpot (`ct5km_hs_…`) | 11,500,989 B (11.5 MB) | |
| SST anomaly (`ct5km_ssta_…`) | 11,114,491 B (11.1 MB) | |
| SST (`coraltemp_v3.1_…`) | ~11 MB | listing size, not downloaded |
| **All five** | **~38.9 MB/day** | |

The DHW record starts 1985-03-25: **15,246 days** to 2026-12-20.

| Option | Size | Basis |
|--------|------|-------|
| All five products, full record | ~590 GB | 38.9 MB × 15,246; upper bound (older files are smaller) |
| DHW + alert area, full record, raw files | **~53–81 GB** | 3.5–5.3 MB/day × 15,246 |
| All five, last 90 days (global texture window) | ~3.5 GB | 38.9 MB × 90 |
| DHW + alert area, last 90 days | ~0.5 GB | 5.3 MB × 90 |
| Reef-pixel series, full record | not yet known | needs the reef pixel count from CRW's mask or the Allen Coral Atlas |

The earlier "over 2 TB" guess (brief §17) was too high: the full
record of all five products is about 0.6 TB, and the two products the
Bleaching Alerts layer needs are under 0.1 TB.

**Layout (operator decision 2026-12-22, applied)** 🔶 PROPOSED shapes:

1. Reef pixels, full record, for DHW and alert level, stored as
   compressed arrays (one file per year or per region), **not one
   Postgres row per pixel per day**: even 20,000 reef pixels over
   15,246 days would be about 300 M rows.
2. Postgres holds per-reef-region daily aggregates (max DHW, highest
   alert level, share of pixels at each level), like OISST's regions.
3. The full raw DHW and alert-area daily files (~53–81 GB) are kept
   as the rebuild path and evidence, as OISST's are (operator,
   2026-12-22). The Globe texture is rendered from them. HotSpot,
   SST anomaly and CoralTemp SST files are not kept.

**Not calculated yet:** Argo profiles, OBIS occurrences, protected-area
geometry, expedition logs, new-species and Red List changes, vessel
positions, 3D assets and backups. Each gets a row here
when its job is built. Postgres row sizes and texture sizes above are
estimates until the first job measures them.

### 14.4 Text corpus ⏸ REMOVED in v0.4

Removed in v0.4. Bathys ingests no papers, reports, news or podcasts
as content. Papers and reports appear only as cited sources (§9,
§13.4). The number stays so references hold.

---

## 15. Enrichment

The `ocean` extension adds the ocean enrichers through the platform's
enrichment framework (ADR-168 decision 5): heatwave detection
and region aggregates, all computed from
observation series.

Derivations from numbers (anomalies, aggregates, heatwave
detection) are computed by code with the climatology and method
recorded on the record. They do not use an LLM. 🔶 PROPOSED.

Structured records from the expedition, WoRMS, Red List and WDPA sources
(§14.1) go through no text stage: no enrichment and no LLM. Their short
text (a cruise summary, a species description) is stored and searchable,
and each item links to places and species in the graph (owner decision
D1, 2026-12-23). 🔶 PROPOSED until the content-model RFC.

---

## 16. App API and MCP

Bathys is not an API hub (owner, 2026-12-23). It redistributes no
provider data: there is no public data API and there are no dataset
downloads. Providers stay the source, and the Sources and credits
page links to each provider's own download (BA-02 §9). The reasons
and the alternatives the owner rejected are in §20.

### 16.1 App API ✅ LOCKED (surface), 🔶 PROPOSED (access rules)

The API is the internal contract between the platform and Bathys's
own pages (owner, 2026-12-23). It is not documented or supported for
other callers. The web app reads through the platform's read-only
plane. ADR-116 splits the backend by privilege: the internet-facing
`public-api` serves read `/api/*` and `/api/app/*` with no Docker
socket and no provider keys, and can only enqueue privileged jobs;
pipeline execution sits behind an internal-only `control-api`. Bathys
uses `public-api` for reads only. The `ocean` extension mounts its
routes on the platform's serve planes through the extension (§13.2).
In its public posture the platform itself serves only health, version
and account routes on that plane, so every content route Bathys calls is
one the extension adds (a reading of its code, not verified by a run).
The edge forwards only the `ocean` routes, and there are no accounts
(owner, 2026-12-24). The route table is TA §contracts.

The routes cannot be made private: what a page can fetch, a script can
fetch. The API is limited by design (D13): no cross-origin access, every
route capped by window and count, no route that returns everything, data
whose licence forbids passing it on never returned raw, cached answers and
a limit per address at the edge. V1 has no token and no bot challenge.

For graph-shaped reads the platform has a proposed graph API
(ADR-183, Proposed): a structured query and named presets, all
returning one `graph-slice/1` shape. Bathys does not depend on it
until it is accepted.

Today only Bathys's own pages call the API; whether anyone else may is
open, to be decided later (OQ-15, §21.2). Routes that serve third-party series carry no promise to
outside callers; the contract (RFC-002) covers what the pages need,
with caps and versioning for Bathys's own use.

### 16.2 MCP server ⏸ DEFERRED to the end (operator, 2026-12-22)

MCP comes last: it waits until the platform's MCP server and tools move
to the public platform, and the mock-up does not show it, so it is
outside V1 (owner, 2026-12-24). The platform maintainers
assessed that move on 2026-12-22: doable, medium to large, RFC
first. The server's auth would get a verifier hook, and tools a
registration seam an extension can use. Bathys then designs its own
tools on that seam. The Orrery MCP server (64 physics tools, Orrery
ADR-094) is an example of the pattern (OQ-16).

MCP explains; it does not export (owner, 2026-12-23). Its tools
answer questions about stories, places and results with citations
and links to the provider. They do not hand out provider data in
bulk. Who may call it is decided with it (OQ-17), within that rule.

### 16.3 Dataset releases ⏸ REMOVED (owner, 2026-12-23)

Periodic dataset releases are not built. They would have made Bathys
a redistributor, with a licence check on every source and every
version. The section keeps its number; OQ-20 is closed (§21.4).

---

## 17. LLM Enrichment Rules ⏸ REMOVED in v0.4

Removed in v0.4. No claim or entity extraction and no machine-made
claims. Machine translation and drafted text are allowed and disclosed
(ADR-002, owner, 2026-12-24). Two rules hold without it: numbers come from data by
code (§15), and a correction is shown, not silently replaced
(BA-06). The number stays so references hold.

---

## 18. Observability 🔶 PROPOSED

Deployment observability (metrics, logs, traces, errors and alerts
for the running stack) is set up with the deployment in the private
infrastructure repository,
not here. This section covers what Bathys itself must provide.

| Concern | Tool | Source |
|---------|------|--------|
| Web app errors | Sentry SDK, errors only, env-var-gated, no committed DSN, `sendDefaultPii: false` | Orrery ADR-067 (the staging parts are retired, per its own header) |
| Web app analytics | Self-hosted Umami, env-var-gated, no session replay | Orrery ADR-081, ADR-093 |
| Deploy and ingestion health | The platform's job and run records | Platform |

Additions for ingestion: each job run records its source, period,
records written and outcome, and a missed or failed run on the
Pulse surface's sources is visible to the operator before it is
visible to readers. The web app shows each live panel's data
freshness (retrieval time of its newest source).

---

## 19. 3D Models and Textures 🔶 PROPOSED

> Owner decision, 2026-12-22: 3D in Bathys is first the seafloor and
> water explorer: GEBCO terrain for the whole ocean, with temperature
> and currents at depth, zoomable from the globe down into the sea.
> Models of wrecks and chosen sites come later, as enrichment of chosen
> locations; animal models after those, not in the first mock-up.
> §19A covers the
> explorer; §19.1 to §19.5 cover the models.
>
> Owner decision, 2026-12-24: wrecks and reefs appear as 3D models on
> the Globe from the start, as the deepest tiers of a place of interest
> (BA-02 §9, RFC-010). Exploring the terrain stays the main 3D.
> V1 shows the wrecks, reefs and vents that have entries; walk-around models
> and the bulk record layers come after V1 (D29).

Bathys is graphically intense by design (BA-01, BA-02 §9 "3D
scenes"). This is where it departs from the orrery: the orrery builds
its 3D craft from code (Orrery ADR-040: a code-built diagrammatic ISS
from Three.js primitives, "no Node-side GLTF export", with NASA GLB
references kept for a later swap) and delivers raster assets as WebP
(Orrery ADR-079). Bathys needs real models, so it needs a pipeline
the orrery does not have.

### 19A Seafloor and water explorer 🔶 PROPOSED

The owner put this explorer, with Copernicus water, in V1 (2026-12-24), built in its third part, the Globe (D20), which amends decision D2 of 2026-12-23 that made it slice 2 after the data path. The water column has since moved after V1; surface currents and chlorophyll are in V1 as global daily layers once their terms are read (D30).

| Part | Proposal | Decided by |
|------|----------|------------|
| Engine | CesiumJS (ADR-001) | Decided 2026-12-23 |
| Seafloor | GEBCO grid (BA-03 §1.1) for the globe; EMODnet Bathymetry DTM 2024 (BA-03 §1.12) where it is finer (prototype 01: Adriatic, Azores, Gibraltar, Dogger). Cut into terrain tiles by a platform job and served as static files from Bathys's origin | — |
| Terrain tile format | Prototype 01 used Terrarium 65x65 heightmap PNGs through `CustomHeightmapTerrainProvider`. V1 candidates: quantized-mesh (needs a tiler, a new dependency to approve) or in-browser meshing (cesium-martini) (OQ-33) | A V1 spike |
| Measured vs estimated | GEBCO's TID grid marks cells as measured or interpolated; the explorer shows the difference | Prototype 01, BA-05 §5.3 |
| Vertical exaggeration | Needed: a 4 km ridge is invisible at true scale on the globe. Tested at 1×, 5× and 20×; the factor in use is always shown | Prototype 01, BA-05 §5.3 |
| Water column | Copernicus Marine physics (BA-03 §1.2): temperature, salinity, currents on 50 levels. Shown three ways in the prototype: a depth slice with a slider and current particles; a vertical curtain (cross-section) along a line; a true 3D volume as an experiment (owner, 2026-12-22) | Prototype 01 |
| Budgets | Tile MB per view, water-cut MB per place, engine bundle (§10.2): measured in prototype 01, then proposed here | Prototype 01 |

Data are content types too (owner, 2026-12-23): the platform evolves to
hold items that have no body text, and its RFC-141 for that is accepted
and not built. Until it is, the observations, places and events behind
the explorer live in the extension's tables (§13.4; owner, 2026-12-24).
Data tiles for the explorer stay files on the §14.3 rendered-tile path.

### 19.1 Formats

| Asset | Format | Note |
|-------|--------|------|
| Models | glTF 2.0 binary (`.glb`) | One file per object, named parts so a viewer can pick them (`userData` ids, as in Orrery ADR-041) |
| Geometry compression | Meshopt or Draco | Chosen in the prototype by decode cost on the target phones |
| Model textures | KTX2 (Basis Universal) | GPU-compressed; WebP fallback |
| Data textures | Tiles or images rendered by the platform pipeline (§14.3); a day's map is a data file the browser colours (D95) | Temperature, anomaly, chlorophyll, sea ice; one per date and variable |
| Terrain | Height tiles from bathymetry | GEBCO globally; higher-resolution surveys for featured sites |
| Reconstructions | Mesh or Gaussian splat from photogrammetry | Owner's dives; see §19.3 |

### 19.2 Levels of detail and budgets

Every model ships in at least two levels of detail: a light one that
loads with the page and a full one fetched on interaction. Scenes
load lazily, per route, like the globe module.

| Budget (proposed, mobile first) | Light LOD | Full LOD |
|------|-----------|----------|
| One model, compressed | ≤ 1 MB | ≤ 8 MB |
| One scene, total on first view | ≤ 3 MB | — |
| Texture size | 1K | 2K (4K desktop only) |

The numbers are starting proposals, to be measured on the §10.2
target devices before they are locked.

### 19.3 Sources of models

| Source | Status |
|--------|--------|
| Built for Bathys (modelled from drawings, plans and photographs) | Main path for vessels and habitats |
| Owner photogrammetry of wrecks and reefs, processed by the owner's Recce engine (Step 0, 5 of 12 prototypes proven) | Candidate; depends on Recce maturity |
| Institutional open 3D (agency and museum collections) | Candidate; rights to verify per model (BA-03). NOAA Ocean Exploration's published photogrammetry is treated as usable for this non-commercial work, credited to its creators, until NOAA is asked (owner, 2026-12-24) |
| Openly licensed community models | Candidate; licence per model (BA-06) |
| Procedural, from code (the orrery's way) | Fallback and for diagrammatic views (cutaways, scale lineups) |

Budget (owner, 2026-12-23, OQ-24): free and openly licensed models and
the owner's own photogrammetry only, until V1 ships. A commissioned
model gets a per-model quote when a story needs one.

No model enters the build without a provenance record (BA-06).

### 19.4 Pipeline

`scripts/models/` in the web repo: validate the provenance record,
optimise (`gltf-transform`: weld, simplify, compress), generate LODs,
convert textures to KTX2, content-hash file names, write a manifest
the scenes read. Runs in CI like the image pipeline; a model over
budget fails the build. `gltf-transform` is a new dependency and needs
approval when the pipeline is built.

### 19.5 Open questions

The open 3D asset questions (OQ-21, OQ-23), the terrain tile format
(OQ-33) and 2D maps (OQ-34) are listed in §21. High-resolution terrain
for 20 to 40 featured places (OQ-22) is decided in BA-02 §9.

---

## 20. Locked Decisions: Rationale and Alternatives

Every ✅ LOCKED decision of this document, with the reason it was made
and the options that were set aside. Each row restates what the
section already says; where a section gave no reason or no
alternatives, the decision is not in this table and was set back to
🔶 PROPOSED (listed below the table). When a Phase 2 ADR is written for
a row, the ADR carries the record from then on.

| Section | Decision | Rationale | Alternatives considered |
|---------|----------|-----------|-------------------------|
| §1.1 | Three layers (platform, `ocean` extension, web app) plus `stack/`; dependencies run one way | The platform runs unchanged with no extension installed (§13.2). One public repo depends on the public platform only (operator, 2026-12-22; §13.1) | Three separate private repos for web, extension and integration (the v0.3 layout, dropped 2026-12-22). A dependency on a private package (withdrawn, scope note) |
| §1.2 | Out of scope: accounts and sign-in, multi-tenancy, private data, paid tiers, watchlists, a graph database, Kubernetes; from v0.4 news, a text corpus, extracted claims; and from V1 a community layer (SDKs, contributions, moderation) and an error report (D9) | Bathys is public first, shows its sources and has no accounts (owner, 2026-12-24; BA-02 §1). The v0.4 exclusions follow the owner's scope note of 2026-12-22 | The v0.3 scope with news, incidents from text and a corpus: withdrawn, because it came from survey options and not from the owner (scope note). A community layer in V1 (owner, 2026-12-23, OQ-41): not built, and the "Spot an error?" report first kept is not in V1 either (D9); the example notebooks once planned on an open API are dropped with the API (§16) |
| §2.1 | SvelteKit (2 when locked, 3.7 since D89), Svelte 5, TypeScript, Vite, `adapter-static`, PWA plugin | Orrery moved to SvelteKit, so "consistent with orrery" now points there. Compile-time reactivity has no virtual DOM to reconcile against a 3D loop (Orrery ADR-012). Static prerender suits content pages | React with R3F (the v0.2 lock). Next.js (SSR overhead, no gain for a prerendered site). Tailwind (dropped with React; plain CSS on a token file) |
| §2.4, §7.2 | State in Svelte runes; display modes as an attribute on `<html>`; v0.2 state shapes kept as module interfaces | The pattern is Orrery's (ADR-055) and keeps state SSR-safe under static prerender. The route replaces `activeTab` (§7.1) | Zustand (v0.2; a React library). Tab state (replaced by routes) |
| §3.1 | CesiumJS renders the globe and the explorer | ADR-001: the camera goes below the sea natively, the later 3D models have a main path, and the owner used both prototypes | MapLibre GL JS (dropped from the explorer). Three.js (unlocked 2026-12-22 for an engine built for terrain, §2.2) |
| §3.1 | Sea ice (NSIDC extent) and sea level (Copernicus anomaly) are Globe layers with the time scrubber (owner, 2026-12-23, OQ-62) | BA-02 §3 already has the scrubber move sea ice, and the sources are in the catalogue (BA-03 §1.2, §1.9). A layer ships when its source has a platform job | Charts and textures in Pulse and Science only, with no Globe layer |
| §3.1 | Chlorophyll: NASA ocean colour for the surface, Copernicus biogeochemistry for depth in the explorer, labelled as a model (owner, 2026-12-23, OQ-55; depth after V1, D30) | The satellite product is an observation of the surface; the Copernicus product is a model that also gives values at depth, and prototype 01 used it | Copernicus biogeochemistry alone (the prototype's source). NASA ocean colour alone, which has no depth |
| §3.5 | Protected-area geometry is ingested by the platform as `Place` records, simplified and tiled by the pipeline, loaded by viewport | About 15,000 polygons need pre-simplified, pre-tiled, viewport-only loading (§7.3). The platform owns ingestion, so the web build does not | Processing WDPA in the web build (the v0.2 approach, replaced by a platform job; BA-03 §10) |
| §4.1 | Four data tiers; the browser calls its own origin and no third-party API | Orrery's ADR-016 forbids runtime third-party fetches; Bathys relaxes it to one exception because Pulse and the Globe need live data. Tokens such as the IUCN token stay server-side. CI needs no running platform | Browser calls to IUCN, WoRMS and OBIS (v0.2). Orrery's strict no-runtime-fetch rule (relaxed, as stated) |
| §4.1 | The web app uses no browser storage: no cookies, no localStorage, no sessionStorage; the quality tier is detected again on each visit (owner, 2026-12-23, OQ-18) | The owner chose to follow Orrery, which uses none (Orrery ADR-055). A browser-side tier is cheap to detect again each visit | sessionStorage or cookies, which v0.2 used to cache API responses |
| §4.2 | The species card reads occurrences, status and taxonomy from the platform | OBIS occurrences are now an ingested source, and IUCN and WoRMS are fetched by platform jobs (§4.1) | The browser loading OBIS directly (v0.2) |
| §4.1, §13.4 | Pages are prerendered from authored files, with an import into extension tables for search and joins (owner, 2026-12-24) | An open site has to be found and shared, so its pages do not wait on an API for their content, and they stay up when the API is down | Every page read from the API at run time: link previews and search engines cannot read it without a second server-made page |
| §13.4 | Data lives in `ocean` extension tables shaped to the platform's RFC-141 while its phases are unbuilt (owner, 2026-12-24) | The platform's design is accepted and not built, and extension tables work today (prototype 02) | Waiting for the platform to build it. New platform content types now, which need a platform change (a reading, not verified) |
| §14.3 | Tiles are static files on the site's origin behind a content delivery network (owner, 2026-12-24) | No new part and no new cost, the own-origin rule holds, and a delivery network goes in front of the origin without changing a path | A platform route (application workers serving 100,000 small files, one failure with the API). Object storage with its own network (a new service and cost, and another address). One archive per layer (a new reader and tool) |
| §5.1 | The decompression engine is client-side TypeScript, independent of the platform | The engine does not depend on the platform (§5); the simulator is stateless by design and saves no dive plan (§5.3, BA-01). The Lab's decompression simulator waits for the validation of the Abyss engine; the other Lab tools ship first (owner, 2026-12-23, OQ-13) | Reusing Abyss's Swift engine: its code does not transfer and the engine is flagged unvalidated (§5). Shipping the simulator before that validation |
| §5.2 | ZHL-16C by the Haldane equation with M-value ceilings, validated against published profiles | It is a published algorithm (Bühlmann 2002). Any deviation from Baker (1998) and PADI Technical Diving outputs fails the suite | None: a specification, not a choice. VPM-B, RGBM and Haldane 1908 are separate modules beside it (§5.1) |
| §5.3 | Gas definitions and limits as tabled | Standard gas definitions; the table states the 1.4 ppO₂ limit that sets MOD | None: a specification, not a choice |
| §7.1 | Surface routes, with Home at `/` and the Globe at `/globe` (D2), the Lab's after V1 (D44); a page per entry (D3); Atlas ids are the platform's stable ids | The surfaces are built on the platform's objects (brief decision, 2026-12-22). A stable id keeps a link alive after a re-ingest | The six fixed tabs of v0.2 |
| §9 | Curated attribution as JSON in the web repo; dataset and rights records from the platform; curated wins on conflict; a missing rights statement renders as "rights to verify" | Curated credits change rarely and are reviewed in pull requests. Dataset records are produced by ingestion. Rights are never assumed open (BA-06 §1, §2). The pattern is Orrery's (ADR-047) | All credit data hand-edited in the web repo, including `datasets.json` (v0.2) |
| §10.2 | Performance budget as the gate; gating device a mid-range Android phone (Galaxy A54 class) | Bathys is for everyone (owner, 2026-12-23); mobile is the primary target (OQ-02). The globe row was re-baselined for CesiumJS by the owner | Desktop-first targets (closed with OQ-02). The Three.js 500 KB globe budget (replaced after ADR-001) |
| §12.1 | English only until stable, then the orrery's 14 locales | Operator, 2026-12-22. The set is what Orrery's `messages/` folder holds, checked that day | The v0.2 plan of 26 languages with tiers (withdrawn) |
| §12.4 | RTL layout from day one, with CSS logical properties | The switch from English to the full set then needs no layout work (§12.1) | Adding RTL when Arabic ships (it would need layout work) |
| §13.1 | One public `chipi/bathys` repo; deployment config in the private infrastructure repository | Operator, 2026-12-22. Bathys depends on the public platform only. The `stack/` pattern is the one the platform's own deployments use | The v0.3 layout of three private repos (web, extension, integration) |
| §13.2 | The `ocean` extension registers through the platform's extension entry point (ADR-168) | With no extension the platform runs on its own, so Bathys changes nothing for a platform without it | Writing the ocean kinds into the platform first: the data path would wait on platform changes that are not accepted (advisor review of v0.3, `docs/research/2026-12-22-advisor-review-v0.3.md`; §13.4 "extension first") |
| §13.5 | Every Observation and Event has at least one evidence record; a record without evidence is not shown | A number must trace to its source (BA-06 §1). Measurements need a locator of dataset, version, variable, time and area, not a character range | The platform's text-span evidence only (grounding by character range): it does not fit a measured value (refocus brief §3) |
| §14.3 | Raw files are immutable and checksummed; Postgres is the source of truth for entities, events, evidence and region series | Everything can be rebuilt from the raw files (OceanCanvas ADR-004). Postgres is the platform's source of truth (ADR-169) | OceanCanvas's "no database" decision (its ADR-005), replaced for Bathys. A graph database (§1.2). ClickHouse or a lake query engine, considered only when a benchmark shows region reads over the RFC targets at real volume (owner, 2026-12-23, OQ-08) |
| §16.1 | The web app reads through the platform's public, read-only plane; the API is the internal contract for Bathys's own pages | ADR-116 splits `public-api` (reads; no Docker socket, no provider keys) from `control-api`; Bathys uses `public-api` for reads only | The platform's proposed graph API (ADR-183): no dependency until it is accepted |
| §16 | Bathys is not an API hub: no public data API, no dataset downloads, MCP explains and does not export; the Sources and credits page links to the providers (owner, 2026-12-23) | Providers stay the source, so every number can be traced to the party that owns it. Redistribution needs a licence check per source and per version, and several sources bar it (WDPA, Schmidt Ocean Institute, Global Fishing Watch, WoRMS images). Without redistribution the licence rules are simple: show with credit, never hand out | Our own derived numbers as small CSVs (rejected: even derived series inherit each input's terms and need a release process). A small public read API for our results (rejected: it creates support and licence duties for little use, and the pages already show the results) |

**Set back to 🔶 PROPOSED on 2026-12-23** because the document gave no
rationale or no alternatives. Each needs its reason from the owner (or
an ADR) before it is locked again:

| Section | Was locked | Missing |
|---------|-----------|---------|
| §2.3 Build and tooling | ESLint, Prettier, Vitest, Playwright, svelte-check | Alternatives. The pins are Orrery's. The rule that decompression modules have unit tests against published profiles stands as a constraint (§5.2) |
| §4.3 Image pipeline | Build-time image pipeline "as in Orrery", Cloudflare as the image CDN (owner, 2026-12-23, OQ-45) | Alternatives. The owner's answer names none |
| §6.1 table | Surface-to-register mapping for Globe, Science and Lab | Reason; the register system itself is 🔶 PROPOSED (§6.1) |
| §7.3 Performance strategy | The mitigation table | Alternatives; the table already carries a 🔶 PROPOSED row |
| §10.1 Browser support | The version floors | The exact numbers. The direction is decided (owner, 2026-12-23, OQ-35): raise the floors to about the last three years of browsers and give older ones the static fallback, with no transpiling. The numbers are checked against Cesium's build |
| §10.3 Project license | MIT for code; CC BY 4.0 for Bathys's own content (owner, 2026-12-23, OQ-19); the owner's photographs all rights reserved (D202) | Rationale and alternatives for MIT. The `LICENSE` file and `CONTENT-LICENSE.md` exist; the recorded reason for the code licence and the content-licence alternatives are missing |
| §12.2 i18n framework | Paraglide-js | Alternatives |
| §12.3 Translation file structure | The `messages/` layout | Alternatives |
| §12.5 Scientific content translation | What is and is not translated | Rationale and alternatives |

---

## 21. Open Questions for Phase 2

Status as of 2026-12-25: the owner's walk-through of 2026-12-23 (BA-00
§4) and the owner's answers D1 to D88,
as far as they close
or change a row. A row that one of
those answers closed says so, with its D number. Two points it leaves open are
not in the tables below: how far back currents, chlorophyll and the other
layers are loaded in V2 (O96), and whether V2 detects heatwaves back to 1982
(O97); V1 loads and detects from 2020 (D93). Nothing in §21.1 to §21.3 is
locked. This is the one list
of open questions for the whole package (BA-00 to BA-06); other
documents point here. Each question carries its context, its decider
and its kind:

- **Likely RFC:** real alternatives and trade-offs that need
  deliberation. The question becomes an RFC in Phase 2 and closes into
  one or more ADRs. The initial RFC backlog (`docs/adr/BA_TA.md`,
  §map) is derived from these rows.
- **Owner decision:** the owner chooses, with no deliberation document.
  The answer is recorded in the concept documents or in an ADR.
- **Prototype/measure:** a build or a measurement answers it. An ADR
  records the result.

Every question still open in §21.1 and §21.3 has a "Closes at" entry:
the RFC, build step or test that settles it. TA §map lists the
RFC numbers; RFC-005 is not used. "RFC-141" in this section is
the platform's own RFC. V1 is one release built in
three parts after the spike (D20; TA §map), so a closing point names a part
or a test, not a slice. A
closing point marked "mock-up" is the clickable mock-up in
`web/mockup/`.

### 21.1 Likely RFC

| ID | Question and context | Decider | Closes at | Raised in |
|----|---------------------|---------|-----------|-----------|
| OQ-07 | Orchestration. Ingestion jobs run on the platform scheduler as extension job kinds, with no Prefect (§14.2, proposed; set back to proposed by the operator 2026-12-22). Prototype 02 found two gaps: the cron scheduler starts only with the jobs API flag that a public deployment forces off, and a job runner gets no run record. RFC-141 designs a worker, a job declaration and run records, accepted and not built. Closed by D54: the jobs are the platform's job definitions. Run at the spike (RFC-017, step 7): the platform's run table holds a row for an extension's job only because a wrapper of Bathys's own calls the platform's function. The platform is building its data jobs (D77), and until they land nothing is scheduled and jobs run by hand (D80) | An RFC, then an ADR | RFC-001 | §14.2, BA-03 §10 |
| OQ-14 | How species, research assets and missions map onto platform kinds: subtypes of `Topic`, or new kinds (§13.4) | The content-model RFC | RFC-004 | §13.4 |
| OQ-16 | MCP: explain, not export (owner, 2026-12-23). MCP is deferred to the end (operator, 2026-12-22) and waits until the platform's MCP server and tools move to the public platform. Its tools answer questions about stories, places and results with citations and links; they do not hand out provider data in bulk. Open: whether Bathys registers its tools through the registration seam proposed for extensions (§16.2), and which tools | Operator, after the platform RFC | RFC-006 (deferred) | §16.2 |
| OQ-17 | Deferred with OQ-16: who may call MCP, and whether anonymous access is allowed. With no open-data audience (owner, 2026-12-23), the question is about load and abuse, not about data access. The platform's server auth would get a verifier hook (§16.2) | Operator, with the MCP design | RFC-006 (deferred) | §16.2, BA-02 §9 |
| OQ-39 | An OpenAPI contract and pagination for the read routes, as the internal contract for Bathys's own pages (§16.1; owner, 2026-12-23). The routes themselves are TA §contracts | The pages' API RFC and ADR | RFC-002 | §16.1 |
| OQ-40 | Uncertainty: whether OISST's `err` variable and GHRSST's uncertainty fields are stored and shown, and how (BA-05 §8). Closed for OISST by D36: `err` is stored from the first day and shown in the evidence panel only | An RFC, then the observation ADR | RFC-003 | BA-03 §1 |
| OQ-43 | A relationship vocabulary for the Atlas "related objects" and the knowledge graph: which relations exist, and their names and directions | The content-model RFC | RFC-004 | BA-02 §6 |
| OQ-48 | Whether an Observation's evidence (dataset, variable, time, area) carries the licence of its source. The review of RFC-141 records licence, credit and a `show` field on the dataset record that evidence points to; whether the extension tables do the same is open | RFC-007 (provenance) with RFC-014 (sources) | RFC-007, RFC-014 | BA-03 §10 |
| OQ-49 | The platform's RFC-141 on non-text content types (requirements: `docs/research/findings/2026-12-23-platform-data-types-requirements.md`): accepted on 2026-12-23, not built. The extension tables are shaped to it meanwhile (owner, 2026-12-24). Its data jobs, phase 1a, are being built (D77). Open: when the other phases are built and Bathys's rows move onto them | The platform maintainers, with the owner. The RFC lives in the platform repo | External: the platform's phases; RFC-004 for Bathys's side | §13.4, §19A, BA-06 §11 |
| OQ-50 | Where event verification status and correction history live: extension tables, or a platform change (BA-06 §3.11). For curated entries D42 closes it: no page shows a date of checking, and the history is in the public repository | An ADR, with OQ-49 | RFC-004 | BA-06 §11 |

### 21.2 Owner decision

Four questions stay open. The owner decided the others on 2026-12-23;
they are in §21.4. OQ-15 was recorded as closed on 2026-12-23 but the
owner had chosen "Decide later"; it is open again (owner, 2026-12-24).

| ID | Question and context | Decider | Status | Raised in |
|----|---------------------|---------|--------|-----------|
| OQ-47 | Rights verification (the sources' review is RFC-014's): every redistribution field (what may be shown, and the credit) marked "to verify" needs the provider's terms read. This covers the MVP sources (temperature anomaly product, storm-track feed, region geometry) and the six structured sources of v0.4 (BA-03 §2.1, §3.3, §3.4, §4.4). High priority | Owner | First pass done 2026-12-23: sources it could read are updated in BA-03; those it could not read stay "to verify" and need a normal browser session or a letter to the provider. Non-commercial or unclear terms are flagged to the owner. Non-commercial records are shown, with the licence named per record set (owner, 2026-12-24), and pictures likewise, marked and recorded (D16). Results in `docs/research/2026-12-23-rights-check.md` | BA-03 §10, BA-06 §11 |
| OQ-52 | The terms of the JAMSTEC image library and the IFREMER media library. Only images whose terms allow it are used, each credited | Owner | First pass done 2026-12-23: IFREMER is per image (CC-BY and CC0 usable); JAMSTEC's image terms could not be opened, so its images are not used yet. Results in `docs/research/2026-12-23-rights-check.md` | BA-06 §11 |
| OQ-15 | Who may call the read API beyond Bathys's own pages. Today only Bathys's own pages call it, as an internal contract; Bathys is not an API hub and distributes no data (owner, confirmed 2026-12-24: a conservative start) | Owner | Decide later (owner, 2026-12-23; 2026-12-24) | §16.1, §20 |
| OQ-61 | Sentinel-2 cloudless land imagery by EOX: the prototype keeps the fetched tiles. The raw copy on the development laptop was deleted and is fetched again when tiles are rebuilt (D86). Two options: ask EOX about bulk fetching for self-hosting, or process Copernicus Sentinel-2 ourselves or buy the regional product (BA-03 §1.13) | Owner | Main open item (owner, 2026-12-23): both options are revisited before production. No letter to EOX now; the licence allows the use and the note can go with the other letters (owner, 2026-12-24) | BA-03 §1.13 |

### 21.3 Prototype/measure

| ID | Question and context | Decider | Closes at | Raised in |
|----|---------------------|---------|-----------|-----------|
| OQ-01 | CMEMS format (revised). The platform job fetches the current field and renders it; the browser does not read CMEMS. Copernicus Marine is the explorer's source. For the V1 surface layer D95 and D30 give a data file per day; a format for moving particles or water at depth is open, after V1 as RFC-011 proposes | A prototype | Part 3, the Globe; RFC-014 | §3.3, §14.1 |
| OQ-04 | Science Lens implementation (revised). The mock-up draws the Lens (D5): state in the address as `lens=on`, terms marked, one note at a time. In the SvelteKit stack it is global state on `<html>` (Orrery ADR-055). Open: whether marks are matched in the browser or resolved at build (TA §components/science-lens) | The mock-up | The mock-up | BA-05 §8 |
| OQ-05 | WDPA polygon simplification tolerance: a pipeline tuning parameter, calibrated visually (§3.5) | The prototype phase | The protected-area source review (with OQ-31); RFC-014 | §3.5 |
| OQ-21 | Meshopt or Draco for geometry compression: decode cost on the target phones (§19.1) | A prototype on the §10.2 devices | The terrain spike; RFC-010 for models on the Globe | §19.1 |
| OQ-23 | Whether Gaussian splats are rendered in the browser, or reconstructions are delivered as meshes only. Models come after V1 (D29) | A prototype | The terrain spike; RFC-010 | §19.3 |
| OQ-26 | Storage for OISST is calculated (§14.3.1): about 35–50 GB for the full record, about 1 GB a year; V1 loads the days from 2020 (D93) and the long record is V2. Open: the other sources' rows. No target server yet: the environment is sized after the solution and requirements exist (operator, 2026-12-22) | Each source's job; sizing after the requirements | Part 2, the data side, source by source; RFC-014 | §14.3 |
| OQ-28 | Expeditions: which of NOAA Ocean Exploration, Schmidt Ocean Institute and Ocean Exploration Trust publish dive logs and highlights in a machine-readable form, and their access and licence terms (Schmidt Ocean Institute is link only, owner, 2026-12-23) | The BA-03 source review, rights read first | The expeditions source review; RFC-014 | §14.1 |
| OQ-29 | New species from WoRMS: how "described this month" is listed (a date field or a feed), and the access and licence terms | The BA-03 source review | The WoRMS source review; RFC-014 | §14.1 |
| OQ-30 | IUCN Red List changes: how a status change is detected between assessments, and the token, licence and redistribution terms | The BA-03 source review | The IUCN source review; RFC-014 | §14.1 |
| OQ-31 | WDPA changes: how new or changed protected areas are detected between releases. The terms are read (2026-12-23): show only, never redistribute. A monthly bulk download is preferred over the API (BA-03 §10); see also OQ-05. The layer ships after the provider's current terms are read in full (D51) | The BA-03 source review | The protected-area source review; RFC-014 | §14.1 |
| OQ-32 | Research vessel positions: which feed, its licence, its update cadence, and whether positions may be shown | The BA-03 source review | The vessel-position source review; RFC-014 | §14.1, §3.1 |
| OQ-33 | Terrain tile format and pipeline. Prototype 01 used Terrarium 65x65 heightmap PNGs through `CustomHeightmapTerrainProvider`. V1 candidates: quantized-mesh (needs a tiler, a new dependency to approve) or in-browser meshing (cesium-martini). The engine is chosen (ADR-001); the format is not | A V1 spike | The terrain spike; RFC-011 | §19A, ADR-001 |
| OQ-34 | 2D analytical maps: CesiumJS 2D or Columbus mode, MapLibre GL JS with deck.gl, or none in V1 (§3.4) | The mock-up | The mock-up | §3.4 |
| OQ-44 | Copernicus water column: what to keep. The daily 3D field (50 levels, 1/12°) is fetched as cuts by a platform job. Open: which depths, areas and days are stored, which are rendered to tiles, and what a forecast frame looks like. The water column is after V1 (D30). The licence was read 2026-12-22 and allows this, with credit | Prototype 01 measurements, then an ADR | Part 3, the Globe; RFC-014 | BA-03 §10 |
| OQ-57 | Whether a GPU path for the current particles is needed on low-end phones; prototype 01 built them on the CPU (§3.3) | A phone test on the gating device | Device tests at the first app build | §3.3, §7.3 |
| OQ-58 | Mock-up decisions: the atmosphere shader and the depth-gradient material (§3.1), and the Globe HUD list (zoom buttons, reset, compass, relief factor, depth scale; BA-05 §6.2) | The mock-up | The mock-up | §3.1, BA-05 §6.2 |
| OQ-59 | Phone behaviour of the explorer: pinching through to under water by hand, and how measured versus estimated seafloor reads on a phone. The bake-off gate has not run on a phone | A device test | Device tests at the first app build | BA-05 §5.3, §6.2 |
| OQ-60 | The contrast audit of every depth register (mesopelagic and bathypelagic are the highest risk; Cousteau red on navy for small text) and the colour-vision tests (BA-05 §10.1, §10.5) | After the tokens exist | The contrast audit after the tokens exist | BA-05 §10 |

### 21.4 Closed or removed

Reviewed with the owner on 2026-12-24, after an audit of the rules
attributed to the owner on 2026-12-22 and 2026-12-23 against the owner's
own messages and answers: the owner confirms, as decisions of
2026-12-24, that Bathys is not an API hub and distributes no data (a
conservative start: no public data API, no dataset releases, no
downloads, MCP explains and does not export, the reuse kit offers no
data); the scope v0.4 removals (no text corpus, no claims or entities
extracted from text, no podcasts, the Close Listening enrichers not
used); and "Bathys is for everyone" (every current phone and browser,
WCAG 2.1 AA, a 2D form of every 3D scene, mobile Lighthouse as the
gate). OQ-15 is open again (§21.2).
The engineering decisions marked Locked in §2 to §16 and in TA
§constraints (the browser calls only Bathys's own origin, raw files are
immutable, jobs are idempotent, no Cesium ion, right-to-left from day one,
the stack choices) are the owner's decisions; the audit, which read one
session only, found no record of them there (owner, 2026-12-24).

| ID | What happened |
|----|---------------|
| OQ-02 | Resolved: mobile-first. Mobile is the primary design and performance target; desktop is a progressive enhancement; the particle count scales to the device; touch is the primary interaction |
| OQ-03 | Decided (owner, 2026-12-23): public-domain and openly licensed Cousteau material first; the formal request to the Cousteau Society follows once Bathys can be shown; no film stills until rights are granted. BA-06 §5 |
| OQ-06 | Resolved: mobile-first Lab simulator. Three panels stack vertically; the preset-profile card picker is the canonical mobile interaction; the desktop free-draw canvas is an enhancement |
| OQ-08 | Decided (owner, 2026-12-23): Postgres holds region time series until a benchmark shows reads over the RFC targets at real volume. §13.4, §14.3, §20 |
| OQ-09 | Decided (owner, 2026-12-23): NOAA IBTrACS is the storm-track feed; its terms are read before use. BA-03 §4.1, BA-04 §14.1 |
| OQ-10 | Decided (owner, 2026-12-23): the anomaly is measured against 1971–2000 (OISST `anom`), always named. The second baseline it left to later is decided: heatwaves are detected against 1982–2011 and 1991–2020, the reader switches, and 1982–2011 is the default (D37, D59). §14.1, BA-03 §1.3 |
| OQ-11 | Closed 2026-12-23: CesiumJS renders the globe and the explorer (ADR-001). MapLibre is dropped from the explorer; the 2D analytical maps are OQ-34 |
| OQ-12 | Removed in v0.4: no news, no podcasts, no text corpus |
| OQ-13 | Decided (owner, 2026-12-23): the Lab's decompression simulator waits for the validation of the private dive app's engine; the other Lab tools ship first. The simulator and dive planning come after V1 (D4), and the Lab surface returns with the simulator (D44). §5 |
| OQ-18 | Decided (owner, 2026-12-23, ✅ LOCKED): no browser storage at all, like Orrery. §4.1, §20 |
| OQ-19 | Decided (owner, 2026-12-23): Bathys's own text, stories and illustrations are CC BY 4.0; code stays MIT; provider data keeps its own licences. §10.3, [`CONTENT-LICENSE.md`](https://github.com/chipi/bathys/blob/main/CONTENT-LICENSE.md) |
| OQ-20 | Removed (owner, 2026-12-23): no dataset releases; Bathys is not an API hub, so RFC-005 is not written. §16.3, §20 |
| OQ-22 | Decided (owner, 2026-12-23): 20 to 40 featured places across the world's oceans get high-resolution terrain from public surveys where licences allow. The candidate list is content work still to draft. BA-02 §9, BA-03 §7.4 |
| OQ-24 | Decided (owner, 2026-12-23): free and openly licensed 3D models and the owner's own photogrammetry only until V1 ships; a commissioned model gets a per-model quote. §19.3 |
| OQ-25 | Closed 2026-12-22: English until stable, then the orrery's 14 locales (§12.1) |
| OQ-27 | Decided (owner, 2026-12-23): incidents stay out of V1, because no source covers the world cleanly and regional patches would mislead on a global globe. Candidates are recorded in `docs/research/2026-12-23-ocean-incident-sources.md`; revisit if SkyTruth publishes terms. BA-03 §4.2 |
| OQ-35 | Decided (owner, 2026-12-23): the browser floors rise to about the last three years of browsers; older browsers get the static fallback; no transpiling. The exact floors are checked against Cesium's build. §10.1 |
| OQ-36 | Decided (owner, 2026-12-23): regional means are area-weighted by the cosine of latitude, ocean pixels only; the regions ADR records the measured difference against a plain mean. §14.3, slice-1 brief §4 |
| OQ-37 | Decided (owner, 2026-12-23): a rebuild-from-raw test is a slice-1 acceptance check, which falls to part 2, the data side (D20). Slice-1 brief §6 |
| OQ-38 | Decided (owner, 2026-12-23): Darwin Core for species occurrence records, stored, matching OBIS and GBIF. The export half is dropped with the data API (owner, 2026-12-23). §4.2, BA-03 §3.1 |
| OQ-41 | Decided (owner, 2026-12-23): no community layer in V1, only "Spot an error?"; no user-contributed content. Amended by D9: the error report is not in V1. The example notebooks once planned on an open API and datasets are dropped (owner, 2026-12-23: Bathys is not an API hub). §1.2, §20 |
| OQ-42 | Decided (owner, 2026-12-23): backup and restore testing is defined in the private infrastructure repository at the first deployment; this repo records only that a restore test passed, and when. §8 |
| OQ-45 | Decided (owner, 2026-12-23): Cloudflare is the image CDN, as for Orrery, serving sized WebP and AVIF from the image pipeline. §4.3 |
| OQ-46 | Closed for V1 (owner, 2026-12-24; ADR-011): species are curated cards only, a card for each species that an article, place or story names, with no on-demand long tail and no bulk cards. §4.2, BA-02 §6 |
| OQ-51 | Decided (owner, 2026-12-23): `datasets.json` is generated from the platform's dataset records. §4.1, §9, BA-06 §2 |
| OQ-53 | Decided (owner, 2026-12-23): CC-BY-SA photos are shown unmodified, never colour-graded; the depth tint applies only to Bathys's own and public-domain images. BA-05 §7, BA-06 §4.1 |
| OQ-54 | Decided (owner, 2026-12-23): no watermark on the owner's photos; a credit line in the caption and the metadata; they are all rights reserved, not CC BY (D202, 2026-12-26, which replaces that part of the decision of 2026-12-23). §4.3, BA-05 §7, BA-06 §4.1 |
| OQ-55 | Decided (owner, 2026-12-23): NASA ocean colour for surface chlorophyll on the Globe; Copernicus biogeochemistry for chlorophyll at depth in the explorer, labelled as a model. §3.1, BA-03 §1.2, §1.4 |
| OQ-56 | Decided (owner, 2026-12-23): a paid device-cloud session at the first real app build covers an older iPhone and a mid-range Android; throttled desktop Chrome until then; the owner's iPhone 15 Pro is the real device. §10.2 |
| OQ-62 | Decided (owner, 2026-12-23): sea-ice extent (NSIDC) and sea-level anomaly (Copernicus) are Globe layers with the time scrubber. §3.1, BA-02 §3 |

One v0.2 item is also closed: whether the intelligence layer can stay
private while Bathys is public. Bathys is public and depends only on
the public platform (operator, 2026-12-22). Enrichers built for text
and news are out of scope. The MCP server and tools move into the
public platform first, and Bathys uses them only after that (§16.2).

---

## Changelog

- v0.16 · 2026-12-31 · OQ-50: no page shows a date of checking (owner).
- v0.15 · 2026-12-30 · §14.3: the server keeps the raw files from 2016 and a comparison record of 1982 to 2019 is kept.
- v0.14 · 2026-12-26 · The owner's own photographs are all rights reserved, shown with the photographer's permission
  (D202; §10.3, OQ-54).
- v0.13 · 2026-12-25 · A day's map is a data file and the ground tiles are ADR-016's (D95, D96; §3, §14.3); the owner
  confirmed the reading of D94 (§14.3).
- v0.12 · 2026-12-25 · The web build tools' versions (D89); V1 loads from 2020 (D93) with the baseline years once
  (D94, unconfirmed reading); a day's map is one data file, not picture tiles (D95; §3, §4.1, §14.3, §19, §21).
- v0.11 · 2026-12-25 · Consolidation: §21 read against D1 to D88 (OQ-26 by D31,
  OQ-31 by D51, OQ-61 by D86); "science sections" (D60); the jobs sentence of
  §14.2 as ADR-014 has it (D80).
- v0.10 · 2026-12-25 · A private repository's name is left out (§5, OQ-13). No decision changes.
- v0.9 · 2026-12-25 · An event's share picture and preview tags are the extension's (D79; §7.1); the platform's
  worker runs the jobs and until then they are run by hand (D77, D80; §14.2). References to ADR-003 and ADR-005
  repointed to ADR-013 and ADR-014.
- v0.8 · 2026-12-25 · §21: OQ-07 carries what the spike ran (step 7) and the decisions on data jobs (D77, D80); OQ-49
  says the platform's data jobs are being built.
- v0.7 · 2026-12-25 · Brought to D23 to D59 where a statement was wrong: two
  heatwave baselines and the default (D37, D59; §3.1, §7.2, §14.1, OQ-10);
  full-text search, no search word sent (D27, D50) and languages (D26, D52,
  D53; §7.1, §12); the event's shell and share picture (D33) and the lasting
  address (D41; §7.1, §13.4); seven openers (D58); jobs (D54; §14.2, OQ-07);
  the record since 1981, with O96 and O97 open (D31; §14.3); the water column,
  wreck and vent layers and models after V1 (D29, D30; §2.2, §3, §19);
  protected areas (D51); pictures and renders (D24, D56; §4.3); the Lab after
  V1 (D44; §5, §6.1); data states (D35); Library, Credits, Colophon and
  licences (D47 to D49; §9); questions closed or narrowed marked in §21.
- v0.6 · 2026-12-25 · The owner's answers written in: no error report (D9; §1.2, §20, OQ-41); layers from routes, daily maps as picture tiles, protected areas as tiles (D8, D14, D15; §3, §4.1, §14.3); the highlight card and the Atlas panel (D17; §3.1); Home, `/globe` and `/story` (D2, D3; §6.1, §7.1, §10.1); static search (D7; §7.1); the limits of the API (D13; §8, §16.1); non-commercial pictures (D16; §9); English first (D1); the Lab (D4); the Lens (D5; §7.2, OQ-04); no people or event catalogue (D6); absent until sourced (D19); the three parts in place of slices (D20; §14, §19A, §21).
- v0.5 · 2026-12-24 · Owner decisions of 2026-12-24 written in: no accounts (§1.2); prerendered pages from authored files and the own origin (§4.1, §13.4); species as curated cards, OQ-46 closed for V1 (§4.2, §21.4); search (§7.1); tiles as static files behind a delivery network (§8, §14.3); platform changes by issue and review (§8, §13.2); translation at build time (§12.1); extension tables shaped to the platform's RFC-141, accepted and not built (§13.4, §13.5, §14.2, §19A, OQ-49); V1 in one pass, amending D2 (§14, §19A, §21); models at places of interest (§2.2, §19); §20 gains three locked rows; §21 names the definition set's RFCs.

---

*Bathys — BA-04 Technical Architecture · v0.14 · December 2026*
