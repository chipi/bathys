# Bathys — Introduction

## BA-00 · Introduction

> v0.4 · Draft · December 2026
> Written last, read first. Entry point to the Bathys concept
> package. Seven documents total.
> What changed in v0.4: scope is narrowed to the ocean. News,
> news-derived events, a text corpus, ocean podcasts and
> model-extracted claims are out. Six ocean-specific structured
> sources are in. Deployment config moves to the private
> `chipi/infra`; everything else is the public `chipi/bathys`.
> MCP comes last. Binding scope note:
> `docs/wip/2026-12-22-scope-v0.4.md`. v0.3 refocus decisions:
> `docs/wip/2026-12-22-refocus-brief.md`.

---

## 1. What This Package Is

This is the concept package for Bathys — an interactive learning
laboratory for the ocean.

Seven documents describing the project at the idea level: what
it is, what it does, what it uses, how it works, how it looks,
and how every asset and every claim is audited before it is
published. It is the input to formal definition work, not the
output.

The package was developed following the orrery, which proved the
model: a single-person project, built carefully, can produce
something that feels like it came from a major institution.
Bathys applies that model to the ocean.

**What Bathys is (v0.4).** The orrery for the ocean: educational,
graphically rich, built in 3D (first the seafloor and water explorer,
later real models of chosen places), and telling stories. Underneath, a platform holds the ocean data and
keeps every number tied to its source.

**In scope.** Measured ocean data; ocean objects (species, places,
expeditions, vessels, habitats, fleets, people, dive sites); events
detected from the data (marine heatwaves, bleaching alerts, storm
tracks from a structured track feed); stories and data stories
written by people; 3D; papers and reports only as cited sources.
Six ocean-specific structured sources are in scope in v0.4: live
expeditions, new species in WoRMS, IUCN Red List status changes,
new or changed protected areas in WDPA, NOAA Coral Reef Watch
alerts and outlooks, and research vessel positions. Five are new
in v0.4; Coral Reef Watch was already in the catalog (BA-03).
The records from expeditions, WoRMS, the Red List and WDPA are
structured: their short text is searchable, with no platform text
stages and no model (owner decision D1, 2026-12-23).

**Out of scope.** News of any kind and events or incidents derived
from it. A text corpus: papers, expedition reports, news and
podcasts are not ingested as content, and there are no ocean
podcasts. Model-extracted claims and entities, and the
MACHINE-GENERATED label that went with them. Close Listening's
enrichers (topic similarity, consensus, clusters, temporal
velocity, people and organisation webs, news connection). Any
dependency on a private repo or package.
Whether incidents ever return, from an ocean-specific structured
source only, is an open question and nothing more.

**What changed in v0.3.** Versions up to v0.2 described a static
site: curated content built at development time, a few live APIs
called from the browser, no backend. v0.3 put a data platform
underneath: the public `podcast_scraper` repo (to be renamed),
which also runs Close Listening. Bathys depends on that public repo
only, and adds an ocean extension to it. The platform collects
observations and events from structured sources on a schedule and
keeps every number tied to its evidence. The interface on top tells
stories with that record, the way the orrery tells the story of
spaceflight: the ocean's orrery, educational and graphically
intense, built in 3D: first the seafloor and water explorer, later
real models of chosen places (BA-02 §9, BA-04 §19). The two halves — the orrery of the ocean and the ocean
data platform — carry equal weight. The six tabs became seven
surfaces: Globe, Pulse, Stories, Atlas, Science, Lab and Data. No
v0.2 content was dropped; it was re-homed (BA-02).

All documents are at concept level. Wherever a decision is locked,
it is marked ✅ LOCKED with rationale; proposals awaiting a
prototype or an ADR are marked 🔶 PROPOSED. Open questions are
listed where they arise and carried into Phase 2.

---

## 2. What This Package Is Not

| Not a... | Because... |
|----------|-----------|
| **PRD set** | Product Requirements Documents come after. |
| **RFC set** | Open questions are listed here; each becomes an RFC in Phase 2 if it needs one. |
| **ADR set** | Technical decisions described here; ADRs now exist in `docs/adr/` (ADR-001 chose CesiumJS); further ADRs come in Phase 2, in `bathys`, the `ocean` extension or the platform repo. |
| **Design spec** | BA-05 establishes the visual language. Per-surface UXS documents come in Phase 2. |
| **Build plan** | This package defines what is being built, not when or how. |

