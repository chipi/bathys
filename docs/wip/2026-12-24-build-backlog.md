# Build backlog: what the mockup taught us to build or research

What the mockup work of 23 and 24 December leaves for the real build: things to build, data to fetch, and questions to
research before they can be built. It is a list to pick from, not a plan; nothing here is decided until it moves into a
PRD, an RFC or an ADR. The owner's open choices stay in the
[mockup completion plan](2026-12-24-mockup-completion-plan.md#5-choices-for-the-owner) (C1 to C13). Where the mockup
already shows an item, the page is named.

## 1. Stories

Each one is a data story: a place or an event told with the maps and records the mockup has already drawn.

| Story | Built from | State |
|---|---|---|
| The wrecks of the Strait of Gubal: the Thistlegorm and Abu Nuhas | EMODnet seafloor, Sentinel-2 reefs, wreck positions, the owner's photographs | Picture in Map uses; two wreck positions missing |
| Two seas at Gibraltar: the Mediterranean pouring out under the Atlantic | Model salinity, a side-on profile | Profile in Map uses |
| Why hammerheads gather at Cocos and Darwin and Wolf | Seamounts, OBIS sightings and eDNA, the owner's photographs | 103 Cocos records drawn; 209 Darwin and Wolf records fetched, not drawn |
| How deep a heatwave goes | OISST anomaly, model temperature below it | Needs real OISST and one detected event |
| The deepest place and the dives that reached it | GEBCO trench, the Trieste and DEEPSEA CHALLENGER missions | Picture in Map uses; dive positions missing |
| A float's ten days | One Argo float's track and profiles beside the model | One profile drawn against the model |
| Following a research cruise | A ship's R2R track over our seafloor, its swath and dives | Block cutaway drawn; tracks not fetched |
| A volcano that is mostly under water: Pico | Land and seafloor as one surface | Picture in Map uses |
| The Great Barrier Reef and Ningaloo | Sentinel-2 reefs (fetch running), GEBCO, Coral Reef Watch | Region set up; bleaching data not fetched |
| The Coral Triangle and the Mexican Pacific: fifteen sites | Regions set up on 24 December | Seafloor built; imagery after Australia |
| The owner's places: Vis, Raja Ampat, Galápagos, Cocos, the Red Sea, Fiji, the Azores | Regions rendered; owner's photographs | Pictures exist; no story written |

## 2. Lab: experiments to try

| Experiment | Why |
|---|---|
| Draw a line on the map, get the side-on profile | The profiles in Map uses read better than any 3D cross-section the prototype drew |
| Measurement beside the model: any Argo float near a chosen place | The one comparison drawn agrees within about 0.6 °C; it teaches trust in both |
| Height and depth under the cursor, summit to seafloor | Asked for by the Pico use case |
| Vertical exaggeration as a visible, labelled control | Every picture states its exaggeration; the Globe should too |
| Currents as drifting particles at a chosen depth | Already in the prototype; not in the mockup |
| A reuse kit per picture: values, source, licence, citation | The developer audience; every picture comes from a grid |
| Records on the globe: OBIS occurrences, wrecks, vents | Dots on a render work (Cocos); they need a layer and a legend |

## 3. Science: subjects and terms to add

Read on 2026-12-25: Science is now science sections holding science articles (D60 to D62), and the list below is
kept as it was written on 2026-12-24.

The Science page has four chapters and a glossary of 40 terms from BA-00 §7.

- **Chapters:** pressure; currents and eddies; water masses and salinity; oxygen and its minimum zones; chlorophyll and
  the sunlit layer; seamounts; coral reefs; sound in the sea and the SOFAR channel; plate tectonics and ridges; eDNA;
  how a model differs from a measurement.
- **Glossary gaps:** multibeam sonar, seamount and mid-ocean ridge are used on Science but are not in BA-00 §7. They go into
  BA-00 first.

## 4. Atlas and catalogue

- Ship pages for more research ships, on the pattern of the four on the Research ships page.
- Missions with their real tracks and dive positions.
- Pages for the 15 new sites, the Great Barrier Reef and Ningaloo.
- Species pages fed by OBIS, with the licence of each record set shown.
- The Atlas kinds stay as drafted until C5 to C10 are decided.

## 5. Globe and explorer

- Layers: OBIS records, wreck markers, vent fields, protected-area boundaries (WDPA: shown, not redistributed), Coral
  Reef Watch heat stress, Argo float positions.
- The two island fixes of 24 December (heights and land colour, `prepare.elev` and `prepare_q10.no_water`) re-rendered
  in every region, not only the Red Sea.
- Offshore reefs: Sentinel-2 is fetched for reef tiles too (owner, 2026-12-24), tiles with seafloor shallower than
  25 m in the 17 reef regions, and drawn over shallow sea where the image itself looks shallow.
- The 3D water cross-section reads as a thin ribbon from every camera tried; the flat profile replaces it until a better
  view exists.

## 6. Data to fetch

| Data | For | Terms |
|---|---|---|
| OISST daily, real | Pulse, heatwaves | NOAA CDR, no restrictions |
| Coral Reef Watch degree heating weeks | Reefs, bleaching | To read |
| Argo delayed-mode profiles | Lab, Science | Free, acknowledgement requested |
| OBIS occurrences for the featured species | Species, stories | Per dataset: CC0, CC BY, CC BY-NC |
| R2R cruise navigation for Nautilus and Falkor (too) | Missions, the cruise story | To read; R2R calls its products evaluation-only |
| NOAA NCEI tracks for Okeanos Explorer | Missions | Public domain stated by NOAA Ocean Exploration |
| Copernicus Marine fields for more areas (Cocos, the Red Sea, the Great Barrier Reef) | Water layers, profiles | Copernicus Marine licence |
| Wreck positions for the Giannis D and the Kimon M | The Gubal story | No reliable source found |

- **NOAA Ocean Exploration photogrammetry**: 15 wreck models (USS Yorktown, Akagi, Kaga, USS Baltimore,
  midget submarines and others) published as Cesium 3D Tiles, the format the Globe reads; candidates for the model tier
  of places of interest (RFC-010). See the research note on NOAA Ocean Exploration. From its REST API, Bathys takes
  the 84 ocean facts and the lessons whole; expeditions and multimedia are picked one by one, the most prominent
  first, and the set grows over time (owner, 2026-12-24).
- **Curated, not bulk** (owner, 2026-12-24): a large open source (NOAA Ocean Exploration, and the like found later) is a
  pool to pick from, not a feed to load whole. Bathys starts with the most prominent items and widens over time, as
  Orrery did with its missions and fleet.

## 7. Research before building

- **NOAA's 3D models**: no licence is stated on the model pages, three carry partner credits (Ocean Exploration Trust,
  a contractor), no coordinates are given and native files are by request. Until the owner contacts NOAA, together
  with the other providers, Bathys treats the published models as usable for this non-commercial work, credited to
  their creators, and takes positions from published sources (owner, 2026-12-24).

