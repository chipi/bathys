# Bathys — Introduction

## BA-00 · Introduction

> v0.22 · Draft · January 2027
> Written last, read first. Entry point to the Bathys concept
> package. Seven documents total.
> What changed in v0.4: scope is narrowed to the ocean. News,
> news-derived events, a text corpus, ocean podcasts and
> model-extracted claims are out. Six ocean-specific structured
> sources are in. Deployment config moves to the private
> infrastructure repository; everything else is the public
> `chipi/bathys`.
> MCP comes last. The package is
> written to scope v0.4, which amends the v0.3 refocus decisions.
> Phase 1 close (2026-12-23): the audit of §4 ran, the glossary is
> complete, open questions are in BA-04 §21. Status: §4.
> Owner decision, 2026-12-23: Bathys is not an API hub. It offers no
> downloads and no public data API; the API is internal and MCP explains,
> not exports. A provider's values reach its own pages only where that
> dataset's terms allow it (D95; ADR-016).
> What changed in v0.5 (2026-12-24): the owner's decisions of
> 2026-12-23 and 2026-12-24 and the finished mock-up are written in. V1
> is everything the mock-up shows, built in one pass; there are no
> accounts; the glossary takes the mock-up's terms. See the Changelog.
> What changed in v0.6 (2026-12-25): the owner's answers D1 to D22
> are written in; the one build has three parts (D20).
> What changed in v0.7 (2026-12-25): the owner's answers D23 to D57
> are written into this document and BA-02; V1's bar has six
> surfaces, the Lab coming after it (D44).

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
research assets, missions, organizations, people, dive sites); events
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
only, and adds an `ocean` extension to it. The platform collects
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
it is marked ✅ LOCKED with rationale (BA-04 §20 lists each locked
decision with its alternatives); proposals awaiting a prototype or an
ADR are marked 🔶 PROPOSED. Every open question is in one list, BA-04
§21, and is carried into Phase 2.

---

## 2. What This Package Is Not

| Not a... | Because... |
|----------|-----------|
| **PRD set** | Product Requirements Documents come after. |
| **RFC set** | Open questions are listed in BA-04 §21; each marked "likely RFC" names the Phase 2 RFC that takes it. |
| **ADR set** | Technical decisions described here; ADRs live in `docs/adr/` (ADR-001 to ADR-012 record the decisions taken so far); further ADRs come in Phase 2, in `bathys`, the `ocean` extension or the platform repo. |
| **Design spec** | BA-05 establishes the visual language. Per-surface UXS documents are Phase 2: UXS-001 to UXS-010, in `docs/uxs/`. |
| **Build plan** | This package defines what is being built, not when or how. |

---

## 3. Reading Order

| Order | Document | What it answers | Read time |
|-------|----------|----------------|-----------|
| 1st | **BA-00 Introduction** | What is this package and how do I read it? | 10 min |
| 2nd | **BA-01 Vision** | Why does Bathys exist? Who is it for? | 15 min |
| 3rd | **BA-02 Project Concept** | What is being built? All seven surfaces, all user journeys. | 45 min |
| 4th | **BA-03 Data Catalog** | What feeds the platform? Every source, its cadence, rights and status. | 30 min |
| 5th | **BA-04 Technical Architecture** | How is it built? Platform, `ocean` extension, web app; every significant decision with rationale. | 30 min |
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
| BA-00 Introduction | v0.22 | Glossary: Feed; Computed record; Film; Data product; Expeditions, Ships and machines, Long read |
| BA-01 Vision | v0.6 | News, incidents and corpus removed; MCP deferred |
| BA-02 Project Concept | v0.13 | Science holds eleven sections, the coral reef section among them |
| BA-03 Data Catalog | v0.10 | The Natural Earth coastline of the maps drawn by code |
| BA-04 Technical Architecture | v0.17 | Each source is a feed on the platform's scheduler |
| BA-05 Design System | v0.5 | Machine-generated label and news items removed; evidence drawer limited to data and curated evidence |
| BA-06 Provenance & Content Pipeline | v0.5 | Provenance for data, curated content and stories; no extracted claims |

The Step 0 prototypes 01 (the 3D explorer) and 02 (platform data)
have run, and the documents were reviewed again on 2026-12-23
(this package review). The owner decided three points that day:
D1, structured records with no platform text stages for expedition
updates, WoRMS species, Red List and WDPA changes; D2, slice 1 is
data first, with the web globe after the design tokens and the 3D
explorer with Copernicus water as slice 2; D3, build on the current
platform extension group name `podcast_scraper.extensions` and adapt
in one commit when the platform's rename lands. BA-05 still requires
verification against the clickable mock-up, which is built and is the
reference for every screen.

On 2026-12-24 the owner amended D2: V1 is everything the mock-up shows,
not thin slices (ADR-011). It is one V1 and one release, built in three
parts (D20): the static site, then the data side, then the Globe. Where this
package names slice 1 or slice 2, read the part of V1 it describes. This
package cites the owner's answers, D1 to D118, by number.

### Phase 1 completion

Status on 2026-12-23. The concept package is closed except for the
items that wait on the mock-up and on shipping. The table records that
day; the mock-up it waits for is built since.

| Checklist item | Status | Detail |
|----------------|--------|--------|
| All documents (BA-00 to BA-06) exist and are internally consistent | Done | Seven documents. BA-06 is a seventh document that the owner chose to keep; the six-document shape does not apply to it. The audit below ran across all seven |
| The glossary covers every domain term used across the package | Done | 55 terms added (§7), one entry renamed. Proper nouns (vessels, people, institutions) are Atlas content and are not all glossed |
| BA-04 has a consolidated "Open questions for Phase 2" section at the end | Done | BA-04 §21: 57 open questions, each with context, decider and kind. After the walk-through of 2026-12-23 (below): 23 decided, 30 assigned, 4 open |
| Every locked decision in BA-04 has a rationale and alternatives considered | Done | BA-04 §20. Eight locked sections and three table rows had neither and were set back to 🔶 PROPOSED |
| Every surface in BA-02 has a section in BA-05 with screenshots | Partial | All seven surfaces have a BA-05 section (§6.2 to §6.8). There are no screenshots: they wait for the clickable mock-up, which does not exist yet |
| The audit ran and its findings are resolved | Done | Audit 2026-12-23 below. What remains is listed there |
| PDFs generated as the final ship artefacts | Not done, by design | PDFs are generated once, when the package ships, after the mock-up screenshots are in |

### Open questions walk-through 2026-12-23

The owner went through the 57 open questions of BA-04 §21 on
2026-12-23. The results:

| Outcome | Count | Where |
|---------|-------|-------|
| Decided and moved to BA-04 §21.4, with the decision applied in BA-02 to BA-06 and the slice-1 brief | 23 | 19 owner decisions and 4 measure questions (OQ-08, OQ-35, OQ-36, OQ-37) |
| Assigned a closing point: 11 to the planned RFCs (RFC-001 to RFC-004, RFC-006 and the platform RFC) and 18 to a slice or test (12 and 30 at the walk-through; OQ-20 was removed afterward with RFC-005) | 29 | BA-04 §21.1 and §21.3, "Closes at" column; `docs/adr/BA_TA.md` §map |
| Closed or removed after the walk-through (owner, 2026-12-23: Bathys is not an API hub; confirmed 2026-12-24) | 1 | OQ-20 (no dataset releases); BA-04 §21.4. OQ-15 is open again: decide later (owner, 2026-12-24) |
| Still open | 3 | OQ-61 (a main open item: both options revisited before production); OQ-47 and OQ-52 (a first rights check ran 2026-12-23; unread sources stay open; results in `docs/research/2026-12-23-rights-check.md`) |

Three decisions touch earlier text and are worth knowing: the web app
uses no browser storage at all (OQ-18); Bathys's own text, stories and
illustrations are CC BY 4.0 while code stays MIT (OQ-19), and the owner's
own photographs are all rights reserved, shown with the photographer's
permission (D202); and sea ice
and sea level become Globe layers (OQ-62), so the layer list holds
sixteen.

### Audit 2026-12-23

Checked across BA-00 to BA-06: the four problems of gaps, overlaps,
contradictions and inconsistencies. Method: every `BA-0n §x`
reference was checked against the target heading; every `OQ-nn` in
`docs/` was checked against BA-04 §21; every surface, layer, source
and verification status named in one document was looked up in the
others; recurring domain terms were counted per document for
variant names.

**Gaps found and fixed**

- Open questions were scattered over BA-03 §10, BA-06 §11, BA-04 §11,
  §19.5 and inline "Open:" notes, and 18 had no id. All are in BA-04
  §21; the originals are one-line pointers.
- Locked decisions without a stated rationale or alternatives: BA-04
  §20 now holds both for each; eleven were set back to 🔶 PROPOSED.
- BA-04 §6.1 gave no depth register for Pulse and Data, though BA-05
  §6.3 and §6.8 do. Filled in.
- About 55 domain terms were missing from the glossary. Added.

**Overlaps made intentional.** Each has one canonical home; the other
documents point to it.

| Content | Canonical home | Also appears in |
|---------|---------------|-----------------|
| The list of globe layers | BA-04 §3.1 | BA-02 §3, BA-05 §6.2 |
| Event verification status | BA-06 §3.11 | BA-02 §4, BA-05 §8 |
| Method block (form and record) | BA-05 §8 (form), BA-06 §3.10 (record) | BA-02 §5 |
| The evidence rule and shapes | BA-04 §13.5 | BA-06 §3.5, BA-05 §8 |
| Depth registers and tokens | BA-05 §2.1 | BA-04 §6.1 |
| Sources, terms and redistribution | BA-03 | BA-02 §4 and §6, BA-04 §14.1 |
| Storage sizes | BA-04 §14.3 | BA-03 §1 |
| Open questions | BA-04 §21 | BA-03 §10, BA-06 §11 |

**Contradictions found and fixed**

- Stories register: BA-04 said epipelagic to mesopelagic; BA-05 says
  Register 2 by default and Register 5 for Cousteau. BA-04 now follows
  BA-05.
- Globe register: BA-04 locked "surface to abyssal"; BA-05 sets
  Register 1 by default. BA-04 now says so and the row is proposed.
- Token status: BA-05 called token names locked while BA-04 and
  BA-05 §3 said everything waits for the tokens. All now say
  🔶 PROPOSED until the moodboard.
- Browser floors: BA-04 §10.1 locked them while OQ-35 says they are
  unchecked. Set back to proposed. (OQ-35 was decided on 2026-12-23: the floors rise.)
- Wrong cross-references: BA-03 pointed to "BA-04 §5, decision 3 and
  7" (§5 is the decompression engine); now §14.3 and §16.3. BA-04
  §3.2 pointed to BA-05 §4 for the moodboard (§4 is motion); now
  BA-05 §2.1 and §3.

**Inconsistencies fixed** (one name per concept)

| Was | Now |
|-----|-----|
| entity page, entity pages (BA-02, BA-05) | Atlas page. "Entity" stays only as the data-model term of BA-04 §13.4 |
| verification state (BA-02) | verification status; the badge is the verification badge |
| mission card (BA-02) | expedition card; BA-03's `mission` records are glossed as expeditions |
| Source document (BA-00 glossary) | Cited source |
| ocean extension (BA-00) | `ocean` extension |
| Les Requïns Associés (BA-06) | Les Requins Associés |
| the private deployment repo named in BA-00 and BA-04 | the private infrastructure repository |

**Found and recorded, not decided.** Sea ice and sea level appear in
BA-02 and BA-03 for the Globe but have no layer in BA-04 §3.1:
OQ-62 (decided 2026-12-23: both are Globe layers).

**What remains**

- Screenshots in BA-05 and its verification against the mock-up.
- The PDFs.
- The colour contrast audit of every register (OQ-60).
- BA-05 §10 marks five requirements ✅ LOCKED with a stated reason
  but no alternatives; they are accessibility standards and stay
  locked. They are not in BA-04 §20.
- The working notes, kept with the content, are not part of the package
  and are not corrected here.

**Not checked.** The external figures in BA-01 (traced in BA-03
Appendix A, not re-verified). Provider terms marked "to verify". The
performance and size numbers, which no build has measured. The facts
of the Cousteau and habitat stories, which BA-06 §6 requires to be
checked against primary sources before publication.

---

## 5. Phase 1 → Phase 2 Handoff