---

## 3. Reading Order

| Order | Document | What it answers | Read time |
|-------|----------|----------------|-----------|
| 1st | **BA-00 Introduction** | What is this package and how do I read it? | 10 min |
| 2nd | **BA-01 Vision** | Why does Bathys exist? Who is it for? | 15 min |
| 3rd | **BA-02 Project Concept** | What is being built? All seven surfaces, all user journeys. | 45 min |
| 4th | **BA-03 Data Catalog** | What feeds the platform? Every source, its cadence, rights and status. | 30 min |
| 5th | **BA-04 Technical Architecture** | How is it built? Platform, ocean extension, web app; every significant decision with rationale. | 30 min |
| 6th | **BA-05 Design System** | How does it look? The visual language, tokens, surfaces. | 30 min |
| 7th | **BA-06 Provenance & Content Pipeline** | How is every asset and claim audited? Schemas, licensing matrix, grounding, verification. | 25 min |

### Reading by role

| Role | Primary documents | Secondary |
|------|------------------|-----------|
| Product / stakeholder | BA-01, BA-02 | BA-00 |
| Frontend engineer | BA-04, BA-05, BA-03 | BA-02 |
| Platform / data engineer | BA-04, BA-03, BA-06 | BA-02 |
| Data / science contributor | BA-03, BA-02 | BA-01 |
| Designer | BA-05, BA-02 | BA-01 |
| Content assembler | BA-06, BA-03 | BA-02 |
| Phase 2 author (any) | BA-02, BA-04 | BA-03, BA-05 |

---

## 4. Document Status

| Document | Version | Status |
|----------|---------|--------|
| BA-00 Introduction | v0.4 | Scope narrowed to the ocean; repositories and glossary updated |
| BA-01 Vision | v0.4 | News, incidents and corpus removed; MCP deferred |
| BA-02 Project Concept | v0.4 | Rewritten to the v0.4 scope |
| BA-03 Data Catalog | v0.4 | Six ocean-specific sources added; text sources removed |
| BA-04 Technical Architecture | v0.4 | Public `bathys` with `ocean/`, `web/`, `stack/`; no private repos but `chipi/infra` |
| BA-05 Design System | v0.4 | Machine-generated label and news items removed; evidence drawer limited to data and curated evidence |
| BA-06 Provenance & Content Pipeline | v0.4 | Provenance for data, curated content and stories; no extracted claims |

The Step 0 prototypes 01 (the 3D explorer) and 02 (platform data)
have run, and the documents were reviewed again on 2026-12-23
(this package review). The owner decided three points that day:
D1, structured records with no platform text stages for expedition
updates, WoRMS species, Red List and WDPA changes; D2, slice 1 is
data first, with the web globe after the design tokens and the 3D
explorer with Copernicus water as slice 2; D3, build on the current
platform extension group name `podcast_scraper.extensions` and adapt
in one commit when the platform's rename lands. BA-05 still requires
verification against the clickable mock-up (not yet built).

---

## 5. Phase 1 → Phase 2 Handoff

| Concept package content | Becomes in Phase 2 |
|------------------------|-------------------|
| The seven surfaces in BA-02 | One PRD per surface |
| Credits and Library pages | Part of the Data surface PRD |
| Locked decisions in BA-04 | ADRs — accepted from day one |
| Proposed decisions and open questions in BA-04 §11 | RFCs, or ADRs after a prototype decides |
| Ocean objects (Observation, Place, Event, dataset evidence) | An RFC on non-text content types in the platform repo (requested 2026-12-23), with the `ocean` extension tables as the bridge until it lands; ocean-neutral ADRs follow |
| Visual token vocabulary in BA-05 | Carried unchanged into UXS documents |
| Surface descriptions and component patterns in BA-05 | One UXS per surface, verified against prototypes |
| Glossary in BA-00 | Canonical term reference for all Phase 2 authors |
| Data sources in BA-03 (including the six new structured sources) | Source manifests and ingestion jobs in the `ocean` extension; ADRs for data architecture decisions; access, licence and redistribution marked "to verify" are resolved before each job is built |
| Provenance records in BA-06 | Asset credits as JSON in `bathys`; dataset provenance in the platform |
| MCP tools | Last. After the platform's MCP server and tools move to the public platform (an RFC first); out of every early slice |
| Open provenance questions in BA-06 §11 | Licensing tasks to resolve before each surface's content assembly |