- **Non-commercial records.** 36 of the 38 Cocos sightings are CC BY-NC (iNaturalist). Decided: the site shows them, with
  the licence named per record set (owner, 2026-12-24).
- **Seafloor licences:**
  - BATNAS (Indonesia): licence not found.
  - The Great Barrier Reef 30 m model: CC BY 4.0, but an Australian Hydrographic Service notice forbids copying without
    consent.
  - Allen Coral Atlas: to read.
  - InterRidge vents database: to read.
- **Ship images.** NOAA's are public domain. Schmidt Ocean Institute's are CC BY-NC-SA. Ocean Exploration Trust and OceanX
  reserve all rights. Link out until each is settled.
- **Live ship positions.** NOAA's live map exists, terms not read. No feed was found for the other three ships.
- **Tiles in production.** Whether our derived tiles may be served and redistributed when the site goes live (asked on
  23 December, still open).

## 8. Translation

- Fourteen locales, as in the orrery. Serbian is in Cyrillic.
- Translated in the real build once it is stable, with the owner's translation service and the glossary as fixed terms.
- Right-to-left Arabic: numbers with units ("0–200 m") must stay left to right inside the text. The mockup's language picker
  shows the problem.

## 9. Prototype fixes still open

- The Vis coast keeps part of its dimples (fix D, C1).
- A faint pale line at 180° near Taveuni, Fiji.
- `make mockup-shots` and the progress page are the record of each round; critique round 4 follows the owner's review.