| Concept package content | Becomes in Phase 2 |
|------------------------|-------------------|
| The seven surfaces in BA-02 | One PRD per surface |
| Credits and Library pages | Part of the Data surface PRD |
| Locked decisions in BA-04 | ADRs — accepted from day one |
| Open questions in BA-04 §21 (RFC, owner decision, prototype/measure) | "Likely RFC" rows become the initial RFC backlog (`docs/adr/BA_TA.md` §map); the others become direct ADRs after a decision or a prototype |
| Ocean objects (Observation, Place, Event, dataset evidence) | `ocean` extension tables shaped to the platform's RFC-141 on non-text content types, which is accepted (2026-12-23) and not built (owner, 2026-12-24); ocean-neutral ADRs follow |
| Visual token vocabulary in BA-05 | Carried unchanged into UXS documents |
| Surface descriptions and component patterns in BA-05 | One UXS per surface, verified against prototypes |
| Glossary in BA-00 | Canonical term reference for all Phase 2 authors |
| Data sources in BA-03 (including the six new structured sources) | Source manifests and ingestion jobs in the `ocean` extension; ADRs for data architecture decisions; access, licence and redistribution marked "to verify" are resolved before each job is built |
| Provenance records in BA-06 | Asset credits as JSON in `bathys`; dataset provenance in the platform |
| MCP tools | Last. After the platform's MCP server and tools move to the public platform (an RFC first); the mock-up does not show them |
| Open provenance questions (listed in BA-06 §11, held in BA-04 §21) | Licensing tasks to resolve before each surface's content assembly |

---

## 6. The Repositories

`chipi/bathys` is public and is the code repo (operator
decision, 2026-12-22; public since 2026-12-22): concept docs, research notes, the `ocean` extension, the
web app and the stack in one tree. It depends only on the public
platform. There is no `bathys-ocean` repo, no `bathys-integration`
repo, and no dependency on any private package.

| Repository | What it holds |
|-----------|---------------|
| `chipi/bathys` (public) | This concept package (`docs/concept/`), research notes (`docs/research/`), ADRs (`docs/adr/`), throwaway prototypes kept as evidence (`prototypes/`), the ocean extension (`ocean/`: ingestion jobs, Bathys's own enrichers such as heatwave detection and region aggregates, API routes), the web app (`web/`) with the clickable mock-up (`web/mockup/`), and `stack/` (lock file pinning the platform commit, the compose stack, stack tests). Today `docs/`, `scripts/`, `prototypes/`, `web/mockup/` and the root README and AGENTS exist; the app itself is not scaffolded, and the folder names `ocean/`, `web/` and `stack/` are 🔶 PROPOSED (BA-04 §13.1) |
| Private infrastructure repository (existing) | Deployment config, as for Close Listening. The only private part |
| `chipi/podcast_scraper` (platform, public, to be renamed) | The platform Bathys builds on |

The concept package lives in `docs/concept/`. Seven Markdown
files are the working format. PDF versions are generated when the
package is ready to share externally.

---

## 7. Glossary

---

### 1

**101**
The first lesson of a science section, such as "Light, 101": two
paragraphs that assume nothing (D45, D60).

### A

**Absorption**
Light being soaked up, by water or by something in it, so that it
goes no farther. Water soaks up red light much more than blue, and
sends more blue than red back to our eyes, so the clear sea looks
blue.

**Abyssal plain**
The flat, sediment-covered floor of the deep ocean, mostly 3,500
to 6,000 m down. With the hills around them, these plains make up
much of the deep seafloor.

**Abyssal zone**
The depth zone from 4,000 to 6,000 m: near-freezing, high
pressure, no sunlight. Sea cucumbers and brittle stars live on its
floor, fed largely by marine snow. See also: depth zone, hadal
zone, marine snow.

**ADR (Architecture Decision Record)**
A Phase 2 document type. Records a single locked architectural
decision. Append-only. ADR-001 (CesiumJS) is the first; ADR-002 to
ADR-012 record the decisions of 2026-12-24, and more come with the
RFCs (`docs/adr/`).

**Algae**
Living things that make their food from light as plants do, but
have no roots, stems, leaves or flowers. Some are single cells
too small to see, and others are large seaweeds. The so-called
blue-green algae are bacteria.

**Alvin**
The primary US deep-sea research submersible. Operated by WHOI
since 1964. Discovered hydrothermal vents in 1977. Dived to
the Titanic in 1986. Depth rating 6,500m.

**Amphipod**
A crustacean order found at all ocean depths including the hadal
zone. Hadal amphipods thrive under pressures exceeding 1,000
atmospheres.

**Ampullae of Lorenzini**
Tiny jelly-filled tubes that open as pores in the skin of sharks and
rays, mostly around the head. With them a shark can sense the very
weak electric fields that living animals give off.

**Anglerfish**
A fish of a large group, most of which draw prey close with a lure
on a stalk on the head. In most of the deep-sea kinds the female’s
lure glows, and the male is far smaller than she is.

**Anomaly (temperature)**
The difference between a measured value and its long-term
average for the same place and day of year (the climatology).
Bathys always names the climatology an anomaly is measured
against. See also: climatology, marine heatwave.

**Aqua-Lung**
The open-circuit scuba regulator co-invented by Cousteau and
Émile Gagnan in 1943. Made recreational and scientific diving
accessible.

**Argo program**
About 4,000 robot floats drift through the world's ocean,
measuring its temperature and saltiness. Most dive to 2,000 m and
come back up every 10 days to send their readings by satellite.
Thirty countries operate floats.

**Artefact**
A file that belongs to an item: a raw provider file (NetCDF, GeoTIFF) or a rendered output such as a tile or texture. It has a checksum and is not a text body. See BA-06 §3.12.

**Atlas**
The Bathys surface for objects: places, species, research assets,
missions, organizations, people, events. Each entry has its own
address, shown as a card that opens a panel, and a feature article
where the object has a story to tell (owner, 2026-12-24; D3). People
and events have no catalogue in V1 (D6).

**Atlas kind**
One of the seven categories of Atlas object: place, species, asset
(research asset), mission, organization, person, event. It is the
`{kind}` in the route `/atlas/{kind}/{id}`. The owner set the three
middle kinds on 2026-12-24 (mockup plan, C5 to C10); they replace
vessel, habitat, fleet, expedition and institution. Person and event
are reserved kinds with no catalogue in V1 (D6).

**Atlas object**
Anything that has a page in the Atlas: a place, species, research
asset, mission, organization, person or event. One name
for the thing; its page is an Atlas page and its category is its
Atlas kind. BA-04 §13.4 calls the curated, non-data kinds
entities.

**Atlas page**
What the address `/atlas/{kind}/{id}` shows for one Atlas object. Every
entry is a page of its own, shown as the catalogue panel; its feature
article, where it has one, is at `/atlas/{kind}/{id}/story` (D3). An
event has a page and no panel (D6). See BA-02 §6, UXS-002, UXS-001.

**Atoll**
A coral reef in the shape of a ring or a horseshoe around a
lagoon. Small islands often sit on the ring.

**Audio tour**
See: guided tour.

**AUV (Autonomous Underwater Vehicle)**
An unmanned underwater vehicle following a pre-programmed
mission. Examples: Sentry (WHOI), Autosub (NOC). Contrast
with ROV, HOV.

**AWI (Alfred Wegener Institute)**
German federal institution for polar and ocean research,
Bremerhaven. Operates RV Polarstern. Home of Antje Boetius.

---

### B

**Backscatter**
Light that the water, and the specks in it, throw back into a
viewer’s eye or a camera. It lies over the view like a veil and
makes things harder to make out.

**Bait ball**
A tight crowd of small fish that have packed together to protect
themselves. Hunters such as dolphins, sharks, tuna and seabirds
come to feed on it.

**Baleen**
Plates that hang in a row down each side of the upper jaw of some
whales, and strain food out of the water. Whales with baleen, such
as blue whales and gray whales, are called baleen whales.

**Ballesta, Laurent**
French marine biologist, extreme diver, underwater photographer.
Born 1974. Leads the Gombessa Expeditions. First to photograph
the coelacanth at depth (120m) using scuba. 28 consecutive days
at 100m in 2019. Six-time Wildlife Photographer of the Year,
only person to win the Grand Title twice (2021 and 2023). The
direct cultural heir to the Cousteau tradition. Atlas (people) and
Stories (Cousteau collection).

**Barrier reef**
A long, narrow coral reef that runs roughly alongside a shore,
some way out. A lagoon, which can be wide and deep, lies between
it and the land.

**Baseline**
The reference a value is compared with, always named where it is
shown. Temperature anomalies use OISST's 1971–2000, the
provider's own; heatwaves are detected against 1982–2011, the
default, and against 1991–2020; the pages show the default, and
none offers the choice yet (D37); Coral Reef Watch uses its own.
See also: climatology.

**Bathymetry**
The measurement of ocean depth and mapping of the seafloor.
Bathymetric data in Bathys comes from GEBCO and, in European and
nearby seas, EMODnet.

**Bathypelagic zone**
The ocean depth zone from 1,000m to 4,000m. The midnight zone. No
sunlight. Bioluminescence is the primary light source. Anglerfish,
dragonfish. See also: depth zone.

**Bathys**
This project. Named from the Greek root *bathys*, meaning deep.
The root of bathyscaphe, bathymetry, the bathypelagic zone.

**Bill (of a fish)**
The long upper jaw of a fish such as a marlin or a swordfish,
shaped like a spear or a sword. Striped marlin can use it to tap
the fish they hunt.

**Binocular vision**
Seeing the same thing with both eyes at once. Where the views of the
two eyes overlap, an animal can better judge how far away something
is.

**Biodiversity**
Biodiversity is the variety of living things on land, in the sea and
in other waters. It counts differences within a species, between
species and between ecosystems. An ecosystem is a community of
living things and their surroundings, working together.

**Black coral**
A black coral is a coral whose skeleton is black and is not made of
hard calcium carbonate. The living polyps around it are often
colourful, so it rarely looks black.

**Black smoker**
A chimney on the sea floor that pours out very hot, dark water. The
dark cloud is tiny grains of minerals that contain metals.

**Bottom trawl**
A heavy net dragged along the sea floor to catch fish and other
animals that live on or near the bottom. It can break what grows
there.

**Breaching**
Leaping out of the water. Some whales do it, and so do devil rays.

**Breath-hold diving**
Diving on a single breath, also called freediving. It is
dangerous: a diver can pass out and drown, and the squeeze of the
water can injure the lungs.

**Brief (refocus brief)**
The v0.3 decision record.
BA-02 to BA-06 cite it as "the brief"; scope v0.4 amends it.

**Brine pool**
A brine pool is a pool of very salty water lying on the sea floor.
Brine is heavier than the seawater around it, so it sinks, and it
can collect in large pools.

**Brine rejection**
As sea water freezes, the growing ice pushes most of the salt out
into the water around it. That water becomes saltier and heavier, and
can sink. Some salty water is caught in small pockets in the ice and
drains out later.

**Brooding coral**
A coral that keeps its young inside its polyps while they grow.
They develop there into larvae, young that can swim.

**By-product mutualism**
When living things gain from each other only as a side effect of
what each does for itself. When striped marlin hunt together, one
marlin's attack can cut a fish off from its school, and another
marlin catches it.

**Bycatch**
Sea animals caught by accident by people who are fishing for
something else. They can be fish, and also sea turtles, seabirds
and sea mammals.

**Bühlmann ZHL-16C**
The dissolved gas decompression algorithm published by Albert
Bühlmann in revised form in 2002. 16 tissue compartments with
defined nitrogen and helium half-times and M-value coefficients.
The most widely implemented decompression algorithm in dive
computers. Primary model in the Bathys decompression simulator.
See also: decompression, M-value, tissue compartment.

**Biological pump**
The process by which carbon transfers from the ocean surface to the
deep ocean via sinking organic matter and in the bodies of animals
that swim down. It helps regulate the amount of carbon dioxide in
the atmosphere.

**Bioluminescence**
Light made by living things through a chemical reaction. Off
California, about three quarters of the animals whose kind could be
judged, drifting or swimming from the surface to 3,900 m, can or
probably can make it. In Bathys, the
visual language of deep registers incorporates bioluminescent
accent colours.

**Bleaching alert**
A warning level from NOAA Coral Reef Watch, worked out from the
HotSpot and the degree heating weeks of a reef: Watch, Warning,
then Alert Levels 1 to 5. It tells the risk from heat, not what
anyone has seen on the reef. Shown as the Bleaching Alerts layer
with CRW's baseline and wording, apart from heatwaves (BA-03
§1.11).

**Blue Parks**
Science-based certification for marine protected areas meeting
standards for conservation effectiveness. 34 awarded globally
as of 2024.

---

### C

**Calcium carbonate**
The material that hard corals use to build their skeletons. Many
shellfish use it to make their shells.

**Caldera**
A caldera is a large volcanic hollow shaped like a basin. Many form
when a great deal of melted rock leaves a store underground and the
ground above collapses. A crater is smaller, and is made mainly by
eruptions blasting rock out.