---

## 6. The Repositories

`chipi/bathys` is public and is the code repo (operator
decision, 2026-12-22; public since 2026-12-22): concept docs, research notes, the ocean extension, the
web app and the stack in one tree. It depends only on the public
platform. There is no `bathys-ocean` repo, no `bathys-integration`
repo, and no dependency on any private package.

| Repository | What it holds |
|-----------|---------------|
| `chipi/bathys` (public) | This concept package (`docs/concept/`), working notes (`docs/wip/`), research notes (`docs/research/`), ADRs (`docs/adr/`), throwaway prototypes kept as evidence (`prototypes/`), the ocean extension (`ocean/`: ingestion jobs, Bathys's own enrichers such as heatwave detection and region aggregates, API routes), the web app (`web/`) with the clickable mock-up (`web/mockup/`), and `stack/` (lock file pinning the platform commit, the compose stack, stack tests). Today only `docs/` and `prototypes/` exist; `ocean/`, `web/` and `stack/` are 🔶 PROPOSED folder names (BA-04 §13.1) |
| `chipi/infra` (private, existing) | Deployment config, as for Close Listening. The only private part |
| `chipi/podcast_scraper` (platform, public, to be renamed) | The platform Bathys builds on |

The concept package lives in `docs/concept/`. Seven Markdown
files are the working format. PDF versions are generated when the
package is ready to share externally.

---

## 7. Glossary

---

### A

**Anomaly (temperature)**
The difference between a measured value and its long-term
average for the same place and day of year (the climatology).
Bathys always names the climatology an anomaly is measured
against. See also: climatology, marine heatwave.

**Atlas**
The Bathys surface with one page per object: places, species,
vessels, habitats, fleets, expeditions, people, institutions,
events. Each page has a timeline, evidence and related objects.

**Artefact**
A file that belongs to an item: a raw provider file (NetCDF, GeoTIFF) or a rendered output such as a tile or texture. It has a checksum and is not a text body. See BA-06 §3.12.

**Abyssal zone**
The ocean depth zone from 4,000m to 6,000m. Vast flat plains,
very low temperature, very high pressure, no sunlight. Home to
sea cucumbers, brittle stars, and marine snow. See also: depth
zone, hadal zone, marine snow.

**Abyssal plain**
The flat, sediment-covered floor of the deep ocean at 4,000–6,000m.
Covers more of the Earth's surface than any other environment.

**ADR (Architecture Decision Record)**
A Phase 2 document type. Records a single locked architectural
decision. Append-only. Not produced in concept phase.

**Alvin**
The primary US deep-sea research submersible. Operated by WHOI
since 1964. Discovered hydrothermal vents in 1977. Dived to
the Titanic in 1986. Depth rating 6,500m.

**Amphipod**
A crustacean order found at all ocean depths including the hadal
zone. Hadal amphipods thrive under pressures exceeding 1,000
atmospheres.

**Aqua-Lung**
The open-circuit scuba regulator co-invented by Cousteau and
Émile Gagnan in 1943. Made recreational and scientific diving
accessible.

**Argo program**
Approximately 4,000 autonomous profiling floats distributed
across the global ocean. Each dives to 2,000m, collects
temperature and salinity profiles, surfaces to transmit data
via satellite, repeats every 10 days. 30+ contributing nations.

**AUV (Autonomous Underwater Vehicle)**
An unmanned underwater vehicle following a pre-programmed
mission. Examples: Sentry (WHOI), Autosub (NOC). Contrast
with ROV, HOV.

**AWI (Alfred Wegener Institute)**
German federal institution for polar and ocean research,
Bremerhaven. Operates RV Polarstern. Home of Antje Boetius.

---

### B

**Ballesta, Laurent**
French marine biologist, extreme diver, underwater photographer.
Born 1974. Leads the Gombessa Expeditions. First to photograph
the coelacanth at depth (120m) using scuba. 28 consecutive days
at 100m in 2019. Six-time Wildlife Photographer of the Year,
only person to win the Grand Title twice (2021 and 2023). The
direct cultural heir to the Cousteau tradition. Atlas (people) and
Stories (Cousteau collection).

**Bathys**
This project. Named from the Greek root *bathys*, meaning deep.
The root of bathyscaphe, bathymetry, the bathypelagic zone.

**Bathypelagic zone**
The ocean depth zone from 1,000m to 4,000m. The midnight zone.
No sunlight. Bioluminescence is the primary light source.
Anglerfish, dragonfish, giant squid. See also: depth zone.

**Bathymetry**
The measurement of ocean depth and mapping of the seafloor.
Bathymetric data in Bathys comes from GEBCO.

**Biological pump**
The process by which carbon transfers from the ocean surface to
the deep ocean via sinking organic matter. One of the most
important climate-regulating mechanisms on Earth.

**Bioluminescence**
The production and emission of light by living organisms via a
luciferin/luciferase chemical reaction. Present in approximately
76% of deep-sea organisms. In Bathys, the visual language of
deep registers incorporates bioluminescent accent colours.

**Blue Parks**
Science-based certification for marine protected areas meeting
standards for conservation effectiveness. 34 awarded globally
as of 2024.

**Bühlmann ZHL-16C**
The dissolved gas decompression algorithm published by Albert
Bühlmann in revised form in 2002. 16 tissue compartments with
defined nitrogen and helium half-times and M-value coefficients.
The most widely implemented decompression algorithm in dive
computers. Primary model in the Bathys decompression simulator.
See also: decompression, M-value, tissue compartment.

---

### C

**Claim**
A statement Bathys publishes about an object or event. Every
claim is grounded: it links to an observation (dataset, version,
variable, time, area) or to a cited source such as a paper, a
report or a curated record. Claims are written by people or
computed from data, never extracted from text by a model. See
BA-06.

**Climatology**
A long-term average (typically 30 years) of an ocean variable
for each place and day of year. The baseline for anomalies.

**Calypso**
Cousteau's research vessel 1950–1996. A converted British Royal
Navy minesweeper (J826), 40m, purchased for one franc per year
from Loël Guinness. Featured in the Cousteau story collection.

**CCR (Closed-Circuit Rebreather)**
Recirculates exhaled gas, removing CO₂ and adding oxygen.
Produces no bubbles. Extends dive duration and depth compared
to open circuit. Supported in the Bathys decompression simulator.

**Ceiling**
In decompression diving, the minimum depth for safe ascent at
any moment. Calculated from tissue saturation state. Shown
real-time in the Bathys decompression simulator.

**Chemosynthesis**
Biological production of organic compounds using chemical energy
rather than light. The basis of life at hydrothermal vents and
cold seeps. Discovered 1977 when Alvin found hydrothermal vents.

**CMEMS (Copernicus Marine Environment Monitoring Service)**
European ocean data service providing currents, temperature,
salinity, chlorophyll, sea level. Current vector data and
temperature fields, fetched by platform jobs. Licence: see BA-03.

**Cold seep**
Seafloor environment where hydrocarbon-rich fluid seeps through
sediment, supporting chemosynthetic communities. Parallel
ecosystem to hydrothermal vents.

**Conshelf**
Cousteau's Continental Shelf Station program. Three stations:
Conshelf I (Marseille, 1962), Conshelf II (Sha'ab Rumi, 1963),
Conshelf III (Cap Ferrat, 1965). Featured in the Cousteau story
collection.

**Content type**
A kind of item the platform knows how to store and process. The `ocean` extension registers ocean content types: structured records, curated entries and stories, and data items (observations, places, events). A type names its transports, its stages and its own fields (platform ADR-177, ADR-181).

**Coral Triangle**
Tropical Indo-Pacific region covering Indonesia, Malaysia,
Philippines, Papua New Guinea, Timor-Leste, Solomon Islands.
Over 75% of all known coral species and 3,000+ fish species.
The most biodiverse marine region on Earth.

---

### D

**DCS (Decompression Sickness)**
Gas bubbles in tissues and blood from ascending too rapidly.
Ranges from joint pain to paralysis and death. Prevented by
following a decompression schedule.

**DEEPSEA CHALLENGER**
Submersible built by the Acheron Project in Sydney, used by
James Cameron for his solo dive to Challenger Deep on 26 March
2012. 7.3m long, pilot sphere 43 inches diameter. Built over
seven years.

**DEEP (company)**
UK-based company building underwater habitats. Vanguard
(deployed 2025) is the first new subsea habitat in nearly 40
years. Sentinel (planned 2027) targets 225m depth, 8–50 crew.
See the habitat story collections in BA-02.

**Decompression model**
Mathematical model calculating safe ascent rate from depth,
duration, and gas mix. Three models in Bathys: Bühlmann
ZHL-16C, VPM-B, RGBM. Haldane 1908 for historical comparison.

**Decompression simulator**
The centrepiece of the Lab. Interactive tool computing
tissue gas loading and decompression schedules in real time.
Built on real published algorithms. Educational, not a planning
tool.

**Decompression stop**
A pause at a specific depth during ascent to allow inert gas
to safely exit tissues. Required when saturation approaches
the M-value ceiling.

**Depth register**
The visual colour system applied at any given section of Bathys.
Six registers: surface, epipelagic, mesopelagic, bathypelagic,
abyssal/hadal, and the special Cousteau register. CSS custom
property sets. Full specification in BA-05.

**Depth zone**
One of five standard ocean depth classifications: epipelagic,
mesopelagic, bathypelagic, abyssal, hadal. See individual entries.

---

### E

**Evidence drawer**
The interface element that opens a claim to its evidence:
observation references with dataset, version, date and area, or a
cited source for curated content. See BA-05 §8.

**Extension**
A package that adds content types, jobs, routes, enrichers or
tools to the platform without changing it (platform ADR-168).
The `ocean` extension is Bathys's extension.

**Explorer (seafloor and water explorer)**
The main 3D view of Bathys: the camera passes below the sea surface and flies over the seafloor, with temperature and currents at depth shown as a slice, a cross-section or a volume. Built in CesiumJS (ADR-001). Slice 2 (BA-04 §19A).

**Eastern Tropical Pacific corridor**
The ecological network linking Galápagos (Ecuador), Cocos
(Costa Rica), Malpelo (Colombia), Revillagigedo (Mexico),
Coiba (Panama), Gorgona (Colombia). A highway for hammerheads,
whale sharks, and sea turtles tracked by satellite. Globe, Atlas.

**eDNA (Environmental DNA)**
Genetic material from environmental samples — water, sediment,
air — rather than directly from organisms. Reveals every species
present in an area without capturing any. Revolutionising marine
biodiversity surveys. Science (Ocean Technology), Atlas (species).

**Endemic**
A species found naturally only in one specific location. The
Galápagos Marine Reserve has 18.2% endemic marine species.
Shown with a gold badge on Atlas species pages.

**Epipelagic zone**
The ocean depth zone 0–200m. The sunlit zone. Where almost
all marine photosynthesis occurs. Home to coral reefs, most
commercial fish, and the phytoplankton producing half of
Earth's oxygen.

---

### F

**Fendouzhe**
Chinese manned deep-sea submersible. Reached Challenger Deep
November 2020 with a crew of three, to 10,909m. Active.
Operated by IDSSE.

**Five Deeps**
Expedition led by Victor Vescovo 2018–2019 to reach the
deepest point in each of the world's five oceans. Used the
Limiting Factor. Set the deepest manned dive record at 10,928m
in Challenger Deep.

---

### G

**Grounded**
A claim is grounded when it has at least one supporting evidence
link (platform ADR-053): an observation or a cited source.
Ungrounded claims are not published.

**Galápagos Marine Reserve**
133,000 km² UNESCO World Heritage reserve. Nearly 20% endemic
marine species. Convergence of three ocean current systems.
One of the two primary poles of global marine biodiversity
in Bathys alongside Raja Ampat.

**GEBCO (General Bathymetric Chart of the Oceans)**
The international authority for ocean bathymetric mapping.
Produces the global seafloor elevation model at 15 arc-second
resolution. Data backbone of the Bathys globe. Licence: see BA-03.

**GEOMAR**
Helmholtz Centre for Ocean Research, Kiel, Germany. Operates
RV Sonne and RV Meteor.

**Gombessa**
Expedition series led by Laurent Ballesta, each focused on
solving a scientific mystery through extreme diving. Named for
the local name of the coelacanth.

---

### H

**Hadal zone**
The ocean depth zone below 6,000m. Found only in ocean trenches.
Extreme pressure, cold, total darkness. Amphipods, snailfish,
foraminifera, xenophyophores. Named from *bathys* — the same
Greek root as the project name.

**Hass, Hans**
Austrian marine biologist and diving pioneer. Born 1919, died
2013. Developed rebreather diving and underwater camera technology
independently of Cousteau in the 1940s. The forgotten pioneer.
Atlas (people).

**Haldane model**
The first quantitative decompression model, published 1908 for
the Royal Navy. Five tissue compartments, 2:1 supersaturation
ratio. The origin of all modern decompression theory. Included
in Bathys as a historical educational comparison.

**Heliox**
Helium and oxygen breathing gas mixture. Used in extreme deep
diving to eliminate nitrogen narcosis. Supported in the Bathys
decompression simulator.

**HOV (Human-Occupied Vehicle)**
A manned submarine for deep sea research. Examples: Alvin,
Nautile, Shinkai 6500, Limiting Factor, Fendouzhe.

**Hydrothermal vent**
A seafloor fissure from which geothermally heated water emerges.
Black smokers (sulfide-rich, up to 400°C) and white smokers.
Home to chemosynthetic ecosystems — life without sunlight.
Discovered 1977 by Alvin. Science, Atlas (places and species).

---

### I

**IDSSE (Institute of Deep-sea Science and Engineering)**
Chinese Academy of Sciences institute, Sanya. Operates
Fendouzhe and Deep Sea Warrior. China's primary deep-sea
research institution.

**IFREMER**
Institut Français de Recherche pour l'Exploitation de la Mer.
France's primary ocean research institution. Operates Nautile,
RV Pourquoi Pas? and L'Atalante. Co-led the Titanic discovery.

**Indonesian Throughflow**
The current system funnelling warm Pacific water through the
Indonesian Archipelago into the Indian Ocean. Directly
responsible for the extreme biodiversity of Raja Ampat.

**i18n (Internationalisation)**
Designing and building Bathys so it can be adapted for multiple
languages without engineering changes. Bathys is English only
until it is stable, then adds the orrery's 14 locales (BA-04 §12). Implementation uses Paraglide-js (Inlang ecosystem),
consistent with the orrery. See BA-04 §12.

**IOC-UNESCO (Intergovernmental Oceanographic Commission)**
UN body for international ocean science cooperation. Hosts the
Ocean Decade (2021–2030) and co-manages GEBCO.

**IUCN Red List**
Global assessment of species conservation status. Categories
from Least Concern through Extinct. Used in every Bathys
species card. Status changes for marine species are a structured
source (BA-03).

---

### J

**JAMSTEC (Japan Agency for Marine-Earth Science and Technology)**
Japan's primary ocean and earth science institution. Operates
Shinkai 6500, Kaiko ROV (first to full Challenger Deep), RV
Kairei. World-class deep-sea capability.

---

### L

**Limiting Factor**
Submersible used by Victor Vescovo in the Five Deeps. Built by
Triton Submarines. Set the record for deepest manned dive at
Challenger Deep (10,928m) in 2019.

---

### M

**Marine heatwave**
A period when ocean temperature stays unusually warm for its place
and season for several days or more. Bathys states the definition
it uses when it labels one.

**MCP (Model Context Protocol)**
An open protocol through which AI assistants call tools. The
platform runs an MCP server; Bathys adds ocean tools to it only
after that server and its tools move to the public platform. MCP
comes last and is out of every early slice.

**Mobile-first**
A design and development approach where the mobile experience
is designed and built first, and desktop is a progressive
enhancement. Bathys is mobile-first, consistent with the orrery.
All CSS uses `min-width` breakpoints. All layouts begin as
single-column. Performance targets use mobile as the primary
metric. See BA-04 §OQ-02 (revised), BA-05 §9.

**Marine snow**
The continuous shower of mostly organic material falling from
upper ocean to deep seafloor. Primary food source for deep-sea
benthic communities. A major vector of the biological pump.

**MBARI (Monterey Bay Aquarium Research Institute)**
US ocean research institution, Pacific Grove, California.
Operates ROVs Doc Ricketts and Ventana. Produces extensive
open-access deep-sea imagery. A credited data and photography
source for Bathys.

**Mesopelagic zone**
The ocean depth zone 200m–1,000m. The twilight zone. The deep
scattering layer — billions of organisms migrating vertically
each day. The least understood and most ecologically important
zone for carbon cycling.

**Mir-1 and Mir-2**
Soviet/Russian manned deep-sea submersibles. Depth rating 6,000m.
Dived to the Titanic, Bismarck, under Arctic ice. Mother ship:
Akademik Mstislav Keldysh.

**MPA (Marine Protected Area)**
A geographically defined marine space managed for conservation.
~15,000 MPAs (WDPA count, shown with its as-of date) globally, covering approximately 8% of the ocean.
Data source: WDPA. Quality layer: MPA Atlas. Target: 30% by 2030.

**M-value**
In decompression theory, the maximum allowable supersaturation
pressure in a tissue compartment at a given depth. Defined by
the Bühlmann ZHL-16C a and b coefficients per compartment.

---

### N

**Nitrox**
Breathing gas mixture with more oxygen than air (21%), balance
nitrogen. Common mixes: 32% and 36% O₂. Extends no-decompression
limits at moderate depths. Supported in the Bathys simulator.

**NOC (National Oceanography Centre)**
UK's primary ocean research institution, Southampton. Operates
RRS Discovery and RRS James Cook.

---

### O

**Observation**
A measured quantity with its unit, place, time and method —
a day's mean temperature for a region, an Argo profile, a species
occurrence. Observation evidence points to dataset, product
version, variable, time and area. Held in the `ocean` extension's own
tables first; a platform kind later.

**OceanCanvas**
An earlier project of the same author: a daily pipeline that
renders open ocean data (OISST, Argo, OBIS, GEBCO) as generative
art. Its ingestion code is the starting point of the `ocean` extension.

**OISST**
NOAA's Optimum Interpolation Sea Surface Temperature: daily,
global, 0.25° resolution, since 1981. Live in OceanCanvas.

**OBIS (Ocean Biodiversity Information System)**
Primary global database for marine species occurrence records.
100M+ records, 160,000+ species. Used in Bathys species cards
for occurrence distribution maps. IOC-UNESCO. Licence: see BA-03.

---

### P

**Platform**
The intelligence platform Bathys runs on: the public
`podcast_scraper` repo (to be renamed). Postgres is its source of truth; it ingests,
enriches and serves content through extensions. Bathys uses it
for structured ocean data only. See BA-04.

**Pulse**
The Bathys surface for the ocean now: today's anomalies,
heatwaves, bleaching alerts and storm tracks, each with
evidence and a verification status.

**Paraglide-js**
The i18n framework used by Bathys. Part of the Inlang ecosystem
— the same toolchain as the orrery. Framework-agnostic,
TypeScript-first, type-safe translation functions. Used with
SvelteKit, as in the orrery. Translation files
in `messages/` as JSON, one file per locale. See BA-04 §12.

**Pelagic**
Of or relating to the open ocean water column. The pelagic
zones — epipelagic through hadal — are the primary depth
classification system used in Bathys.

**Phytoplankton**
Microscopic photosynthetic ocean surface organisms. Approximately
50% of Earth's oxygen production. Base of almost all marine
food webs. Visualised in Bathys via NASA satellite chlorophyll.

**Pristine Seas**
National Geographic Society project led by Enric Sala.
Scientific expeditions to remote ocean areas followed by
evidence-based advocacy for protection. Has contributed to
protecting over 6.6 million km² of ocean.

**PRD (Product Requirements Document)**
A Phase 2 document type. Makes the user-value argument for a
specific surface or feature. Not produced in concept phase.

---

### R

**Raja Ampat**
Approximately 1,500 islands in West Papua, Indonesia. Over
550 coral species (75% of all known), 1,800+ reef fish species.
The most biodiverse marine area on Earth. Globe, Atlas, Stories.

**RFC (Request for Comments)**
A Phase 2 document type. Explores an open technical question.
The v0.3 refocus leaves open questions (BA-04 §11, BA-03,
BA-06 §11); each becomes an RFC or is settled by an ADR.

**RGBM (Reduced Gradient Bubble Model)**
Decompression model developed by B.R. Wienke extending the
Haldanean dissolved gas model with bubble mechanics. More
conservative on repetitive dives than Bühlmann. The third
model in the Bathys decompression simulator.

**ROV (Remotely Operated Vehicle)**
An unmanned underwater vehicle tethered to a surface ship.
Primary tool for deep-sea exploration and sampling. Examples:
Jason (WHOI), Hercules (OET), SuBastian (Schmidt), VICTOR
6000 (Ifremer).

---

### S

**Source document**
A paper or report that Bathys cites, with its DOI or URI,
publisher, language and licence. Cited, not ingested as content.

**Story**
A curated narrative in Bathys built from platform records:
chapters, maps, charts, optional audio tour. Every claim in a
story carries its evidence.

**Sala, Enric**
Spanish marine biologist. Born 1968. Founder of Pristine Seas.
Contributed to protection of 6.6 million km² of ocean. Key
figure in Galápagos-Cocos Swimway and Revillagigedo National
Park protections. Atlas (people).

**Science Lens**
A toggleable overlay available on every surface bringing scientific
annotations into context. Physics annotations on dive profiles,
zone biology on the globe, decompression physiology on tissue
bars. Each surface renders its own annotations from shared Lens
state.

**Shinkai 6500**
JAMSTEC's primary manned deep-sea submersible. Depth rating
6,500m. Operational since 1989. Over 1,500 dives.

**Shirshov Institute of Oceanology**
Russia's primary ocean research institution, Moscow. Home of
the Mir submersible program.

**SOFAR channel**
A layer at approximately 600–900m depth where sound speed
reaches a minimum. Sound waves refract into this channel and
travel thousands of kilometres. Exploited by whales to
communicate across ocean basins.

**SP-350 Denise (Diving Saucer)**
The first underwater vehicle designed expressly for scientific
exploration. Built by OFRS in France, operated by Cousteau
from 1959. Diameter 2.85m, depth rating 350m, crew of two.
Over 1,500 dives. Featured in the Cousteau story collection.

---

### T

**Thermohaline circulation**
The global ocean circulation system driven by temperature and
salinity differences. Also called the ocean conveyor belt or
AMOC. Regulates climate across the entire planet.

**Thermocline**
A layer where temperature decreases rapidly with depth.
Acoustic and thermal barrier. Used by submarines for
concealment. Science.

**Tissue compartment**
A theoretical model of a body tissue with a specific rate of
gas uptake and release. Bühlmann ZHL-16C uses 16 compartments
with half-times from 4 to 635 minutes. Shown as vertical bars
in the Bathys decompression simulator.

**Transport**
The part of a platform content type that brings items in: a fetcher or reader that returns a record or a file reference, with its metadata. Each source in BA-03 has one (platform ADR-177). Bathys's transports are registered by the `ocean` extension.

**Trimix**
Oxygen, helium, and nitrogen breathing gas mixture. Used in
deep technical diving to reduce nitrogen narcosis while
controlling oxygen partial pressure. Supported in the Bathys
decompression simulator.

**Trieste**
The deep-diving bathyscaphe that carried Don Walsh and Jacques
Piccard to the bottom of Challenger Deep on 23 January 1960.
The first vessel to reach that depth. Built by Auguste Piccard.

---

### V

**Verification status**
The badge every event carries: confirmed (an authority publishes
the event itself), detected (Bathys's own method found it in
provider data) or retracted (withdrawn, or its input data was
revised). See BA-06 §3.11.

**VPM-B (Varying Permeability Model with Boyle's Law compensation)**
Decompression model by David Yount modelling bubble nuclei
formation rather than dissolved gas alone. Produces deeper
stops and shorter shallow stops compared to Bühlmann. The
second model in the Bathys decompression simulator.

---

### W

**WDPA (World Database on Protected Areas)**
Authoritative global database of marine and terrestrial
protected areas. Joint UNEP-WCMC and IUCN project. Updated
monthly. About 15,000 MPAs as polygon geometries (the count
changes monthly; Bathys shows it with its as-of date). Data
source for the MPA overlay; new or changed protected areas are a
structured source (BA-03). Licence: see BA-03.

**WHOI (Woods Hole Oceanographic Institution)**
Primary US private ocean research institution, Woods Hole,
Massachusetts. Operates Alvin, Jason ROV, RV Atlantis.

**WoRMS (World Register of Marine Species)**
Authoritative taxonomic register for all marine species.
Maintained at the Flanders Marine Institute. Used in Bathys
species cards for taxonomy; newly registered species are a
structured source (BA-03). Licence: see BA-03.

---

### X

**Xenophyophore**
A single-celled organism (foraminifera) found in the deep sea,
reaching up to 20cm diameter — the largest single-celled
organisms on Earth. Found at abyssal and hadal depths.

---

### Z

**ZHL-16C**
See Bühlmann ZHL-16C.

---

*Bathys — BA-00 Introduction · v0.4 · December 2026*
*Concept Package · Seven documents · December 2026*
