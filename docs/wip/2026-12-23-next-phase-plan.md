# Next phase plan: close the 3D MVP, then four streams on the platform

> Working note · 2026-12-23 · Draft for the owner's review. Built from the
> close-out review of the same day. Nothing here is decided until the owner
> answers the questions in §5. Owner decisions D1 to D3 of 2026-12-23 are
> applied in §2 and §6. Owner decision of the same day: Bathys is not an
> API hub; it offers no public data API and no dataset downloads, and the
> API in the slices below is the internal contract for Bathys's own pages.

## 1. The idea this plan serves

Bathys is a module on the public intelligence platform (`podcast_scraper`).
The platform already lets an extension register:

- its own tables (`Extension.database`, ADR-172; proven by prototype 02);
- jobs and routes (ADR-168);
- **content types and transports** (`Extension.content_types`,
  `Extension.transports`, ADR-177; a type's own fields live with the type,
  ADR-181).

So Bathys's work is to extend the platform with ocean content types and
ocean data, and to put the Orrery-style interface on top. Every stream
below is a part of that.

## 2. Proposed split: what is a content type, what is data

**Platform content types**, registered by the `ocean` extension. Two groups,
by how their text is treated (owner decision D1, 2026-12-23):

- **Structured records, no platform text stages.** Expedition updates, new
  species (WoRMS), Red List status changes and protected-area changes. They
  go through ingest, validate and derive only: no enrichment, no model.
  Their short text (a cruise summary, a species description) is stored and
  searchable, and each item links to places and species in the graph.
- **Curated and written items.** `atlas_entry` and `story` are written by
  people in this repo; they can be cited.

| Content type | Transport (how items arrive) | Fields of its own (ADR-181) | Text treatment |
|---|---|---|---|
| `expedition_update` | NOAA Ocean Exploration, Schmidt Ocean, Ocean Exploration Trust cruise and dive pages | vessel, cruise id, dive number, position, depth | structured, searchable text, no enrichment |
| `species_record` | WoRMS new registrations; IUCN Red List status changes | AphiaID, rank, status, previous status | structured, searchable text, no enrichment |
| `protected_area_change` | WDPA monthly release diff (shown only, never redistributed; owner, 2026-12-23) | WDPA id, change kind, area | structured, searchable text, no enrichment |
| `atlas_entry` | curated JSON in this repo (a "curated" transport) | per kind: vessel, habitat, expedition, dive site, person | written by people |
| `story` | written by people, in this repo | method block, robustness, reuse kit (citation, chart image and link, no data) | written by people |

This settles a contradiction in the earlier draft of this section, which
sent these records through enrichment. Scope v0.4 §3, BA-03 §4.4 and BA-04
§15 and §17 already said no model-extracted text; they stand.

**Ocean data as content types too** (owner, 2026-12-23). Measurements,
places and events are also registered as content types, so everything goes
through one item model. Their stage profiles name no text stages (no
enrichment by a model); the RFC works out ids, fields (ADR-181: a
measurement's values go in the type module's own tables, keyed by the item)
and which shared reads include them. Proposed types:

- `Observation`: OISST, Coral Reef Watch, Copernicus physics and
  biogeochemistry;
- `Place`: the 5° grid, IHO seas, sites, trenches, vents;
- `Event`: marine heatwaves and bleaching alerts (detected or confirmed),
  storm tracks.

Text items link to places and events through the knowledge graph
(ontology v3 declares `Place`).

### 2.1 Evolving the platform for non-text data (owner, 2026-12-23)

Not everything is text, and non-text items will be a normal case on the
platform, not a Bathys exception. Today the platform's item model assumes
text: ADR-177's text-in entry point, stage profiles built around
enrichment, catalog and search reads that default to podcast items. Bathys
is the chance to make data items first-class, the way news proved a second
text type.

What a data content type needs from the platform (Bathys's requirements,
to be refined in the RFC):

- **Items without a body text:** a measurement, a grid cell's daily value,
  a place, an event; identity and times on the shared item (ADR-181), the
  values in the type's own tables.
- **Stage profiles with no text stages:** ingest, validate, derive
  (aggregate, detect), render (images, tiles), each a registered stage, so
  the same dispatch point (ADR-177 decision 7) runs them.
- **Evidence for data:** dataset, version, variable, time, area, file
  checksum and product state, beside the platform's text spans (BA-06
  §3.5).
- **Binary artefacts:** raw files and rendered tiles as tracked
  artefacts with checksums, not text bodies.
- **Geometry and time series:** places with geometry, values per place
  per day, queried by area and time range.
- **Scheduling for data sources:** daily jobs with run records, retries
  and status, which today need the privileged jobs API (prototype 02).
- **Reads that include data types:** search, the graph and the catalog
  can ask for them (ADR-177 decision 8), and items link to places and
  events in the knowledge graph.

Owner, 2026-12-23: go for the RFC; places and events are in search and the
graph from the first release, values are reached through them. Requirements:
`docs/wip/2026-12-23-platform-data-types-requirements.md`.

Path:

1. Bathys writes these requirements with examples from prototypes 01
   and 02.
2. An RFC in the platform repo proposes the general mechanism (not ocean
   names), with ocean as the first user, as news was for text.
3. ADRs for the parts the RFC settles; the `ocean` extension builds on
   them; until then it keeps its own tables (the "extension first" rule,
   BA-04 §13.4).

## 3. Close-out of the 3D explorer (prototype 01)

Done means: the owner can show the explorer on a phone to anyone; every
number in the README is measured or marked unmeasured; the docs say what was
decided; the licences are in order; and nothing is left running.