**Calypso**
Cousteau's research vessel 1950–1996. A converted British Royal
Navy minesweeper (J826), 40m, purchased for one franc per year
from Loël Guinness. Featured in the Cousteau story collection.

**Card**
The tile of one catalogue entry: a picture, a name, a kind, two or
three figures and one curious sentence. It opens the entry's panel.
Other cards in the package (editorial, feature, data) are BA-05
component patterns.

**Catalogue**
A page of cards under a row of kind tiles, with a panel that opens on a
card: research assets, missions, organizations, places and species in
the mock-up. One pattern for every Atlas kind; feature articles are the
exception (owner, 2026-12-24; UXS-002).

**Calving**
Calving, for ice, is the breaking off of pieces from the edge of a
glacier, an ice shelf or an iceberg. The large pieces that float
away are icebergs.

**Catalogue entry**
One object's record in a catalogue, shown as its card and panel. The
entry's address is its Atlas address.

**Cay**
A small, low island of sand, coral or rock in warm seas. One
kind is a mound of sand and broken coral that has built up on a
reef.

**CCR (Closed-Circuit Rebreather)**
Recirculates exhaled gas, removing CO₂ and adding oxygen.
Produces no bubbles. Extends dive duration and depth compared
to open circuit. Supported in the Bathys decompression simulator.

**Ceiling**
In decompression diving, the minimum depth for safe ascent at
any moment. Calculated from tissue saturation state. Shown
real-time in the Bathys decompression simulator.

**Cephalofoil**
The wide, flat head of a hammerhead shark, stretched out to both
sides. The shark’s eyes sit at its two ends, and its nostrils are
far apart.

**Challenger expedition**
A voyage of the British ship HMS Challenger from 1872 to 1876 to
study the ocean. It is seen as the start of modern ocean science.

**Chapter (Science)**
Not used. What the Science page once called a chapter is now a science
section holding science articles (D60). See: science article.

**Chemosynthesis**
Biological production of organic compounds using chemical energy
rather than light. The basis of life at hydrothermal vents and
cold seeps. Known since the 1880s; in 1977 whole communities
living on it were found at vents.

**Chlorophyll**
A colouring that plants and phytoplankton use to catch sunlight.
From the colour of the sea, scientists using satellites can
estimate how much of it is near the surface.

**Cited source**
A paper or report that Bathys cites, with its DOI or URI,
publisher, language and licence. Cited, never ingested as content.
Earlier drafts called it a source document.

**CITES**
An agreement between governments that sets rules for trade
between countries in the wild animals and plants on its lists,
so that this trade does not put their survival in danger. Its
strictest list, called Appendix I, is for species in danger of
dying out that trade affects or may affect, and they may be
traded between countries only in exceptional cases.

**Claim**
A statement Bathys publishes about an object or event. Every
claim is grounded: it links to an observation (dataset, version,
variable, time, area) or to a cited source such as a paper, a
report or a curated record. Claims are written by people or
computed from data, never extracted from text by a model. See
BA-06.

**Cleaner fish**
A small fish that picks parasites off the bodies of larger
animals, mostly other fish, which let it do so. It is a
partnership: the cleaner gets a meal, and the other fish can
lose its pests.

**Climatology**
The usual conditions for a place and time of year, worked out by
averaging many years of measurements, often 30. Those years are
called the baseline. The anomaly maps and the two heatwave
detections each use their own baseline, and each is named.

**CMEMS (Copernicus Marine Environment Monitoring Service)**
European ocean data service providing currents, temperature,
salinity, chlorophyll, sea level. Current vector data and
temperature fields, fetched by platform jobs. Licence: see BA-03.

**Coda**
A short pattern of clicks made by sperm whales. Scientists sort
codas into types by the number of clicks and the gaps between
them.

**Coelacanth**
A coelacanth is a fish with fleshy fins that look like limbs. It
belongs to the lobe-finned fishes, which are closer relatives of
four-limbed animals, from frogs to people, than most fish are.
Coelacanths were thought to have died out 70 million years ago,
until one was found alive in 1938.

**Cold seep**
Seafloor environment where hydrocarbon-rich fluid seeps through
sediment, supporting chemosynthetic communities. Parallel
ecosystem to hydrothermal vents.

**Cold-water coral**
A coral that lives in cold, usually deep water and catches its
food, without the partner algae of most warm-water reef corals.
They can live alone or in colonies, and some kinds build reefs and mounds.

**Collection (story collection)**
A set of stories whose objects are Atlas pages: Cousteau,
Underwater Habitats, Expeditions (BA-02 §5).

**Colophon**
The page for Bathys's own work: its renders, maps, diagrams,
illustrations, writing, fonts and code. It is where Bathys says, once
per section, that its illustrations are generated from written briefs
and checked against references, without naming a product and without
printing a brief (owner, 2026-12-24; D49).

**Coloured dissolved organic matter (CDOM)**
Matter dissolved in water, much of it left by decaying plants and
animals, that soaks up blue light strongly. Where there is a lot
of it, it can turn water yellow or brown.