## 10. Toward the final review

The owner reviews everything together once the prototypes and documents meet in the mockup. The review covers:

- **Prototype 01, the 3D explorer:** its close-out items M1 to M8 in the
  [next phase plan](2026-12-23-next-phase-plan.md#3-close-out-of-the-3d-explorer-prototype-01), and the 29 regions
  rendered by 24 December.
- **Prototype 02, platform data:** its verdict against stream B of the next phase plan.
- **The mockup in `web/mockup/`:** 17 pages, critique rounds 1 to 3 and the rounds on the progress page; the owner's
  choices C1 to C13.
- **The documents:** the concept package, PA, IA and TA, ADR-001, and the PRDs, RFCs and UXS documents the review shows
  are missing.

## 11. Architecture, platform integration and deployment: what the prototypes add

The streams that settle these are B (data path) and C (content model) in the
[next phase plan](2026-12-23-next-phase-plan.md#6-streams-after-the-close-out-and-what-blocks-what). The mockup and
prototype work adds these facts and questions:

- **Tile volume.** The served tiles are 4.9 GB for the global globe and 29 regions: imagery 2.4 GB, heights 1.3 GB,
  the craft imagery 0.96 GB, land relief 0.28 GB, water 2.7 MB. The raw inputs behind them are 65 GB and stay on the
  build machine. The Great Barrier Reef alone is 55,000 image tiles at level 13.
- **Static tiles.** Every tile is a file on a geographic grid (WebP imagery, Terrarium PNG heights), so any static host
  or CDN serves them. Whether we may serve them is the licence question in §7.
- **The pipeline is a batch job.** Python and NumPy, resumable per tile, stamped, with a lock per output, and one machine
  ran it. In the platform it becomes scheduled jobs with a run record. Refresh cadence: GEBCO yearly, Sentinel-2 never
  (the 2016 cloudless image), Copernicus Marine and OISST daily, Argo daily, OBIS weekly.
- **Records layers** (OBIS, Argo, wrecks, vents, protected areas) are small, change often, and carry a licence per
  record set. They belong in the platform's data, not in the tiles.
- **Search** in the mockup is a static index of its pages. The real search runs over the platform's content and the
  Atlas, and needs one result shape for places, species, assets, missions, organizations, Science and sources.
- **Translation** happens at build time with the glossary as fixed terms (§8).
- **Deployment** configuration lives outside this repository. The documents say only where the boundary is.

## 12. The build plan starts with the architecture

When the mockup closes, the build plan opens with these, in this order (owner, 2026-12-24), before any slice is
planned:

1. **What goes into the platform and what stays outside it**: which of TA's components (the platform, the `ocean`
   extension, the web app, the globe engine, the raw store, rendered assets) owns each capability the mockup shows.
2. **The data layer**: sources, ingestion and scheduled jobs, the raw store, tiles, records, provenance (RFC-007), and
   the curated-not-bulk rule.
3. **Modularity and extension**: how a new source, layer, Atlas kind or place of interest is added without changing
   the core.
4. **The tools to build**: the tile pipeline, provenance and the link checker, the tour pipeline, the review and
   screenshot checks.
5. **Then the plan**: slices in order, each with its gate.

## Changelog

- 2026-12-24: §12, the build plan starts with the architecture (owner).
- 2026-12-24: The owner decided that large sources are curated, not loaded whole; NOAA's ocean facts and lessons are taken whole.
- 2026-12-24: The owner decided two items: non-commercial records are shown; offshore reefs get Sentinel-2.
- 2026-12-24: Added §10, the final review, and §11, architecture, platform integration and deployment.
- 2026-12-24: First version, collected from the mockup work of 23 and 24 December.