| # | Item | Done when |
|---|------|-----------|
| M1 | One phone pass: the owner's iPhone 15 Pro (Safari). No Android device is at hand (owner, 2026-12-23): Android is covered by the throttled desktop Chrome profile with an Android viewport and marked "not measured on a real Android" until a device or a device cloud is available | Rec tables for the three paths and for slice and curtain, with device, OS and browser named, in the README; touch gestures marked PASS or FAIL. Capped at one day |
| M2 | Context-loss recovery | Losing and restoring the WebGL context rebuilds the scene; the harness test ends with no errors |
| M3 | WebGL 2 check and construction guard | No WebGL 2, or a failed start, shows a static fallback, not a blank page |
| M4 | Data upgrade frozen | OSM coast, EMODnet seabed and Sentinel-2 land committed as scripts; sizes and before/after recorded; no new regions |
| M5 | Licences and credits | All on screen and in the README: GEBCO, NASA, Copernicus (both DOIs), © OpenStreetMap contributors (ODbL), EMODnet (CC BY 4.0, DOI), Sentinel-2 cloudless 2016 by EOX (CC BY 4.0); the CesiumJS licence notice. The ODbL reading and EOX's bulk-download terms are checked against the source pages |
| M6 | Verdicts written | README verdict section; plan §3.1 outcome; ADR-001 follow-ups |
| M7 | Test servers closed | Dev and preview servers stopped; temporary test links removed |
| M8 | Doc sweep (§4) and one PR | Done |

Should, if M1 shows a need or there is half a day: quality tiers with a
frame-time governor; a camera stop above the seabed; Cesium's underground
colour; a cold-load size measurement against the 1.5 MB budget; deleting the
harness probe files and the MapLibre-only tiles (with the owner's go).

Later (V1): quantized-mesh terrain (OQ-33), lazy-loading Cesium in
SvelteKit, the full device matrix.

## 4. Doc fixes found by the review

These are 18 items, listed with file and line in the review. The main ones:

- **Three.js:** BA-04 §3.1 tree, §3.3 currents and the slice-1 brief still
  name Three.js; they become CesiumJS.
- **2D maps:** BA-04 §3.4 is still open after ADR-001 and becomes a new
  OQ-34, decided by the mock-up.
- **Colour and land:** BA-04 §3.2's locked colour gradient and "dark land"
  are unlocked until the tokens exist; the land row becomes satellite
  imagery.
- **Devices:** BA-04 §10.2's target devices and the plan's device lines
  follow "Bathys is for everyone".
- **OQ-33:** the prototype used heightmaps; quantized-mesh is a V1 spike.
- **New sources:** BA-03 gains EMODnet Bathymetry, the NASA and Sentinel-2
  land imagery, and OSM land polygons; Copernicus biogeochemistry and the
  measured depth range are added.
- **Scheduled jobs:** prototype 02 found that scheduled jobs need the
  privileged jobs API, so the slice-1 orchestration ADR must decide the
  process shape and where runs are recorded.
- **3D models wording:** BA-00 and BA-02 still lead with models.
- **Browser floor:** Safari 15 and Chrome 88 against Cesium's ES2022 build
  becomes OQ-35.

## 5. Questions for the owner

Answered 2026-12-23:

1. Content types: data as content types too (§2).
2. Close the 3D part after one phone pass (M1).
3. The data upgrade keeps what is fetched; the region list is cut to it.
4. The MapLibre-only tiles and the probe scripts are deleted.
5. D1: expedition updates, new species, Red List changes and protected-area
   changes are structured records, text-searchable, with no platform text
   stages (§2).
6. D2: slice 1 is data first; the web globe comes after the tokens (§6).
7. D3: build on the current extension group name `podcast_scraper.extensions`
   and adapt in one commit when the platform's rename lands.

## 6. Streams after the close-out, and what blocks what

| Stream | First step | Blocked by |
|---|---|---|
| A. Look and feel, then the mock-up | Moodboard picks, then visual direction, UX approach, tokens; then prototype 03 (dive transition); then the clickable mock-up of the seven surfaces in `web/mockup/`, with Cesium screenshots for the Globe | The owner's moodboard picks |
| B. Slice 1: data path (data first, D2) | ADRs for the extension's tables, orchestration (process shape and run record), raw store, regions; then `ocean/` from prototype 02's code (extension, daily job, internal API for Bathys's own pages), `stack/`, a 365-day backfill. The web globe follows once the tokens exist; the 3D explorer with Copernicus water is slice 2 | Nothing for the data part; the web part waits for A |
| C. Content model | An RFC: the content types and transports in §2, their fields, ids, stage profiles (no text stages for the structured records, D1), viewer cards; then the first transport (expeditions or WoRMS) and the first curated `atlas_entry` items | The owner's answer to Q1; reads the platform's ADR-177 and ADR-181 and the news type (RFC-134) as the model |
| D. 3D close-out | §3 | Nothing; runs first |

A, B and C can run in parallel once D's must-haves are done. The `web/`
shell waits for the tokens (A) and the orchestration ADR (B).

## 7. Decided along the way

- 2026-12-23: the EOX Sentinel-2 2016 tiles fetched for the regions are
  kept for the prototype as they are. Both options for production (ask EOX
  about bulk fetching for self-hosting, or buy the regional product) are
  kept for later (owner: "keep both of these options for later"); BA-04
  OQ-61. Corrected 2026-12-24: this note had recorded asking EOX as decided.