**Conshelf**
Cousteau's Continental Shelf Station program. Three stations:
Conshelf I (Marseille, 1962), Conshelf II (Sha'ab Rumi, 1963),
Conshelf III (Cap Ferrat, 1965). Featured in the Cousteau story
collection.

**Content type**
A kind of item the platform knows how to store and process. A type names its transports, its stages and its own fields (platform ADR-177, ADR-181). Bathys uses extension tables and platform content types, each where it fits (owner, 2026-12-24). By two readings of the platform's code, not verified by a run, a new content type needs a platform change, and extension tables work today.

**Coral bleaching**
What happens when a stressed coral loses the tiny algae that
live inside it and turns pale or white. A bleached coral is not
dead: it may recover, but if the stress goes on it can die.

**Coral colony**
A group of coral polyps that grew from a first one, each new one
budding from another, and stayed together. In most hard coral
colonies, living tissue joins them.

**Coral cover**
The share of the floor of a reef that living coral covers. Many
counts, such as the worldwide ones, take only hard corals.

**Coral garden**
A coral garden is a place on the sea floor where corals of one or more
kinds stand relatively close together. The corals can be sea fans,
black corals or others, and the bottom can be hard rock or soft
sediment.

**Coral reef**
A structure built up over a very long time from limestone left
by hard corals, seaweeds and other small builders, and bound
into rock. Most corals are made of many tiny, soft-bodied
animals called polyps.

**Coral restoration**
Work by people to help a damaged coral reef recover. One way is
to put young corals or pieces of coral back on the reef.

**Coral Triangle**
A region of tropical seas around Indonesia, Malaysia, the
Philippines, Papua New Guinea, Timor-Leste and Solomon Islands.
About three quarters of the world's kinds of reef-building coral
live there, with more than 3,000 kinds of reef fish. Its shallow
seas hold more kinds of life than any others.

**Coralligenous**
Coralligenous is the name for hard build-ups of lime made by
seaweeds and animals in the Mediterranean Sea. They are built up and
also worn away, so they end up with a very complicated shape, full
of small places to live.

**Coralline algae**
Red seaweeds made hard with calcium carbonate, many of them
growing as pink or purple crusts over rock. Crusts like these
help to bind coral reefs together.

**Core**
A long, thin sample taken out of the sea floor, a rock or a coral by
drilling or pushing a tube into it. Scientists study what is in it
to learn about the past.

**Cornea**
The see-through dome at the front of the eye. Light is bent by its
curve as it passes in, which is part of how the eye focuses. In a
person’s eye in air it does about two thirds of the focusing, and
under water without a mask that part is lost.

**Correction history**
The visible list of corrections and retractions that every record
type carries (BA-06 §3.11).

**Craft model**
A three-dimensional reconstruction of one machine that has worked in
the sea, such as the bathyscaphe Trieste, drawn from its sources as it
was on a stated day. It is Bathys's own illustration: every part says
how sure its shape and size are, and every part that a source does not
give says so.

**Credits**
The page on the Data surface that lists pictures and datasets with
their licence and credit (D47), rendered from provenance records
(BA-06 §9).

**Crown-of-thorns starfish**
Any of a few closely related large starfish of the Indian and
Pacific Oceans, covered in spines that carry venom, which eat
living coral. When their numbers explode, they can badly damage
a reef.

**Curated content**
Entries authored as files in the web repository and reviewed by
commit (owner, 2026-12-24): missions, research assets, organizations,
people, species cards, places including dive sites, feature articles
and Science text (BA-03 §6). Each item is a curated entry. Its text
may be drafted with a language model and is reviewed before it ships
(ADR-002). An entry is shown only when every fact in it has a source;
one source of any kind is enough and a primary source is preferred
(D11).

**Cyanobacteria**
Cyanobacteria are bacteria that make their food from sunlight and
give off oxygen. Some of the smallest drift in the sea in enormous
numbers. See also: Great Oxidation Event, stromatolite.

---

### D

**Computed record**
One sentence about something new in a source, a period's figure or an event, computed by code from
the numbers held, which the platform stores as an item. No model writes it (ADR-033).

**Data product**
One question about the sea that Bathys answers in one place: worked out by one daily command under
a versioned method, checked before it is published, with a page and a history of its own
(RFC-023, proposed). Surfaces show it and work nothing out.

**Data story**
A story form where the data is the plot. Written by a person,
drawn from platform data, closed by a method block (BA-02 §5). The collection of them is shown as **The sea is
changing**; its key and addresses keep `data-stories`.

**Data (surface)**
The Bathys surface at `/data`, named "Sources and credits" (owner,
2026-12-23): each source with its licence, credit line and a link to
the provider's own download, then Credits and Library (BA-02 §9). It
serves no data.

**Dataset**
A source product Bathys ingests, such as OISST v2.1, with its
platform record: version, coverage, licence and redistribution
(BA-06 §3.2).

**Dataset release**
Removed (owner, 2026-12-23). Bathys offers no dataset downloads; it is
not an API hub (BA-04 §16).

**DCS (Decompression Sickness)**
Illness caused by bubbles of gas that form in the body after the
pressure on it falls. The bubbles come from gas that dissolved
while the pressure was high, and the illness is also called the
bends. It can cause joint pain, paralysis or death.

**Dead zone**
A dead zone is water, mostly near the bottom along a coast, with
so little oxygen that many animals leave it or die. The shortage
of oxygen is called hypoxia. See also: oxygen minimum zone.

**Decibel**
A unit for comparing how strong sounds are, in which 10 more means
ten times the power. Under water the counting starts from a
different point than in air, and water is much denser, so a number
of decibels under water cannot be set straight beside one in air.

**Decompression model**
Mathematical model calculating safe ascent rate from depth,
duration, and gas mix. Three models in Bathys: Bühlmann
ZHL-16C, VPM-B, RGBM. Haldane 1908 for historical comparison.

**Decompression simulator**
The centrepiece of the Lab. Interactive tool computing
tissue gas loading and decompression schedules in real time.
Built on real published algorithms. Educational, not a planning
tool. It comes after V1 (D4).

**Decompression stop**
A pause at a specific depth during ascent to allow inert gas
to safely exit tissues. Required when saturation approaches
the M-value ceiling.

**DEEP (company)**
UK-based company building underwater habitats. Vanguard
(deployed 2025) is the first new subsea habitat in nearly 40
years. Sentinel (planned 2027) targets 225m depth, 8–50 crew.
See the habitat story collections in BA-02.

**Deep scattering layer**
A layer in the sea, crowded with animals, that bounces back the
sound of a ship's echo sounder. Many of its animals swim up
towards the surface at night and go back down at dawn.

**DEEPSEA CHALLENGER**
Submersible built by the Acheron Project in Sydney, used by
James Cameron for his solo dive to Challenger Deep on 26 March
2012. 7.3m long, pilot sphere 43 inches diameter. Built over
seven years.

**Depth register**
The visual colour system applied at any given section of Bathys.
Six registers (numbered 0 to 5 in BA-05): surface, epipelagic, mesopelagic, bathypelagic,
abyssal/hadal, and the special Cousteau register. CSS custom
property sets. Full specification in BA-05.

**Depth zone**
One of five standard ocean depth classifications: epipelagic,
mesopelagic, bathypelagic, abyssal, hadal. See individual entries.

**Devil ray**
A fish with a flat body, related to sharks, that filters its food
from the water. Devil rays are close relatives of the manta rays.

**DHW (degree heating weeks)**
A running sum of recent heat at a reef. Coral Reef Watch counts
every HotSpot of 1 °C or more over the last 12 weeks, each day
as a seventh of a week. One week at 1 °C above the hottest usual
month makes 1 degree heating week. Alert Level 2 starts at 8
(BA-02 §5). Pulse calls one a heat week.

**Diel vertical migration**
A daily journey that many sea animals make, up towards the surface
to feed at night and down into darker water by day. Staying deep
in daylight helps them keep away from hunters.

**Diffusion**
The spreading of molecules from where there are many to where
there are few, because they move about at random. The bigger the
difference over the same distance, the faster they spread.

**Diving response**
The body’s answer to a held breath, made stronger by water on the
face: the heart slows and some blood vessels narrow. It saves
oxygen, and seals show it strongly.

**Drag**
The force that works against something moving through water or
air. It acts the opposite way to the movement.

---

### E

**Eastern Tropical Pacific corridor**
The ecological network linking Galápagos (Ecuador), Cocos
(Costa Rica), Malpelo (Colombia), Revillagigedo (Mexico),
Coiba (Panama), Gorgona (Colombia). A highway for hammerheads,
whale sharks, and sea turtles tracked by satellite. Globe, Atlas.

**Echolocation**
Finding things by sending out sounds and listening for the echoes.
Certain whales and dolphins use it to work out what is in the water around them, and it helps them track down a meal.

**Eddy**
A current of water that goes round in a circle. In the sea,
eddies can bring nutrients up from colder, deeper water.

**Long read**
The visible name of a feature article, everywhere a reader sees it; the list of them is headed
"Long reads". Documents, keys and addresses keep "feature article".

**eDNA (Environmental DNA)**
Genetic material that living things leave behind, collected from
water, sediment, soil or air. It can show many species that are
present without catching any, though not all.

**El Niño**
A change in the winds and the water of the Pacific Ocean that
returns every two to seven years, on average. The winds that blow
from east to west along the equator, called trade winds, weaken,
and warm water moves back east, towards the Americas.

**Endemic**
A species found naturally only in one specific location. The
Galápagos Marine Reserve has 18.2% endemic marine species.

**Entanglement**
Getting caught or wrapped in fishing gear or rubbish in the sea.
It can tire an animal, stop it feeding properly, badly hurt it or
kill it.

**Entity**
A data-model term (BA-04 §13.4): an Atlas object that is a person,
organization, research asset, species or mission, as opposed to a
place, observation or event. Pages are not called entity pages;
they are Atlas pages.

**Epipelagic zone**
The top layer of the ocean, from the surface to 200 m down, also
called the sunlit zone. Almost all photosynthesis in the sea
happens here. It is home to shallow coral reefs and to
phytoplankton, which make about half of the oxygen produced on
Earth each year. The zone is essential for fisheries.

**Equatorial Undercurrent (Cromwell Current)**
The Equatorial Undercurrent is a current below the surface of the
Pacific that flows eastwards along the Equator. Where it meets the
western Galápagos Islands, some of its cold water is forced up to
the surface. It is also called the Cromwell Current, and in strong
El Niño years it weakens greatly or even disappears.

**Essay**
A story form: a long illustrated piece read in sequence, linking
to the objects it mentions (BA-02 §5).

**Event**
Something that happened in a period at a place, detected from data
or taken from a structured feed: a marine heatwave, a bleaching
alert, a storm track. It carries evidence and a verification
status, and has its own Atlas page (BA-02 §4).

**Evidence**
The record that ties a number or a claim to its origin. For data:
dataset, product version, variable, time, area, and the checksum
of the stored raw file. For curated content and stories: a cited
source. The evidence drawer shows it (BA-04 §13.5, BA-06).

**Evidence drawer**
The interface element that opens a claim to its evidence:
observation references with dataset, version, date and area, or a
cited source for curated content. See BA-05 §8.

**Expeditions**
The visible name of the catalogue of missions.

**Explainer**
A generated diagram inside a science article that shows how something
works, with numbered marks and a key set by the page and no text in the
picture (D65, D66).

**Explorer (seafloor and water explorer)**
The main 3D view of Bathys: the camera passes below the sea surface and flies over the seafloor. Temperature and currents at depth, shown as a slice, a cross-section or a volume, are the water column and come after V1 (D30). Built in CesiumJS (ADR-001). Part 3 of the build (D20; BA-04 §19A).

**Extension**
A package that adds content types, jobs, routes, enrichers or
tools to the platform without changing it (platform ADR-168).
The `ocean` extension is Bathys's extension.

---

### F

**Feature article**
The long form of an Atlas entry: a magazine piece with a photo, a map,
a drawing and about 2,000 words, for a subject with a story to tell,
such as a migration or a home range (UXS-001). It gets an independent
scientific review before it is finished. The mock-up's Atlas page
lists some as "Journeys".

**Feed**
One source's daily or weekly work as a single job: its commands in their order (ADR-033).

**Fendouzhe**
Chinese manned deep-sea submersible. Reached Challenger Deep
November 2020 with a crew of three, to 10,909m. Active.
Operated by IDSSE.

**Film**
A short run inside a visit's three-dimensional scene, made of shots on one clock, that starts with a press and can
be taken hold of at any moment. Its sentences have sources, and the screen says what in it is our own (RFC-024).

**Final (product state)**
A day's value from NCEI's final file, which replaces the
preliminary one. See: product state, preliminary.

**Five Deeps**
Expedition led by Victor Vescovo 2018–2019 to reach the
deepest point in each of the world's five oceans. Used the
Limiting Factor. Set the deepest manned dive record at 10,928m
in Challenger Deep.

**Fjord**
A fjord is an arm of the sea, usually long and narrow, with steep
sides, in a valley that a glacier dug and the sea later flooded. It
often has a shallow lip of the sea floor, called a sill, near its
mouth.

**Flukes**
The two halves of a whale's tail. Their shapes and marks help
people tell one whale from another.

**Fluorescence**
Taking in light of one colour and giving it off again as a
different colour, as some fish and corals do. It is not
bioluminescence, which is light that a living thing makes by a
chemical reaction.

**Focal point**
The point recorded with a picture that stays in view when a frame crops
it.

**Fossil reef**
A reef of the distant past, kept as rock, sometimes now on dry
land. Its builders may be quite unlike the corals of today.

**Freshness stamp**
The "as of" date, product and version shown on every live number
and chart. A number without one is a bug (BA-05 §8).

**Freshwater lens**
A layer of fresh water in the ground of a small island, floating on
the salt water beneath. Rain fills it, and sea water washing over the
island can spoil it.

**Fringing reef**
A coral reef that grows close along a shore. Some grow around
islands far out in the ocean.

---

### G

**Galápagos Marine Reserve**
133,000 km² UNESCO World Heritage reserve. Nearly 20% endemic
marine species. Convergence of three ocean current systems.
One of the two primary poles of global marine biodiversity
in Bathys alongside Raja Ampat.

**Gallery**
The pictures of one catalogue entry, the hero included: five items at
most, one of which may be a video.

**GEBCO (General Bathymetric Chart of the Oceans)**
The international authority for ocean bathymetric mapping.
Produces the global seafloor elevation model at 15 arc-second
resolution. Data backbone of the Bathys globe. Licence: see BA-03.

**GEOMAR**
Helmholtz Centre for Ocean Research, Kiel, Germany. Operates
RV Sonne and RV Meteor.

**Gill net**
A wall of netting that hangs in the water to catch fish. Other
animals, such as sea turtles, can get caught in it too.

**Gill plate**
One of the rows of small leaf-like lobes on the gills of mantas and
devil rays, which keeps food back as water passes. People also sell
the plates dried, which is one reason these rays are fished.

**Glider**
An underwater robot with fins like wings and no propeller, which
moves forward by slowly sinking and rising. It travels on its own
and can gather readings for weeks or months.

**Globe**
The Bathys surface at `/globe` (D2): a 3D globe with data layers and
a time scrubber, and the way down into the explorer (BA-02 §3).

**Gombessa**
Expedition series led by Laurent Ballesta, each focused on
solving a scientific mystery through extreme diving. Named for
the local name of the coelacanth.

**Grazer**
An animal that feeds on plants or algae. On coral reefs,
parrotfish, surgeonfish and sea urchins are important grazers.

**Great Oxidation Event**
The Great Oxidation Event is the first great rise of oxygen in the
Earth’s air, which began about 2.4 billion years ago. Its exact
dates, and how long oxygen took to stay, are still being studied.
See also: cyanobacteria.

**Grounded**
A claim is grounded when it has at least one supporting evidence
link (platform ADR-053): an observation or a cited source.
Ungrounded claims are not published.

**Guided tour**
A story form: an ordered list of narrated episodes, each with timed
stages that drive the interface (BA-02 §5, RFC-008). Also written
"audio tour" in this package, which names the same thing. Not in V1;
it comes after (D18).

**Grounding line**
The grounding line is the place where ice flowing off the land
begins to float. On the land side the ice rests on rock or mud; on
the sea side there is water underneath.

**Guyot**
A seamount with a fairly smooth, flat top. Some are old volcanic
islands that waves, wind and rain wore down before they sank below
the sea.

**Gyre**
A large system of ocean currents that turn round together. There
are five major ones: two in the Pacific, two in the Atlantic and
one in the Indian Ocean.

---

### H

**Hadal zone**
The ocean depth zone below 6,000m. Found mostly in ocean trenches.
Extreme pressure, cold, total darkness. Amphipods, snailfish,
foraminifera, xenophyophores. Named after Hades, the Greek god of
the underworld.

**Haldane model**
The first quantitative decompression model, published 1908 for
the Royal Navy. Five tissue compartments, 2:1 supersaturation
ratio. The origin of all modern decompression theory. Included
in Bathys as a historical educational comparison.

**Hammerhead shark**
A shark with a wide, flat head stretched out to both sides, with an
eye at each end. Scientists call this head a cephalofoil.

**Harmful algal bloom**
A harmful algal bloom is a runaway growth of algae that has toxic or
harmful effects. It can harm people, fish, shellfish, sea mammals and
birds.

**Hass, Hans**
Austrian marine biologist and diving pioneer. Born 1919, died
2013. Developed rebreather diving and underwater camera technology
independently of Cousteau in the 1940s. The forgotten pioneer.
Atlas (people).

**Haul-out**
To haul out is to leave the water and come onto land or ice. A
place where sea lions come ashore to rest, without breeding there,
is also called a haul-out.

**"Here today"**
The block of an entry's panel that shows today's values at a place and its
record count. A route answers it at run time, and it says so when the
values are not available (TA §contracts/route-table).

**Hermetic build**
A build of one commit that makes no network call and gives the same output
each time (TA §constraints/hermetic-build, proposed).

**Highlight card**
The small card a press on the Globe opens: name, one line, one picture,
and one button that opens the Atlas panel over the Globe (D17). For an
event the button opens the event's page (D6). A "Show all" link shows only
where the card's layer is live in V1 (D57).

**Heliox**
Helium and oxygen breathing gas mixture. Used in extreme deep
diving to eliminate nitrogen narcosis. Supported in the Bathys
decompression simulator.

**Hero**
The main picture of an entry or an article. A catalogue hero is a
picture of the thing itself scored 4 or 5; where none reaches that, a
real photograph at 3 stays, and our own drawing takes its place only at
2 or below or where there is none (D28).

**High-pressure nervous syndrome**
Trembling, feeling sick and clumsiness that can come over divers
breathing helium mixtures at great pressure. It is worse at
greater pressure and when the pressure rises fast, and its cause
is not known.

**Home**
The front page at `/`, with the ocean today first (D2). The Globe is at
`/globe`.

**HotSpot (reef heat)**
On the reef maps of Coral Reef Watch, how far the sea surface is
above the usual temperature of the hottest month at that place.
When it is 1 °C or more, it is added into the degree heating
weeks.

**House graphics**
Illustrations Bathys makes itself with an image model from a written
brief, in fixed styles, and checks against a reference: silhouettes,
plates, diagrams, blueprint and logbook story drawings. A caption says
"Bathys illustration" and what it was checked against (owner,
2026-12-24).

**HOV (Human-Occupied Vehicle)**
A crewed submersible for deep-sea research. Examples: Alvin,
Nautile, Shinkai 6500, Fendouzhe, Bakunawa (formerly Limiting
Factor).

**Hydrophone**
A microphone for use under water. It picks up and records sounds
coming from all directions.

**Hydrothermal vent**
A place on the sea floor where water heated inside the rock comes
out, feeding life that runs on chemical energy instead of sunlight.
Its black smokers can be about 350 °C, and over 400 °C has been
measured; discovered in 1977.
Science, Atlas (places and species).

---

### I

**i18n (Internationalisation)**
Designing and building Bathys so it can be adapted for multiple
languages without engineering changes. Bathys is English until it is
stable (D1), then adds the orrery's 14 locales, translated at build time by
the owner's own service with this glossary as fixed terms (ADR-002;
BA-04 §12). Implementation uses Paraglide-js (Inlang ecosystem),
consistent with the orrery.

**Ice shelf**
An ice shelf is a thick slab of floating ice joined to the coast, in
most cases land ice that has flowed out over the sea. It is not the
same as the much thinner sea ice that freezes from the sea each
winter. Most of the world's ice shelves fringe Antarctica, where they
are fed mainly by glaciers and snowfall.

**Ice sheet**
An ice sheet is a mass of glacier ice on land that covers more than
50,000 square kilometres. Today there are two, on Greenland and
Antarctica. Ice sheets build up from snow over thousands of years
and spread slowly outwards under their own weight.

**IDSSE (Institute of Deep-sea Science and Engineering)**
Chinese Academy of Sciences institute, Sanya. Operates
Fendouzhe and Deep Sea Warrior. China's primary deep-sea
research institution.

**IFREMER**
Institut Français de Recherche pour l'Exploitation de la Mer.
France's primary ocean research institution. Operates Nautile,
RV Pourquoi Pas? and L'Atalante. Co-led the Titanic discovery.

**Import**
The step that loads keys, relations, geometry and dates from the
curated files into the `ocean` extension's tables, for search and
joins. Its direction is files to rows; its rules are proposed (RFC-004;
TA §contracts/curated-import).

**Indonesian Throughflow**
The movement of water from the Pacific Ocean into the Indian Ocean
through the seas and straits of Indonesia. It is the only pathway
between ocean basins in the tropics, and it carries heat and fresh
water from one ocean to the other.

**Interactive figure**
A figure on a page of its own that a reader moves: down a column of
water, along a dive, through the years or the weeks. A science article
that uses one shows a still of it and a link (PRD-008; ADR-027). The
depth column is the first.

**Internal tide**
A wave inside the sea that rises and falls in time with the tide,
made where tidal currents run over a rough sea floor. As it dies
away, its energy helps to mix warmer and colder water.

**IOC-UNESCO (Intergovernmental Oceanographic Commission)**
UN body for international ocean science cooperation. Hosts the
Ocean Decade (2021–2030) and co-manages GEBCO.

**Island mass effect**
The extra phytoplankton, tiny plant-like drifters, found in the
water close around an island or atoll. It is found around most
coral islands and atolls that have been studied in the Pacific.

**IUCN Red List**
Global assessment of species conservation status. Categories
from Least Concern through Extinct. Status changes for marine species are a structured
source (BA-03).

---

### J

**JAMSTEC (Japan Agency for Marine-Earth Science and Technology)**
Japan's primary ocean and earth science institution. Operates
Shinkai 6500, Kaiko ROV (first to full Challenger Deep), RV
Kairei. World-class deep-sea capability.

**Jerlov water type**
A class of sea water, sorted by how fast daylight fades as it goes
down into it. Open-ocean water has the types I to III and coastal
water the types 1 to 9, and type I is the clearest.

---

### K

**Kelp forest**
A kelp forest is a dense stand of kelp, large brown algae that grow in
cool coastal water. Kelp is not a plant: it holds on to rock with a
root-like holdfast and reaches up towards the light.

**Kind tile**
One of the tiles at the top of a catalogue page, one per kind that has
an entry, with a picture, the kind's name and its count.

**Krill**
Small shrimp-like animals of the open ocean. Around Antarctica, one
kind, Antarctic krill, is the food that most large animals count on,
fish and whales included, whether the animal eats that krill itself
or eats something that did.

---

### L

**La Niña**
The opposite of El Niño: a time when the trade winds blow harder
than usual along the equator in the Pacific. They push more warm
water towards Asia, and the eastern Pacific is cooler than
usual.

**Lab**
The Bathys surface for interactive instruments: the decompression
simulator, the freediving model, physics explorers (BA-02 §8). It comes
after V1, with the simulator; in V1 the two instruments, light at depth
and pressure at depth, sit inside Science (D4, D44).

**Lagoon**
A stretch of sea water partly cut off from the open sea by a
reef or a bar of sand. An atoll has one in its middle.

**Larva (plural larvae)**
A young animal in an early form, often looking quite unlike the
adult it will become. Many sea animals, such as corals and fish,
drift in the water as larvae.

**Larvacean**
A small drifting sea animal, shaped like a tadpole, that lives inside a house made of slime.
Most kinds are under a centimetre long, but giant larvaceans grow
to between 3 and 10 centimetres.

**Lateral line**
A system of tiny sense organs on a fish’s head and along both
sides of its body, which feels movements in the water. It can
help a fish find prey, keep away from hunters and swim in a
school.

**Layer (globe layer)**
One toggleable data layer on the Globe, such as temperature
anomaly or marine heatwaves. BA-04 §3.1 holds the single list of
sixteen.

**Lens note**
The panel the Science Lens shows beside the page: one marked term at a
time, with two sentences from the glossary, a link to its science article
or glossary entry, and previous and next (D5; IA §shell-regions).

**Library**
The page on the Data surface that groups every source by kind, sorted
before V1 and without the link audit's codes (D47; BA-02 §9).

**Limiting Factor**
Submersible used by Victor Vescovo in the Five Deeps. Built by
Triton Submarines. Set the record for deepest manned dive at
Challenger Deep (10,928m) in 2019.

**Longline**
A long fishing line set with baited hooks. Sharks, sea turtles,
whales and dolphins can get caught on it by mistake.

---

### M

**Magnetoreception**
The sense that lets an animal feel the Earth's magnetic field. Sea
turtles, salmon and a few other animals use it to find their way
on long journeys.

**Manta ray**
A large flat fish, related to sharks, with wide fins shaped like
wings, that sieves small animals from the sea. Mantas and devil
rays belong to one genus, a group of close relatives, called Mobula.

**Mantle**
The thick layer of hot rock inside the Earth, below the crust, which
is the thin outer layer. The mantle is about 2,900 kilometres thick.

**Marae**
A marae is a sacred ceremonial and social space found throughout
Polynesia. In the Society Islands marae have developed into paved
courtyards with a rectangular platform, called an ahu, at one end. The
ancient ones there were most often built of volcanic stone or coral.

**Marine corridor**
A marine corridor is a stretch of sea that is managed so that
living things can go on moving between places, often between
protected areas. One in the eastern Pacific joins waters of
Ecuador, Costa Rica, Colombia and Panama, whose governments set it
up together in 2004.

**Marine heatwave**
A period when ocean temperature stays unusually warm for its
place and season for several days or more. Bathys states the
definition it uses when it labels one, and the baseline: it
detects against 1982–2011, the default, and against 1991–2020.
No page offers the reader that choice yet (D37).

**Marine snow**
A steady fall of flakes, made mostly of matter from living things,
that sinks from the upper ocean to the floor far below. Animals on
the deep sea floor get most of their food from above, and it usually
arrives as marine snow. It is also how most of the carbon that
reaches the deep sea gets there.

**Maximum monthly mean**
The usual sea temperature of the warmest month of the year at
one place. Coral Reef Watch works out the usual temperature for
each of the twelve months and takes the highest.

**MBARI (Monterey Bay Aquarium Research Institute)**
US ocean research institution, Pacific Grove, California.
Operates ROVs Doc Ricketts and Ventana. Produces extensive
open-access deep-sea imagery. A credited data and photography
source for Bathys.

**MCP (Model Context Protocol)**
An open protocol through which AI assistants call tools. The
platform runs an MCP server; Bathys adds ocean tools to it only
after that server and its tools move to the public platform. MCP
comes last and the mock-up does not show it. Bathys's MCP explains, with
citations and links; it does not export data (owner, 2026-12-23).

**Meltwater plume**
A meltwater plume is a rising stream of water that forms where
meltwater from a glacier comes out into the sea below the surface. It
drags some of the deeper sea water up with it.

**Meltwater pulse**
A meltwater pulse is a sudden, fast rise of the sea, caused by large
amounts of water from melting ice sheets reaching the ocean. A study
of corals drilled off Tahiti dated one such pulse to between about
14,650 and 14,310 years ago. A later study of the same cores argues
that it may have begun some 300 years earlier.

**Mesopelagic zone**
The ocean depth zone 200m–1,000m. The twilight zone. Home of the
deep scattering layer, animals that rise at night to feed;
important in carrying carbon downwards, and still little known.

**Method block**
The seven-part block that closes every data story and Pulse chart:
What it shows, Why it matters, How it was made, Data robustness,
Caveats, What it's not, Sources. Its data form is the method
record (BA-06 §3.10).

**Mid-ocean ridge**
The chain of underwater mountains, running through every ocean,
where the plates of the Earth’s outer shell move apart. New sea
floor forms there.

**Mir-1 and Mir-2**
Soviet/Russian manned deep-sea submersibles. Depth rating 6,000m.
Dived to the Titanic, Bismarck, under Arctic ice. Mother ship:
Akademik Mstislav Keldysh.

**Mission**
An Atlas kind, shown to a reader as Expeditions (route `mission`): what instruments were sent to do. An expedition, a
cruise, a single dive that is notable on its own, or a programme
(Argo, GO-SHIP, ocean drilling, the UN Ocean Decade) whose parts are
child missions. Each links to its research assets and to who ran
it. A dive within a cruise is an event of that mission. An expedition
or a dive carries a story of dated story beats in its panel; a
programme does not (owner, 2026-12-24). Missions are chosen, not
loaded in bulk.

**Mixed layer**
The top layer of the sea, stirred by wind and waves until its
temperature and saltiness are nearly the same all through. Its
thickness changes with the day, the season and the place.

**Mobile-first**
A design and development approach where the mobile experience
is designed and built first, and desktop is a progressive
enhancement. Bathys is mobile-first, consistent with the orrery.
All CSS uses `min-width` breakpoints. All layouts begin as
single-column. Performance targets use mobile as the primary
metric. See BA-04 §21.4 (OQ-02), BA-05 §9.

**Mock-up**
The clickable mock-up of the surfaces in `web/mockup/`, with its
review rounds on the progress page. It is the reference for every
screen, and V1 is everything it shows (owner, 2026-12-24), apart from
what a later answer moves out or holds back (see: V1). The
visual contracts are verified against it; BA-05 is not yet.

**Model view**
The view of a research asset's Atlas entry that shows its craft model,
at the entry's address with `/model` at the end. An entry without a
craft model has no Model view.

**Monsoon**
A wind that turns round with the seasons, blowing from one side for
part of the year and from another for the rest. Over South Asia it
brings heavy rain in summer.

**Moodboard**
The set of visual-direction picks that comes before the design
tokens (BA-05 §3). The tokens wait on it.

**MPA (Marine Protected Area)**
A geographically defined marine space managed for conservation.
About 10 % of the ocean is in protected or conserved areas
(Protected Planet, April 2026). Target: 30 % by 2030. Data source:
WDPA; a count of areas is shown with that file's as-of date.
Quality layer: MPA Atlas.

**Multibeam sonar**
A sonar that sends out many beams of sound at once, spread like a
fan. It measures the depth below and out to each side, and so maps a
whole strip of sea floor at a time.

**M-value**
In decompression theory, the maximum allowable supersaturation
pressure in a tissue compartment at a given depth. Defined by
the Bühlmann ZHL-16C a and b coefficients per compartment.

**Mysid**
A small animal that looks like a shrimp. The females carry their
eggs in a pouch, and the young come out looking like small adults.

---

### N

**Nitrogen narcosis**
A dulling of the mind from breathing nitrogen at high pressure. It
can spoil judgement and skill, and make a diver feel that all is
well when it is not.

**Nitrox**
Breathing gas mixture with more oxygen than air (21%), balance
nitrogen. Common mixes: 32% and 36% O₂. Extends no-decompression
limits at moderate depths. Supported in the Bathys simulator.

**No-take zone**
A part of the sea where nothing may be taken out, so fishing is banned
there.

**NOC (National Oceanography Centre)**
UK's primary ocean research institution, Southampton. Operates
RRS Discovery and RRS James Cook.

**Nursery area**
A place where young sharks or rays are found more often than
elsewhere. They stay or come back for long periods, and the place
is used year after year.

---

### O

**OBIS (Ocean Biodiversity Information System)**
A global database of records of where marine species have been found.
100M+ records, 160,000+ species. IOC-UNESCO. Licence: see BA-03.

**Observation**
A measured quantity with its unit, place, time and method —
a day's mean temperature for a region, an Argo profile, a species
occurrence. Observation evidence points to dataset, product
version, variable, time and area. Held in the `ocean` extension's own
tables, shaped to the platform's RFC-141, which is accepted and not
built (owner, 2026-12-24).

**Ocean acidification**
A slow change over many years that makes sea water more acid,
caused mainly by the ocean taking in carbon dioxide from the
air. The sea has not turned acid: it is still alkaline, the
opposite of acid, but less so than before.

**Ocean front**
A boundary in the sea where two different kinds of water meet,
such as warmer and colder water. Fronts can draw fish and other
sea animals.

**Ocean trench**
A long, narrow and very deep valley in the sea floor, where one
great slab of the Earth’s outer shell dives beneath another. The
deepest parts of the ocean floor are trenches.

**OceanCanvas**
An earlier project of the same author: a daily pipeline that
renders open ocean data (OISST, Argo, OBIS, GEBCO) as generative
art. Its ingestion code is the starting point of the `ocean` extension.

**OISST**
NOAA's Optimum Interpolation Sea Surface Temperature: daily,
global, 0.25° resolution, since September 1981.

**Opening picture**
The first picture of a science article: a good photograph, or else our
drawing, a luminous cross-section that shows the idea, with a caption
saying what it simplifies (D65, D66, D200).

**Organization**
An Atlas kind: an agency, institute, university, foundation,
company or network that runs research assets or missions, or a
community body, one that represents a people or a community. A fleet
is the list of assets on its organization's page, not a kind of its
own.

**Orrery**
The owner's earlier project: a SvelteKit app that tells the story
of spaceflight with 3D scenes. Bathys takes its stack, story
mechanics and conventions from it, and cites its ADRs by number.

**Oxygen minimum zone**
An oxygen minimum zone is a layer at middle depths in the open
ocean with far less dissolved oxygen than the water at the
surface. Large ones lie in the eastern tropical oceans and the
northern Indian Ocean. See also: dead zone.

---

### P

**PA, IA, TA**
The three reference documents of Phase 2: PA for the product plane
(`docs/prd/BA_PA.md`), IA for the UX plane (`docs/uxs/BA_IA.md`),
TA for the tech plane (`docs/adr/BA_TA.md`).

**Panel**
The side sheet that opens on a catalogue card, with its own address;
on a phone it is the whole screen. Its tabs are Overview, Story,
Missions, Timeline, Pictures, Data and Sources (UXS-002). Over the Globe
the same panel opens from a highlight card; there is no separate Globe
side panel (D17).

**Paraglide-js**
The i18n framework used by Bathys. Part of the Inlang ecosystem
— the same toolchain as the orrery. Framework-agnostic,
TypeScript-first, type-safe translation functions. Used with
SvelteKit, as in the orrery. Translation files
in `messages/` as JSON, one file per locale. See BA-04 §12.

**Parasite**
A living thing that lives in or on another living thing, its
host, and gives it nothing good back. It often harms the host,
and can even kill it.

**Partial pressure**
The share of a gas mixture's pressure that comes from one of its
gases. Each gas presses as if it were there alone, and the shares
add up to the whole.

**Parts of the build**
The three parts V1 is built in, after the spike (D20): the static site
built from files; the data side (jobs, tables, routes, Pulse and events);
and the Globe on the real engine with its layers. They are not releases:
V1 is one release. An RFC closes at its part
(TA §map).

**Pelagic**
Of or relating to the open ocean water column. The pelagic
zones — epipelagic through hadal — are the primary depth
classification system used in Bathys.

**pH**
A number that says how acid water is, usually on a scale from 0
to 14, where a lower number means more acid. At 7 water is
neither acid nor alkaline, and above 7 it is alkaline, the
opposite of acid. A step of one on the scale is a change of ten
times.

**Phase 1, Phase 2**
Phase 1 is the concept package (this folder). Phase 2 is the
definition documents: PRD, RFC, ADR and UXS, with the reference
documents PA, IA and TA (`AGENTS.md`).

**Photo-identification**
Telling animals apart by photographing the natural marks on their
bodies. No tag or mark has to be put on the animal.

**Photophore**
A light organ, with which an animal gives off light. Some deep-sea
shrimps, sharks and other fishes have light organs.

**Phytoplankton**
Tiny drifting living things in the sunlit sea that make their
food from light, as plants do, and start many of the sea's food
chains. About half of the oxygen made on Earth comes from the
sea, and most of that half is made by them. Visualised in Bathys
via NASA satellite chlorophyll.

**Picture score**
The 1 to 5 mark a picture gets when candidates are compared, from a
local vision model, with a person deciding. A hero aims at 4; a real
photograph at 3 stays where nothing better exists (D28).

**Pigment**
A substance that gives something its colour by absorbing some
colours of light. In our eyes, pigments take in the light, and
that is where seeing begins.

**Pilot fish**
A striped fish of the open sea that lives alongside other
animals, such as sharks, rays and turtles. It can feed on the
scraps they leave, and on small fish and other small animals.

**Place**
An Atlas object of kind place: a region, dive site, protected
area, vent, trench, wreck or reef. Its card is curated content; the
geometry and keys that queries need are rows in the `ocean`
extension's own tables (BA-04 §13.4).

**Place of interest**
A place on the Globe that opens a highlight card, whose button opens the
Atlas panel (D17): a wreck, a reef, a vent field, a migration corridor
(RFC-010, draft).

**Plankton**
Living things that go where the water takes them, being too weak as swimmers to hold their own against it. Many are too small to see, but
jellyfish can be plankton too.

**Plate**
A large ink and wash illustration of one subject, with no text in it;
the page sets the labels.

**Platform**
The intelligence platform Bathys runs on: the public
`podcast_scraper` repo (to be renamed). Postgres is its source of truth; it ingests,
enriches and serves content through extensions. Bathys uses it
for structured ocean data only. See BA-04.

**Pod**
A group of whales swimming close together. Among killer whales, a
pod is usually a lasting family group, related through their
mothers.

**Pole-and-line fishing**
A way of catching tuna one at a time, with a pole and a line. In the
Maldives the hook has no barb, and fishers throw small live fish into
the sea to draw the tuna close to the boat.

**Polynya**
A polynya is a lasting patch of open water among sea ice, where ice
would be expected. Winds that push new ice away, or warmer water
rising from below, can keep it open. Seals and penguins use polynyas
to reach the air and the sea.

**Polyp**
A soft animal shaped like a bag, with one opening ringed by
tentacles. A coral is one polyp or, more often, a colony of many.

**PRD (Product Requirements Document)**
A Phase 2 document type. Makes the user-value argument for one
user-facing surface. Written as an argument for an experience, not
as a requirements list. PRD-001 to PRD-007 are in `docs/prd/`.

**Preliminary (product state)**
A day's value from NCEI's first-posted file, which the final file
later replaces. Shown as "preliminary" wherever it appears. See:
product state, final.

**Pressure**
How hard a gas or a liquid pushes on each bit of a surface. It can
be counted in bar: the air at sea level presses with about 1 bar,
and every 10 metres of sea water adds about 1 bar more.

**Pristine Seas**
National Geographic Society project led by Enric Sala.
Scientific expeditions to remote ocean areas followed by
evidence-based advocacy for protection. Has contributed to
protecting over 6.6 million km² of ocean.

**Product state**
The `product_state` field on every observation and evidence
record: `preliminary` or `final`. It names the file the value came
from; a preliminary file is never overwritten (BA-04 §14.3.1).

**Prototype**
Throwaway code kept in `prototypes/` as evidence for a decision,
not as product code (`docs/prototypes.md`).

**Provenance record**
The record of where an asset, dataset, event or generated picture
comes from, with its licence or how it was made. Without one, the item
is not shown (BA-06, RFC-007).

**Provider**
The organisation that publishes a source, such as NOAA or
Copernicus. A source is the catalogued product; the provider is
who stands behind it.

**Pulse**
The Bathys surface for the ocean now: today's anomalies,
heatwaves, bleaching alerts and storm tracks, each with
evidence and a verification status.

---

### R

**Radiocarbon**
A rare kind of carbon that is radioactive, which means that it
slowly breaks down, at a known rate. By measuring how much of it is
left, scientists can work out ages, both of things that were once
alive and of deep water.

**Raja Ampat**
Approximately 1,500 islands in West Papua, Indonesia. Over
550 coral species (75% of all known), 1,800+ reef fish species.
The most biodiverse marine area on Earth. Globe, Atlas, Stories.

**Raw store**
The immutable, checksummed raw files as fetched (NetCDF, JSON,
HTML). Everything derived can be rebuilt from it (BA-04 §14.3).

**Reconstruction**
A shape worked out from drawings, photographs and figures, and not
measured from the thing itself. A craft model is a reconstruction.

**Redistribution**
What a source's terms let Bathys show, and the credit it must give:
yes, conditional, no, or to verify. Bathys offers no download and no
data API (owner, 2026-12-23), and passes a provider's values to its own
pages only where that dataset's terms allow it (D95). Never inferred
(BA-03 §0.2, BA-06 §4.2).

**Reflection**
Light bouncing off a surface, as in a mirror or in the glint of
the sun on a lake. Where sunlight meets the sea from above, some
of it bounces off and the rest goes in.

**Refraction**
The bending of light as it passes from one material into another,
such as from air into water, where it travels at a different
speed. It is why a straight stick dipped into water at a slant
looks bent.

**Region**
A named sea area (Marine Regions, IHO) or a cell of the 5° grid,
for which the platform stores daily aggregates (BA-04 §14.3.1).

**Register**
See: depth register.

**Remora**
A fish with a sucker on the top of its head. It uses the sucker to
hold on to larger animals and ride along with them.

**Repeat hydrography**
Measuring the sea from a ship, from surface to seabed, along the
same lines again and again over the years. It shows changes in the
deep ocean, much of it below the reach of most drifting floats.

**Research asset**
An Atlas kind (route `asset`), shown to a reader as Ships and machines: a thing that carries instruments into
or onto the ocean, whether it moves or not: a ship, a crewed
submersible, a remotely operated or autonomous vehicle, a float, a
satellite, an observatory, an underwater habitat. A habitat is a
stationary asset, like a ship that stays put (owner, 2026-12-24). A
tagged animal is an observation of a species, not an asset.

**Reuse kit**
The set under every chart: PNG and SVG, a caption, alt text, a
citation, a link and a credit line (BA-05 §8). It offers no data
(owner, 2026-12-23).

**RFC (Request for Comments)**
A Phase 2 document type. Explores an open technical question with
real alternatives. The open questions of the package are in BA-04
§21; those marked "likely RFC" are the initial backlog.

**RGBM (Reduced Gradient Bubble Model)**
Decompression model developed by B.R. Wienke extending the
Haldanean dissolved gas model with bubble mechanics. More
conservative on repetitive dives than Bühlmann. The third
model in the Bathys decompression simulator.

**Robustness table**
The table inside a method block rating each criterion STRONG,
MODERATE or WEAK with a reason (BA-05 §8).

**Rookery**
A place on land where animals such as sea lions gather to breed.
Sea lions often come back to the rookery where they were born to
mate.

**ROV (Remotely Operated Vehicle)**
An unmanned underwater vehicle tethered to a surface ship.
Primary tool for deep-sea exploration and sampling. Examples:
Jason (WHOI), Hercules (OET), SuBastian (Schmidt), VICTOR
6000 (Ifremer).

---

### S

**Sala, Enric**
Spanish marine biologist. Born 1968. Founder of Pristine Seas.
Contributed to protection of 6.6 million km² of ocean. Key
figure in Galápagos-Cocos Swimway and Revillagigedo National
Park protections. Atlas (people).

**Salinity**
The amount of salt dissolved in water. On average, seawater holds
about 35 grams of salt in each kilogram.

**Satellite altimetry**
Satellite altimetry is measuring the height of the sea from space.
A radar on a satellite times a signal that bounces off the water
and back, and with the satellite’s own position this gives the
height of the surface.

**Saturation diving**
Diving in which people stay under pressure long enough for their
bodies to take up all the gas they can hold at that depth. The way
back up is then long and slow, but staying longer at the same
depth does not add to it.

**Scattering**
Light being knocked off its path into a new direction. Under water
this is done by the water itself and by the small particles in it.

**School (of fish)**
To fish biologists, a school is a group of fish that face the
same way and move in step. The same fish can switch between a
school and a looser group called a shoal.

**Science article**
One page of Science about how one thing works, in one shape, inside one
science section (D60; UXS-007). A particular animal, place or ship is an
Atlas entry, not a science article (D62). Never "article" alone, which
also means a feature article.

**Science Lens**
A toggle on every surface that leads from what is shown into the science
behind it (D5). As drawn: with it on, terms on the page and in an open
entry panel are marked, and a Lens note shows one at a time. Its state
travels in the address as `lens=on` and is not stored (TA
§components/science-lens). Every page has at least one note before V1
(D43).

**Science (surface)**
The Bathys encyclopedia of how the ocean works, for readers from 7 to 77
(D60): a landing, science sections each opened by its 101, and their
science articles, eleven sections and some sixty science articles in V1
(D61, D173, D177).
It explains how things work, life included; the animals themselves are in
the Atlas (D62). The six pillars with live charts come after V1 (D5; BA-02
§7). See also: Science Lens.

**Science section**
One of the parts of Science, such as Light or Currents: its 101 and its
science articles (D60).

**Scientific ocean drilling**
Drilling into the seafloor from a ship or platform to bring up
samples of sediment and rock for research. These samples record
how Earth and its climate have changed.

**Scientific review**
The check of a feature article or a mission story by a reviewer who did
not write it: each claim marked supported, unsupported, overstated or
wrong against its source. Every mark other than supported is resolved
before the piece is finished.

**Sea ice**
Sea ice is frozen seawater that floats on the surface of the ocean.
It grows and shrinks with the seasons near the North and South
Poles.

**Sea surface temperature**
The temperature of the water at or near the top of the ocean. Maps
of it are built from readings by satellites, ships, buoys and
floats.

**Seabed minerals**
Metal-rich deposits on the deep seafloor, such as the lumps called
manganese nodules. The nodules form over millions of years on the
sediment of the abyssal plains.

**Seafloor**
The seafloor is the ground at the bottom of the sea. It has long
slopes down from the continents, very flat plains, underwater
mountains and deep trenches.

**Seagrass meadow**
A wide stand of seagrasses, which are flowering plants that live in
shallow sea water. Seagrass meadows grow on the coasts of every
continent except Antarctica.

**Seamount**
A mountain that rises from the sea floor and stays under water; most
are what is left of old volcanoes. The body that names sea floor
features counts those more than 1,000 metres high, and many
scientists count smaller ones too.

**Secchi depth**
The depth at which a Secchi disc, a round plate lowered on a rope,
goes out of sight from above. It is a simple measure of how clear
the water is: the clearer the water, the deeper the disc can be
seen.

**Shinkai 6500**
JAMSTEC's primary manned deep-sea submersible. Depth rating
6,500m. Operational since 1989. Over 1,500 dives.

**Ships and machines**
The visible name of the catalogue of research assets.

**Shipworm**
A kind of clam, not a worm, that bores into wood in the sea. It can
do great damage to wooden structures, and it puts old wooden wrecks
at risk.

**Shirshov Institute of Oceanology**
Russia's primary ocean research institution, Moscow. Home of
the Mir submersible program.

**Shoal**
A group of fish that stay together. They do not have to face the
same way; when they do, and move in step, the shoal is called a
school.

**Short version, the**
The three sentences near the top of a science article that a child can
follow and that are still true (D60).

**Sill**
A low part of a ridge on the sea floor that separates one basin
from another, or from the floor beside it. Water lying deeper than
the sill cannot pass from one basin into the other.

**Site story**
A story form: a short narrated piece attached to one place in the
Atlas (BA-02 §5).

**Slice**
A unit of delivery that ends at a gate of acceptance checks. Decision
D2 (2026-12-23) named slice 1, the data path, and slice 2, the 3D
explorer with Copernicus water. The parts of the build replace slices
(D20). See: parts of the build.

**Snell’s window**
The bright circle overhead, seen from under water, in which the
whole sky appears. When the water is flat it is about 97 degrees
across, and waves can spread it wider.

**Social unit**
A lasting group of female sperm whales and their young that live
together. In the eastern Caribbean, most whales tested in these
units had their mother or one of their own young in the same unit.

**SOFAR channel**
A layer where sound travels slowest, often 600 to 1,200 m down and
near the surface towards the poles. It can carry low sounds
thousands of kilometres; whales may use it.

**Sonar**
A way of using sound to find and map things under water. Some
sonar sends out a pulse and times its echo, while other sonar only
listens.

**Source**
A catalogued product Bathys ingests or cites, with its ingest
mode, cadence, status and redistribution (BA-03 §0.1). The
organisation behind it is the provider.

**Source pack**
The research note behind a feature article or a story, kept in
`docs/research/`: the facts, each with its source and how it was read.
The feature article recipe calls it the research note; they are one
thing.

**SP-350 Denise (Diving Saucer)**
The first underwater vehicle designed expressly for scientific
exploration. Built by OFRS in France, operated by Cousteau
from 1959. Diameter 2.85m, depth rating 350m, crew of two.
Over 1,500 dives. Featured in the Cousteau story collection.

**Spawning**
The release of eggs, or of eggs and sperm, into the water by
animals that live there, such as fish and corals.

**Spawning aggregation**
A crowd of one kind of fish, packed closer than at other times,
that has gathered to breed. It usually forms at the same places
at about the same times each year.

**Spike**
A build that carries one kind end to end to turn readings of the
platform into measured facts (RFC-017). Its code is not thrown away: it is
the first commit of the real app (D23).

**Sponge**
A sponge is a very simple water animal with no tissues and a
skeleton full of pores. Water filtering through it brings food and
oxygen and carries waste away. Most sponges live in the sea, and
they are often mistaken for plants.

**Sponge ground**
A sponge ground is a place on the sea floor where many sponges grow
close together. Deep-sea sponge aggregations, which the OSPAR
Commission lists as a threatened or declining habitat of the
north-east Atlantic, are made mainly of two groups, glass sponges and
demosponges.

**Stand-in**
Something shown in place of the real thing and labelled as such: the
drawing of a kind on an entry with no photograph of the thing above 2,
or invented values in the mock-up, marked "sample".

**Story**
A curated narrative in Bathys, authored as files and built on
platform records and curated content: chapters, maps, charts, and after
V1 an optional guided tour (D18). Every claim in a story carries its evidence. A
mission's own story is a list of dated story beats (see: story
beat).

**Story arc**
A story form that follows one expedition, dive or event through
time on a scrubber, with named phases (BA-02 §5).

**Story beat**
One step of a story. In a tour or an arc a beat drives the interface;
in a mission's story it is a date, a short title and two or three
sentences.

**Stratification**
The layering of water, with lighter water resting on heavier
water. The stronger it is, the harder it is to mix the layers.

**Stromatolite**
A layered rock structure, often a dome or a cone, that builds up
where mats of microbes shape how sediment settles. Some very old ones
are among the earliest signs of life, although for others it is
disputed whether living things made them.

**Subduction zone**
A subduction zone is a boundary between two of the Earth’s plates
where one goes down beneath the other. Where the plates are stuck and
then move suddenly, there is an earthquake, and a big one under or
near the sea can set off a tsunami.

**Submarine canyon**
A submarine canyon is a channel cut into the sea floor. Some are
narrow and straight, and others wind like river valleys. Most are
found along the edges of the continents.

**Surface**
One of the seven top-level areas of Bathys: Globe, Pulse, Stories,
Atlas, Science, Lab, Data (BA-02 §2). V1 has six; the Lab comes after it
(D44).

**Surtseyan eruption**
A Surtseyan eruption is a volcanic eruption through shallow water,
where water gets into the crater and meets the rising magma. The
volcano off Iceland that rose above the sea to become the island of
Surtsey in the 1960s is an example. Jets of ash thrown up by such an
eruption can look like cypress trees.

**Sverdrup**
A sverdrup, written Sv, is a flow of one million cubic metres of
water every second. Oceanographers use it to say how strong a
current is.

**Swell**
Regular, evenly spaced waves that have travelled away from the wind
that made them. They can cross great distances and reach a shore
where there is no wind at all.

**Swim bladder**
A bag of gas inside many fishes that have bony skeletons. It helps
the fish to control whether it tends to float or sink.

---

### T

**Tectonic plate**
One of the great slabs of solid rock that make up the outer shell of
the Earth. The plates move very slowly, pulling apart in some
places, and pushing together or sliding past each other in others.

**Tether**
A line or a bundle of cables that ties something under water, such
as a robot or a diving suit, to a ship, a submersible or the
surface. Through a robot’s tether, signals pass between the robot
and the people working it.

**Text stages**
The platform's processing steps for text: enrichment, entity
extraction, indexing. Bathys's structured records go through none
of them (owner decision D1).

**Texture**
A rendered global image of one variable for one date, draped on
the globe. A day's map reaches the browser as one data file from a route and
is coloured there; no picture tiles are made per day (D95; BA-04 §14.3).

**Thermal expansion**
Thermal expansion is the swelling of water as it warms, so that the
same water takes up more room. Together with ice from the land
reaching the sea, it is one of the two main reasons sea level is
rising.

**Thermocline**
A layer where temperature falls quickly with depth, between warm
mixed water and cold deep water. It bends sound and slows mixing.
Science.

**Thermohaline circulation**
Differences of temperature and saltiness help to drive a slow
movement of water round the world’s ocean, often drawn as a conveyor
belt. Its Atlantic part, the Atlantic meridional overturning
circulation or AMOC, carries warm water north near the surface and
cold water south in the depths. It moves heat and carbon around the
planet.

**Tile**
A piece of terrain, imagery or map cut by the pipeline and loaded by
viewport. The ground and protected-area tiles are static files on the
site's origin behind a content delivery network (owner, 2026-12-24; D15). A
day's map is not tiles: it is one data file (D95; BA-04 §14.3).

**Time scrubber**
The one time control shared by the Globe and data stories, from
2020 to today in V1 (D93; BA-05 §8).

**Tissue compartment**
A theoretical model of a body tissue with a specific rate of
gas uptake and release. Bühlmann ZHL-16C uses 16 compartments
with half-times from 4 to 635 minutes. Shown as vertical bars
in the Bathys decompression simulator.

**Tidewater glacier**
A tidewater glacier is a glacier that flows all the way into the
sea. Its front reaches well below the water, and icebergs break off
it.

**TMAO**
Trimethylamine oxide, a small molecule that helps proteins keep
their shape under pressure. In bony fish, the deeper they live,
the more of it they have been found to hold.

**Tracking tag**
A device fixed on or in an animal to follow where it goes; many
tags also record what its surroundings are like. Some send their
readings by radio, sound or satellite, while others must be got
back to be read.

**Trade winds**
Winds that blow most of the time from east to west near the
equator, on both sides of it. In a usual year they pile up warm
water on the Asian side of the Pacific.

**Transport**
The part of a platform content type that brings items in: a fetcher or reader that returns a record or a file reference, with its metadata. Each source in BA-03 has one (platform ADR-177). Bathys's transports are registered by the `ocean` extension.

**Trieste**
The deep-diving bathyscaphe that carried Don Walsh and Jacques
Piccard to the bottom of Challenger Deep on 23 January 1960.
The first vessel to reach that depth. Built by Auguste Piccard.

**Trimix**
Oxygen, helium, and nitrogen breathing gas mixture. Used in
deep technical diving to reduce nitrogen narcosis while
controlling oxygen partial pressure. Supported in the Bathys
decompression simulator.

**Tsunami**
A tsunami is a series of very long waves set off when a great mass of
water is suddenly shifted, most often by an earthquake below or near
the sea floor. It is hard to notice in deep water and grows higher as
the water gets shallow. It is sometimes called a tidal wave, but it
has nothing to do with the tides.

---

### U

**Ultra-black**
Skin so black that it throws back less than half of 1 per cent of
the light that falls on it. Scientists have measured skin this
black in some deep-sea fishes.

**Underwater habitat**
A structure under water where people live and work for days at a
time. Divers based there can spend far longer working in the sea
than divers who start from the surface.

**Upwelling**
The rise of deep, cold water towards the surface. Winds can cause
it by pushing surface water away, so that water from below takes
its place.

**UXS**
A Phase 2 document type: the static visual contract of one
surface, with a Visual fidelity field. Behaviour belongs in an RFC
(`AGENTS.md`).

---

### V

**V1**
The first release: everything the mock-up shows, one release built in
three parts (D20), public in English (D1), with no Lab item in the bar
(D44), with an entry shown only when
every fact in it has a source (D11) and species as curated cards only
(owner, 2026-12-24). A layer or figure with no source, or with unread
terms, is absent until it has one (D19). Guided tours (D18), the
decompression simulator and dive planning (D4), the error report (D9) and
the other thirteen languages (D1) are not in it. Bathys grows after V1.

**Verification badge**
The label on every event that shows its verification status:
CONFIRMED, DETECTED or RETRACTED (BA-05 §8).

**Verification status**
The badge every event carries: confirmed (an authority publishes
the event itself), detected (Bathys's own method found it in
provider data) or retracted (withdrawn, or its input data was
revised). See BA-06 §3.11.

**Vocal clan**
A set of sperm whale families that use a similar set of codas,
their patterns of clicks. Off Dominica, families were seen
together only with families of their own clan.

**Volcano**
A volcano is most often a hill or mountain built up around an
opening that leads down to melted rock underground. The word also
means the opening itself, through which melted rock and gases come
out. The melted rock is called magma below ground and lava once it
has erupted.

**VPM-B (Varying Permeability Model with Boyle's Law compensation)**
Decompression model by David Yount modelling bubble nuclei
formation rather than dissolved gas alone. Produces deeper
stops and shorter shallow stops compared to Bühlmann. The
second model in the Bathys decompression simulator.

---

### W

**Waiting list of routes**
The routes that have a number and no shape, table or job, because nobody
has read the records they would serve (TA §contracts/route-table,
"Waiting for a source"). Their layer or block is absent from V1 (D19).

**Wake**
The stirred water or air left behind something that moves
through it, such as a boat or a swimming fish.

**Wavelength**
The distance from one wave crest to the next. We see light of
different wavelengths as different colours.

**Wayfinding**
Wayfinding is finding the way at sea without instruments, by watching
the stars, the sun, the ocean swells and other signs of nature.
Pacific Islanders crossed the open ocean this way, and a revival of
the art is under way.

**WDPA (World Database on Protected Areas)**
Authoritative global database of marine and terrestrial
protected areas. Joint UNEP-WCMC and IUCN project. Updated
monthly. About 15,000 MPAs as polygon geometries (the count
changes monthly; Bathys shows it with its as-of date). Data
source for the MPA overlay; new or changed protected areas are a
structured source (BA-03). Licence: see BA-03.

**Westerlies**
Winds that blow mostly from the west, farther from the equator than
the trade winds. They blow in both the northern and the southern
halves of the world.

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
A giant single-celled foraminiferan of the deep seafloor, up to 25
cm across, among the largest single cells known. Found from about
500 m to the trenches.

---

### Z

**ZHL-16C**
See Bühlmann ZHL-16C.

**Zooplankton**
The animals among the plankton. Some drift all their lives, and
others, such as many fish, only while they are young.

**Zooxanthellae**
Tiny single-celled algae that live inside many corals and some
other animals. In corals they make food from sunlight that the
coral uses, and they give many corals their colour.

---

## Changelog

- v0.22 · 2027-01-01 · Glossary: added Feed and Computed record (ADR-033); Data product is worked out by one daily
  command.
- v0.21 · 2026-12-30 · Glossary: added Film.
- v0.20 · 2026-12-30 · Glossary: added Data product.
- v0.19 · 2026-12-30 · Glossary: added Expeditions and Ships and machines, the names a reader sees for missions and
  research assets, and Long read.
- v0.18 · 2026-12-29 · Glossary: added Biodiversity, Sea ice, Sponge, Submarine canyon, Caldera,
  Black coral, Coralligenous, Brine pool, Coelacanth, Volcano and Seafloor, as
  `content/glossary.json`; Volcano and Seafloor await independent review.
  Marine snow, Cornea and Krill reworded, and the new Coralligenous, Sponge, Black coral and
  Coelacanth, as the review of 2026-12-29 asks.
- v0.17 · 2026-12-29 · Glossary: added Interactive figure.
- v0.16 · 2026-12-29 · Glossary: added Craft model, Model view and Reconstruction (ADR-024).
- v0.15 · 2026-12-29 · Glossary, as `content/glossary.json`: added Coral garden, Fjord,
  Freshwater lens, Harmful algal bloom, Kelp forest, Marae, Meltwater plume, Meltwater pulse,
  Monsoon, No-take zone, Pole-and-line fishing, Seagrass meadow, Sponge ground, Subduction zone,
  Surtseyan eruption, Tsunami and Wayfinding. Organization names the community body.
- v0.15 · 2026-12-28 · Glossary, as `content/glossary.json`: added Cyanobacteria, Dead zone,
  Great Oxidation Event, Oxygen minimum zone and Sverdrup, from the sources in
  `docs/research/2026-12-28-climate-articles-b.md`, reviewed in
  `docs/research/2026-12-28-climate-articles-b-review.md`.
- v0.15 · 2026-12-28 · Glossary, as `content/glossary.json`: added Brine rejection, Ice shelf and
  Polynya, after their review.
- v0.15 · 2026-12-28 · Glossary, as `content/glossary.json`: added Stromatolite, from the sources
  in the origins and ice stories pack (`docs/research/2026-12-28-stories-origins-and-ice.md`), not
  yet reviewed.
- v0.15 · 2026-12-28 · Glossary, as `content/glossary.json`: added Calving, Grounding line, Ice
  sheet, Satellite altimetry, Thermal expansion and Tidewater glacier, from the sources in the
  climate articles pack (`docs/research/2026-12-28-climate-articles-a.md`), not yet reviewed.
- v0.15 · 2026-12-28 · Glossary, as `content/glossary.json`: added Indonesian Throughflow,
  Internal tide and Sill, from the sources in the Indonesian seas regions pack
  (`docs/research/2026-12-28-regions-batch-3-indonesian-seas.md`), not yet reviewed.
- v0.15 · 2026-12-28 · Glossary, as `content/glossary.json`: added Equatorial Undercurrent
  (Cromwell Current) and Marine corridor, from the sources in the eastern Pacific regions pack
  (`docs/research/2026-12-28-regions-batch-1-eastern-pacific.md`), not yet reviewed.
- v0.15 · 2026-12-27 · Glossary, batch 8, as `content/glossary.json`, after its review
  (`docs/research/2026-12-27-glossary-review-8.md`): added Baleen, Core, Decibel, Glider, Mantle,
  Ocean trench, Radiocarbon, Shipworm, Swell, Tectonic plate, Tether and Westerlies; reworded
  Multibeam sonar, Hadal zone, Biological pump and Thermohaline circulation.
- v0.15 · 2026-12-27 · Glossary, batch 7, as `content/glossary.json`, after its review
  (`docs/research/2026-12-27-glossary-review-7.md`): added Reflection, Refraction, Snell’s
  window, Secchi depth, Jerlov water type, Absorption, Scattering, Backscatter, Cornea,
  Anglerfish, Larvacean, Diel vertical migration and Swim bladder.
- v0.15 · 2026-12-27 · Glossary, batch 6, as `content/glossary.json`, after its review
  (`docs/research/2026-12-27-glossary-review-6.md`): added Mixed layer, Stratification,
  Wavelength, Fluorescence, Coloured dissolved organic matter (CDOM), Photophore, Ultra-black,
  Pigment, Pressure, Partial pressure, Diffusion, Nitrogen narcosis, Breath-hold diving, Diving
  response, Saturation diving, High-pressure nervous syndrome and TMAO; reworded DCS
  (Decompression Sickness).
- v0.15 · 2026-12-27 · Glossary, batch 5, as `content/glossary.json`, after its review
  (`docs/research/2026-12-27-glossary-review-5.md`): added Guyot, Bottom trawl, Black smoker,
  Cephalofoil, Hammerhead shark, Ampullae of Lorenzini, Binocular vision, Gill plate and Manta
  ray; reworded Seamount, Hydrothermal vent and Mid-ocean ridge.
- v0.15 · 2026-12-26 · Glossary, batch 4, as `content/glossary.json`, after its review
  (`docs/research/2026-12-26-glossary-review-4.md`): added Atoll, Barrier reef, Fringing reef,
  Lagoon, Cay, Coral bleaching, HotSpot (reef heat), Maximum monthly mean, Algae, Zooxanthellae,
  Calcium carbonate, Coralline algae, Cold-water coral, Spawning, Brooding coral, Grazer,
  Parasite, Cleaner fish, Crown-of-thorns starfish, Coral cover, Coral restoration, Ocean
  acidification, pH, Drag, Wake, Fossil reef; reworded Coral reef, DHW (degree heating weeks)
  and Bleaching alert.
- v0.15 · 2026-12-26 · Glossary: opening picture, a photograph or a drawing (D200).
- v0.14 · 2026-12-26 · The owner's own photographs are all rights reserved, not CC BY (D202; §4).
- v0.13 · 2026-12-26 · Glossary, after the third review of 26 December
  (`docs/research/2026-12-26-glossary-review-3.md`): reworded School (of fish), Lateral line,
  Longline, Pilot fish, CITES, Phytoplankton, La Niña, Trade winds and Island mass effect; in Baseline
  and Marine heatwave, no page offers the choice of heatwave baseline yet.
- v0.13 · 2026-12-26 · Glossary, as `content/glossary.json`,
  awaiting review: added Shoal, School (of fish), Lateral line,
  Spawning aggregation, Larva (plural larvae), Bycatch, Longline,
  Pilot fish, CITES, Plankton, Zooplankton, Chlorophyll, Gyre,
  Ocean front, Eddy, Island mass effect, La Niña, Trade winds.
- v0.13 · 2026-12-26 · Glossary, after the second review of 26 December
  (`docs/research/2026-12-26-glossary-review-2.md`): reworded Flukes, Social unit, Vocal clan, Devil ray,
  By-product mutualism, El Niño, Entanglement and Rookery.
- v0.13 · 2026-12-26 · Glossary, as `content/glossary.json`: added Coda, Vocal clan,
  Social unit, Flukes, Echolocation, Hydrophone, Photo-identification, Seamount, Remora, Deep scattering layer,
  Magnetoreception, Devil ray, Breaching, Nursery area, Mysid, Gill net, Bait ball, Bill (of a fish), By-product
  mutualism, Haul-out, Rookery, Entanglement, Polyp, Coral colony, El Niño; Coral Triangle's last sentence
  reworded.
- v0.13 · 2026-12-26 · Glossary, Science (surface): eleven sections and some sixty science articles (D173, D177).
  Document versions in §4.
- v0.12 · 2026-12-26 · Glossary, as `content/glossary.json` after the review of 26 December (D139, D153): added
  Sea surface temperature, Coral reef, Tracking tag, Pod, Salinity, Scientific ocean drilling, Repeat
  hydrography, Underwater habitat, Upwelling, Sonar, Krill, Challenger expedition, Seabed minerals; reworded
  Abyssal plain, Argo program, Coral Triangle, eDNA (Environmental DNA), Epipelagic zone, Climatology.
- v0.11 · 2026-12-26 · Glossary: the eight wordings of `content/glossary.json` (D116): abyssal plain, Argo program,
  bathypelagic zone, biological pump, Coral Triangle, eDNA, epipelagic zone and xenophyophore. "Redistributes no
  provider data" corrected to what D95 and ADR-016 allow. Document versions in §4.
- v0.9 · 2026-12-25 · Consolidation: the register runs to D88.
- v0.9 · 2026-12-25 · Glossary: 101, explainer, opening picture, science article, science section and the short version
  added; chapter (Science) points to science article; Science (surface) and Lens note corrected (D60 to D62, D65, D66).
- v0.8 · 2026-12-25 · Glossary: nineteen entries corrected after the scientific review of the Science openers and the glossary (`docs/research/2026-12-25-science-openers-review.md`, section 4): abyssal plain, abyssal zone, baseline, bathymetry, bioluminescence, bleaching alert, chemosynthesis, eDNA, hadal zone, HOV, hydrothermal vent, mesopelagic zone, MPA, OISST, phytoplankton, SOFAR channel, thermocline, thermohaline circulation, xenophyophore.
- v0.7 · 2026-12-25 · The owner's answers written in: the spike's code is the first commit of the app (D23); a real photograph at 3 stays (D28); the water column after V1 (D30); baseline, climatology and marine heatwave (D37); the Lens note on every page (D43); the Lab after V1 (D44); Science's openers (D45); Library, Credits and Colophon (D47, D49); the card's second link (D57).
- v0.6 · 2026-12-25 · The owner's answers written in: Home at `/` and the Globe at `/globe` (D2), a page per entry and `/story` (D3), the Lab (D4), the Science Lens as drawn (D5), no people or event catalogue (D6), one source (D11), daily maps and protected areas (D14, D15), the highlight card (D17), no guided tours (D18), the three parts (D20), English first (D1), absent until sourced (D19). Glossary adds: "Here today", hermetic build, highlight card, Lens note, parts of the build, waiting list of routes.
- v0.5 · 2026-12-24 · Owner decisions of 2026-12-23 and 2026-12-24 and the mock-up written in: V1 in one pass (amends D2), extension tables shaped to the platform's accepted design, static tiles, translation at build time, the card-and-panel pattern, missions with stories. Glossary adds: card, catalogue, catalogue entry, chapter (Science), Colophon, feature article, focal point, gallery, guided tour, hero, Home, house graphics, import, kind tile, mid-ocean ridge, multibeam sonar, panel, picture score, place of interest, plate, provenance record, scientific review, seamount, source pack, spike, stand-in, story beat, V1. "Audio tour" now points to "guided tour".

---

*Bathys — BA-00 Introduction · v0.20 · December 2026*
*Concept Package · Seven documents · December 2026*
