# Bathys — Project Concept

## BA-02 · Project Concept

> v0.14 · Draft · December 2026
> What changed in v0.14 (2026-12-31): no page says when it was checked.
> What changed in v0.13 (2026-12-26): the coral reef section
> (D173, D177).
> What changed in v0.12 (2026-12-26): what Bathys passes on (D95).
> What changed in v0.11 (2026-12-25): the release gate for drafted text (D102).
> What changed in v0.10 (2026-12-25): data from 2020, a day's map as
> one data file, twelve stories with Cousteau as feature articles
> (D90, D93, D95). See the Changelog.
>
> What changed in v0.9 (2026-12-25): one reference repointed and who
> makes an event's share picture. See the Changelog.
>
> What changed in v0.8 (2026-12-25): Science is an encyclopedia (D60 to
> D63). See the Changelog.
>
> What changed in v0.7 (2026-12-25): the owner's answers D26 to D57
> are written in. See the Changelog.
>
> What changed in v0.6 (2026-12-25): the owner's answers D1 to D22
> are written in. See the Changelog.
>
> What changed in v0.5 (2026-12-24): the owner's decisions of
> 2026-12-23 and 2026-12-24 and the finished mock-up are written in:
> V1 is everything in the mock-up, the Atlas has seven kinds and one
> card-and-panel pattern, species are curated cards, there are no
> accounts. See the Changelog.
>
> What changed in v0.4: scope is narrower and clearer. Bathys is
> Orrery for the ocean (educational, 3D, stories) on top of a platform
> that holds ocean data with evidence. News, incidents taken from
> text, the text corpus, ocean podcasts and machine-made claims are
> out. Pulse shows only events detected from data, plus a "this month
> in the ocean" strip fed by six structured ocean sources (section 4,
> section 6). MCP comes later, not on day one. Papers are cited
> sources, never ingested content.
>
> Owner decision, 2026-12-23: Bathys is not an API hub: no public data
> API, no dataset downloads; a provider's values reach its own pages only
> where that dataset's terms allow it (D95; ADR-016). The Data
> surface becomes "Sources and credits"; the reuse kit offers citations,
> chart images and links, not data.
>
> v0.3: refocused on the ocean intelligence platform. The six
> fixed tabs become seven surfaces (Globe, Pulse, Stories, Atlas,
> Science, Lab, Data) built on the platform's objects. Pulse, data
> stories, Atlas pages with timelines and evidence, the evidence
> drawer, search, the Globe time scrubber and open data are new. All
> v0.2 editorial content is kept and re-homed: Cousteau and the four
> habitat sections become story collections, their objects and the
> dive sites move to the Atlas, the Dive Lab becomes the Lab. Story
> mechanics (audio tour, story arcs with phases, essays, site
> stories) added. User journeys rewritten; "What Bathys is not"
> extended.

---

## 1. What Bathys Is

Bathys is Orrery for the ocean: an interactive learning laboratory,
educational the way the orrery is, graphically intense, built in 3D:
first the seafloor and water explorer, later real models of chosen
places, and telling stories. Underneath, a
platform holds the ocean's data, and every number stays tied to its
source. It joins two things:

1. **The platform as its core.** The platform ingests, stores and
   enriches ocean data on a schedule: observations (temperature,
   floats, species occurrences), reference geometry (protected areas,
   regions), and events detected from the data (heatwaves, bleaching
   alerts, storm tracks from a structured track feed). Every record
   keeps its evidence. "The platform" is the public platform Bathys
   builds on; BA-04 describes how Bathys sits on it.
2. **A narrative interface on top, built in 3D.** A real-data 3D globe
   you can go down into: the seafloor and water explorer, with the
   terrain from bathymetry and temperature and currents at every
   depth; later, detailed models of chosen sites, wrecks, vessels and
   animals; timelines, story arcs, Atlas pages, a marine science center
   and a species library; after V1, guided tours (D18) and a
   scientifically rigorous decompression simulator (D4). It tells stories with the platform's data instead
   of with hand-maintained content alone.

Built on the same philosophy as the orrery that preceded it. See BA-01
(Vision) for why Bathys exists and who it is for. This document
describes what it is and how it works.

**Public first, sources open (owner, 2026-12-23).** The audiences are the four of BA-01: the three of v0.2
(curious non-specialist, the diver, the student or researcher) and the
person who wants to know where the numbers come from. Bathys
offers no provider data for download (D95; section 9). It shows where every number comes
from and links to the provider's own download (section 9). An MCP
server comes later and explains, with citations and links; it does not
export data. Bathys has no analyst workspace, no accounts and no paid
tiers: everything is open (owner, 2026-12-24).

**V1 (owner, 2026-12-24).** The first release is everything the mock-up
in `web/mockup/` shows. It is one release, built in three parts: the
static site, the data side, the Globe (D20); the parts replace the two
slices of decision D2 of 2026-12-23. It goes public in English (D1). An
entry is shown only when every fact in it has a source, one source of any
kind being enough (D11), and species are curated cards only (ADR-011).
After V1: guided tours (D18), the decompression simulator and dive
planning (D4), the error report (D9) and the other thirteen languages
(D1). A thing with no source, or with unread terms, is absent until it has
one (D19). Bathys grows after V1. Where this document and the mock-up
differ on what a screen shows, the mock-up is the reference, except where
a later answer is not yet drawn in it, which this document says.

**What Bathys covers.** Three kinds of content, all from the same
platform:

- **Ocean change over time:** daily sea surface temperature and
  anomalies, from 2020 in V1 with the long record in V2 (D93), marine heatwaves, bleaching alerts, sea ice,
  sea level.
- **Events detected from data:** marine heatwaves, bleaching alerts
  and storm tracks, each with its evidence.
- **Ocean objects:** species, places, research assets, missions,
  organizations, people and dive sites, curated by hand and kept current by
  six structured ocean sources (section 6).

Papers and reports appear only as cited sources: in the Library, in
method blocks, in science articles and in Appendix A. Bathys does not
ingest them as content. It has no news, no text corpus and no
podcasts.

The curated content of v0.2 (expeditions, vessels, habitats, Cousteau,
science, species, dive sites) stays. It is now the editorial layer that
gives the data meaning.

---

## 2. How Bathys Is Organised

Seven surfaces, replacing the six fixed tabs of v0.2; V1 has six of them,
the Lab coming after it (D44). Each is built on
Bathys's objects: places, species, research assets, missions,
organizations, people, events and stories. Pages are prerendered from
files authored in the web repository; what changes daily is read from
the `ocean` extension's routes, on the site's own origin (owner,
2026-12-24; ADR-013; BA-04 §4.1).

| Surface | Route | Core idea |
|---------|-------|-----------|
| **Globe** | `/globe` | Real bathymetry, layers fed by the platform, a time scrubber from 2020 to today (D93). A press on a feature opens a small card that leads to the Atlas panel. |
| **Pulse** | `/pulse` | The ocean today and this year: anomalies, heatwaves, bleaching alerts, storms, each with its evidence, plus a "this month in the ocean" strip. |
| **Stories** | `/stories` | Narratives built on data and curated content: expedition arcs, timelines, essays, data stories. |
| **Atlas** | `/atlas/{kind}/{id}` | One address per object: places, species, research assets (ships, submersibles, robots, floats, habitats), missions (expeditions, cruises, programmes), organizations, people, events. A card and panel, and a feature article where there is a story to tell. |
| **Science** | `/science` | An encyclopedia of how the ocean works: science sections, each opened by its 101, holding science articles; a glossary and instruments. The six pillars come after V1. |
| **Lab** (after V1) | `/lab` | Interactive instruments, returning with the decompression simulator. No item in V1's bar (D44). |
| **Sources and credits** | `/data` | Where this comes from: each source, its licence, its credit line and a link to the provider's own download. Credits and Library. No data downloads and no public data API (owner, 2026-12-23). |

The mock-up also has a Home page, with the ocean today first and search
in the header of every page (owner, 2026-12-24, mockup plan C11).
Home answers `/` and the Globe is at `/globe` (owner, 2026-12-24).

### Where the v0.2 content went

| v0.2 | Now |
|------|-----|
| Tab 1 Ocean Globe | Globe (section 3) |
| Tab 2 Expeditions: mission cards, vessel cards, fleet entries, researcher cards, expedition timeline | Atlas objects (section 6); the timeline becomes a view of the Atlas mission catalogue; expedition arcs become stories (section 5) |
| Tab 2 Underwater Habitats: four dedicated sections | Story collection "Habitats" under Stories (section 5); habitat objects in the Atlas |
| Tab 3 Cousteau: six layers | Story collection "Cousteau" under Stories (section 5); Calypso, SP-350, Conshelf stations and the people in the Atlas |
| Tab 4 Science | Science (section 7) |
| Tab 5 Dive Lab: physics, simulator, freediving | Lab (section 8) |
| Tab 5 World Dive Sites | Atlas places of kind dive site (section 6); "Plan This Dive" links into the Lab |
| Tab 6 Flora & Fauna | Atlas species objects and their browse paths (section 6) |
| Credits, Library | Sources and credits (section 9) |

**The depth-gradient visual system** runs through every surface. The
interface shifts colour register as content goes deeper. Full
specification in BA-05.

**The Science Lens** is in V1 (D5): a toggle on every surface that leads
from what is shown into the science behind it. With it on, terms on the
page and in an open entry panel are marked, and a note beside the page
shows one at a time: a glossary entry, with a link to its science article
where there is one. Its state travels in the address. Science does not
live only on `/science`: it permeates everything.

---

## 3. Globe

The way into the ocean in 3D, at `/globe` (D2). Full-viewport 3D globe, slowly
auto-rotating. Bathymetric depth gradient immediately visible,
continental shelves lighter, mid-ocean in deep blue, the great trenches
as dark scars. No strong turquoise; pale mint text and dark teal-leaning
grounds are allowed (D46).

No chrome on initial load. The planet fills the screen.

**Going under.** Zoom in and the camera passes below the sea surface
into the seafloor and water explorer: fly along the Mid-Atlantic
Ridge, down the Mariana Trench, through the Strait of Gibraltar.
Terrain comes from GEBCO. Temperature and currents at any depth from
Copernicus Marine, shown as a depth slice, a vertical cross-section,
or a 3D volume, are the water column, which comes after V1 (D30).
Prototype 01 ran all three: the volume is ray-marched
but only partly works (at flat viewing angles it reads as an opaque
sheet, and its look is untuned), so it stays an experiment. The
explorer is part of V1 (owner, 2026-12-24, amending D2, which made it
slice 2), built in its third part (D20). A depth scale and the
relief exaggeration in use stay on screen (BA-04 §19A, BA-05 §5.3).

**The time scrubber.** A scrubber along the bottom edge runs from 2020
to today (D93). Move it and every time-aware layer follows: the sea surface
temperature wash, anomalies, heatwave and bleaching extents, sea ice,
events. The days from 2020 are loaded before release, and a day
is added each day; the long record is V2 (D93). Play it to watch a year pass in seconds. Stories use the same
scrubber (section 5), so a story and the Globe always agree on what
time it is. Layers without data for the chosen date say so instead of
showing the nearest date.

**Layer system** (compact floating panel, bottom-left). Every layer comes
from a route of the `ocean` extension, a day's map as one data file that
the browser colours (D8, D95); protected-area outlines are drawn into tiles and their shapes
never reach the browser (D15). A layer with no source, or with unread
terms, is absent until it has one (D19). Each block of data shows whether
it is current, late or unavailable (D35). Six buttons turn the planet, and
on a phone the source under each layer switch stays visible (D32).

- **Ocean Currents** — surface currents, global and daily, once their terms are read (D30); particle trails driven by Copernicus Marine data (prototype 01: a CPU ring buffer; whether a GPU path is needed is open, BA-04 §3.3). Gulf Stream, Humboldt, Antarctic Circumpolar, Indonesian Throughflow all legible on hover.
- **Sea Temperature** — sea surface temperature colour wash, from the platform's daily series.
- **Temperature Anomaly** — the difference from a named climatology, daily from 2020 in V1. The layer always shows which climatology it uses.
- **Marine Heatwaves** — regions in a marine heatwave, from the platform's OISST series, detected against 1982–2011 and against 1991–2020 (D37); which of the two the Globe layer draws is not decided.
- **Bleaching Alerts** — NOAA Coral Reef Watch alert levels over reefs, with CRW's own baseline and wording. A separate layer from heatwaves because the two baselines differ.
- **Chlorophyll** — NASA satellite phytoplankton density at the surface, global and daily, once its terms are read (D30). The North Atlantic spring bloom. The unexpectedly blue tropics. Chlorophyll at depth, from Copernicus Marine and labelled as a model (owner, 2026-12-23), is part of the water column and comes after V1.
- **Sea Ice** — Arctic and Antarctic ice extent from the NSIDC Sea Ice Index, with the time scrubber (owner, 2026-12-23).
- **Sea Level** — the sea-level anomaly from Copernicus Marine, with the time scrubber (owner, 2026-12-23).
- **Depth Zones** — five ocean depth zones as coloured bands.
- **Marine Protected Areas** — complete WDPA dataset, ~15,000 polygons (WDPA count, shown with its as-of date), colour-coded by IUCN category. 30x30 progress counter. Absent until the provider's current terms are read in full and the reading written down (D51).
- **Biodiversity Hotspots** — Raja Ampat / Coral Triangle, Eastern Tropical Pacific corridor, Red Sea, Coral Sea, Azores.
- **Argo Floats** — positions of ~4,000 autonomous floats, from the platform's ingestion.
- **Events** — storms (from NOAA IBTrACS, terms to read) and other data-detected Pulse items, with their verification badge (section 4).
- **Dive Sites** — top 100 sites from the Atlas.
- **Places** — regions, vents, trenches and seamounts from the Atlas.
- **Research Vessels** — where the major research ships are now, each opening its Atlas page (🔶 PROPOSED, BA-04 §3.1).

The single list of layers is BA-04 §3.1; a layer ships when its source is read and has a platform job (D19).

**Places of interest** (owner, 2026-12-24). The layers carry places
worth stopping at, such as a wreck, a reef or a vent field: zooming in
brings more detail, down to a model. Which records and tiers carry this is
open (RFC-010). V1 shows the wrecks, reefs and vents that have entries, as
highlights and Atlas entries; the bulk record layers and walk-around 3D
models come after V1, each when its source and licence are read (D29).

A press on a marker or polygon opens a small card on the Globe: name, one
line, one picture. Its button opens the same panel the Atlas uses, over
the Globe (D17); there is no separate side panel. An event has a page of
its own and no panel (D6), so the button opens the page. That is the card's
one button; a "Show all" link shows only where the card's layer is live in
V1 (D57).

---

## 4. Pulse

The ocean today and this year. Pulse answers "what is happening in the
ocean right now, and is it unusual?"

**Today's anomalies.** A map and ranked list of the regions furthest
from their climatology today, each with a small chart of the last year
against the baseline. The anomaly maps keep the provider's 1971–2000.

**Heatwaves and bleaching alerts.** Regions in an active marine
heatwave, with start date, duration and category, and coral regions
under a bleaching alert. Heatwaves are detected against two baselines,
1982–2011 and 1991–2020; a switch on Pulse and the event page chooses, and
every figure names its baseline (D37;
`docs/research/2026-12-25-heatwave-baselines.md`). Every block of data shows
its state: current, late or unavailable (D35). The provider's error estimate
shows in the evidence panel only, and is stored from the first day (D36).

**Storms.** Active and recent storm tracks, from a structured track
feed: NOAA IBTrACS (owner, 2026-12-23; its terms are read before use).

**Incidents.** Removed in v0.4. Bathys no longer extracts incidents
(spills, pollution, closures) from news or agency text. Incidents
stay out of V1 (owner, 2026-12-23): no source covers the world
cleanly, and regional patches would mislead on a global globe. The
candidates are recorded in
`docs/research/2026-12-23-ocean-incident-sources.md`. If incidents
return, it is only from an ocean-specific structured source.

**This month in the ocean.** A strip of recent changes from six
structured ocean sources (the sources and their terms are in BA-03). V1
shows the strip (D34); the mock-up draws a chart here instead. Each source
ships when its terms are read (D19):

- **Expeditions now at sea** and their latest dives, from NOAA Ocean
  Exploration, Schmidt Ocean Institute and Ocean Exploration Trust.
- **New species** registered in WoRMS ("described this month").
- **Red List changes:** IUCN Red List status changes for marine
  species.
- **New protected areas:** new or changed protected areas in WDPA.
- **Research vessels now:** where the major research ships are.

The sixth source, NOAA Coral Reef Watch, feeds the bleaching alerts
and outlooks above. Each strip item links to its Atlas page.

**Evidence on every item.** Each event opens its evidence: the
observation behind a heatwave or alert (dataset, product version,
variable, time, area), or the feed record behind a storm or a strip
item.

**Verification status.** Every event carries one of three badges
(operator, 2026-12-22; BA-06 §3.11):

| Badge | Meaning |
|-------|---------|
| **Confirmed** | An authority publishes the event itself, such as a storm in a track feed or a Coral Reef Watch alert level. |
| **Detected** | Bathys's own method found it in provider data, such as a marine heatwave in the OISST series. It also shows its method block. |
| **Retracted** | The event was withdrawn, by the authority or because its input data was revised. It stays visible, marked, with the correction. |

The v0.3 *Reported* and *Disputed* states are removed: they weighed
text sources against each other, and Pulse no longer reads text.

**What Pulse is not.** It shows. It does not send notifications, and it
is not a monitoring service. Each item shows when it was last updated
and by which source, so a reader can judge how fresh it is.

Each event is an Atlas object with its own page and timeline, and no
catalogue (D6); Pulse is a feed of them. All events share one prebuilt
page filled in the browser, with a share picture per event (D33), which
Bathys's own extension makes, not yet built (D79). Pulse's storm tracks come from NOAA IBTrACS (BA-03 §4.1); the first
temperature anomaly product is OISST (BA-03 §0.3).

---

## 5. Stories

Narratives written by people, or drafted with a language model and
passed by an independent scientific review (ADR-002, ADR-018), built on the platform's data and on
curated content. Every story cites its evidence and works in the depth-gradient register of
its subject.

V1 needs twelve stories, and Cousteau's material is told as feature articles
in the Atlas (D90). Six stories and six feature articles are
written first, in their two forms, and reviewed side by side before the
other six stories (D38, D39). Whether the rest keep two forms is open (O42).

### How stories work

Bathys has five story forms. They share one mechanism: a story is an
ordered list of beats, and each beat can drive the interface. The
mechanics follow those proven in the orrery, adapted to the ocean.

**Guided tours** (also called audio tours) are not in V1; they come after
it (D18), and stories in V1 are the written stories. A tour is an ordered list of
narrated episodes, played one after another (RFC-008). Each episode carries timed stages: at a given
second of the narration the interface acts, for example flashing a
panel, scrolling to an element, showing a caption cue, zooming or
rotating the Globe, or navigating to another page. Stages point at
stable named hooks in the interface, not at styling classes, so a
redesign does not break a tour. A stage that finds no target does
nothing and the episode plays on. The listener can pause, skip, or take
the controls at any moment. Candidate tours: *The Curator Tour* of
Bathys, a Cousteau tour, a habitats tour.

**Story arcs with phases.** An arc follows one expedition, dive or
event through time on a scrubber, with a narrated banner for the
current phase. A phase is a named stretch of the arc, such as
Descent, Bottom, Ascent for a deep dive, or Setup, Occupation, Return
for a habitat mission. Phase markers show every event of the arc; each
marker jumps the arc to that moment and can link to the science article
that explains it. The arc opens on a briefing card (what you are about
to follow), and the user can skip to the outcome. Each event in an
arc has a stable id, a stated time precision (second, minute, hour or
day) and a source. Text is keyed to the id, never to a time, so a
corrected time never breaks a translation or a link. Where a time is
reconstructed or only known to the day, the arc says so.

**Essays.** Long-form illustrated pieces, read in sequence as one
spiral narrative. Each essay links out to the objects it mentions and
to the science articles behind its claims.

**Site stories.** A short narrated piece attached to one place in the
Atlas, such as a reef, a wreck or a vent field. It opens from the
place's page and from its marker on the Globe, and it uses the same
beat mechanism: the Globe flies to the site, the time scrubber moves to
the story's date, the evidence drawer opens at the supporting source.

**Data stories.** A narrative where the data is the plot. Example: *The
North Atlantic in 2023*, a year of the basin's temperature told as a
story. The Globe scrubber runs from January to December; phases mark
the spring bloom, the onset of the marine heatwave, its peak, and its
end; each phase narrates what the chart shows and links to the events
and Atlas objects around it. The story is written by a person, or
drafted and reviewed (ADR-002). The data
that draws it comes from the platform, and the story shows its
evidence like any other claim. A data story can be rebuilt for another
year or basin, but the narration is rewritten and reviewed, not
generated from the data.

**Every data story and every Pulse chart ends in a method block** with
the same seven parts, in this order: *What it shows*, *Why it matters*,
*How it was made*, *Data robustness*, *Caveats*, *What it's not*,
*Sources*. "How it was made" states each threshold as a number (for
example "8 or more degree heating weeks") and says which groupings and
names are Bathys's own and which are the provider's. "What it's not"
names the claims the chart does not make. Sources carry the product,
version, date range and issue date. The block is the human-readable
face of the evidence the drawer shows; it never replaces it. (Pattern
taken from Oceanographic and Kanaloa's Ocean Data Bank, reviewed
2026-12-22.)

**Past and forecast.** A data-story format for Pulse: what is forecast
next, set against who was hit before. Example: *The reefs burnt
before*, NOAA Coral Reef Watch's four-month bleaching outlook over the
reefs that reached Alert Level 2 (DHW ≥ 8) in 2023–2025 (BA-03 §1.11). The
forecast and the record are drawn from different products and the
story labels which is which.

### Story collections

The curated v0.2 content lives here as collections. V1 needs twelve
stories (D90). Each collection is
a set of stories whose objects (research assets, places, people) are
Atlas pages the stories link to.

#### Collection: Cousteau

In V1 this material is told as feature articles in the Atlas and holds no
story (D90); whether the Stories index keeps a row that leads to them is open
(O105). The six layers below describe the material.

The emotional centre of Bathys. A dedicated memorial and illustrated
celebration. Its own visual register (Register 5): warmer, with
Cousteau red (#FF6B35) and calypso gold accents.

Told as a six-layer collection. Each layer is an essay with its own
illustrations; the objects in it are Atlas pages: Calypso, the SP-350
Denise, Conshelf I, II and III, and the people. *Calypso Journeys* is
also a story arc on a world map, with a timeline.

**Six layers**

**The Man** — Flowing editorial biography. Born 1910 Saintonge.
The 1936 car accident that turned him toward swimming. The
Aqua-Lung co-invented with Gagnan in 1943. Calypso purchased
for one franc per year from Loël Guinness in 1950. Palme d'Or
at Cannes in 1956. His evolution from exploiter to conservationist.

**Calypso — The Ship** — Full illustrated cutaway. Converted
Royal Navy minesweeper J826. Annotated hotspot labels: bow
observation chamber, main deck crane (SP-350), laboratory,
helicopter deck, crew quarters, dive deck. Calypso sunk in
Singapore January 1996. Her final fate noted honestly.

**The SP-350 Diving Saucer** — Full illustrated profile of the
Denise. Diameter 2.85m. Depth rating 350m. Crew of two on
mattresses. Water jet propulsion (squid principle). Mercury
ballast. Over 1,500 dives. The operational relationship between
Calypso and the saucer described and illustrated as a sequence.
The later Sea Fleas (500m, one-person) as direct descendants.

**The Conshelf Stations** — Three chapters:

*Conshelf I (1962, Marseille)* — 5m × 2.5m cylinder, 10m depth,
Albert Falco and Claude Wesly, 7 days. First proof of extended
subsea habitation.

*Conshelf II (1963, Sha'ab Rumi, Red Sea)* — The centrepiece.
Starfish House at 11m, deeper station at 27m, saucer garage.
Five oceanauts for a month. A parrot as atmospheric canary.
*World Without Sun* won Academy Award for Best Documentary 1964.
Conshelf II structures still exist on the reef today, diveable.
The Atlas dive-site page links here.

*Conshelf III (1965, Cap Ferrat)* — Six oceanauts at 102m for
three weeks. Industrial tasks on a mock oil rig. Philippe
Cousteau among crew. After this, Cousteau turned toward
conservation.

**The Calypso Journeys** — Illustrated world map, nautical chart
aesthetic. Voyage lines animate as user scrolls. Clickable
waypoints open journey cards. Timeline below. 1951 Red Sea
through 1994 final expeditions.

**The Legacy Thread** — Cousteau → Jean-Michel → Fabien (building
Proteus). Ballesta on a parallel line as cultural heir.

#### Collection: Underwater Habitats

Not vehicles — places. The parallel to the orrery's space stations
concept is exact: permanent human presence in a hostile environment,
sustained by life support, enabling science only possible by being
there. NASA has used underwater habitats as space analogues since
1969 — the connection is operational, not metaphorical.

Four habitats receive **dedicated sections**, told as story arcs in
this collection, equivalent to the orrery's space station treatment.
The remaining habitats are standard Atlas cards (section 6). The
Conshelf habitats are dedicated in the Cousteau collection and
cross-referenced here only. The habitats timeline, from Conshelf I to
Sentinel, is a story in its own right: all habitats at the same scale,
on one depth axis, with Sealab III's "never reached" marker.

**DEDICATED SECTION 1 — Sealab I, II, and III**

Three acts. One program. A clean arc from ambition through triumph
to tragedy.

*Act I — Sealab I (1964, 58m, Bermuda, 4 aquanauts, 11 days)*
The US Navy's answer to Conshelf. Running simultaneously with
Conshelf, almost entirely forgotten. Sealab I proved the concept.

*Act II — Sealab II (1965, 62m, La Jolla, 3 teams of 10, 45 days)*
Scott Carpenter — one of the original Mercury Seven astronauts —
volunteered to be an aquanaut. He spoke by phone from the habitat
floor to Gordon Cooper, then orbiting in Gemini 5. An astronaut
on the ocean floor, another in space, talking in real time. No
single moment makes the ocean-space parallel more visceral.

A porpoise named Tuffy was trained to carry tools between surface
and habitat and to find aquanauts in simulated emergencies.

*Act III — Sealab III (1969, 185m attempted, La Jolla)*
Diver Berry Cannon died during the attempt to fix a helium leak
before the aquanauts could enter. He was 33. The program was
cancelled. 185m remained the deepest habitat attempt in history
for more than half a century. DEEP Sentinel plans to exceed it in 2027.

*Illustrated content:* Cutaway of Sealab II; the phone call moment
as an illustrated panel; Tuffy; depth timeline against Conshelf III
and Sentinel planned.

*Fleet tag:* `us-navy-sealab-program`

---

**DEDICATED SECTION 2 — Tektite I and II**

NASA funded an underwater habitat to study team psychology and
physiology for long-duration space missions. Explicit purpose: not
ocean science — space preparation.

*Tektite I (1969, 15m, US Virgin Islands, 4 aquanauts, 60 days)*
Data contributed directly to space station crew schedule design
and psychological support systems.

*Tektite II (1970, 10 sequential missions)*
Mission 6: five aquanauts, all women, led by Sylvia Earle.
Fourteen days at depth. 1970.

When male crews surfaced they were met by the Governor of the
Virgin Islands. When Earle's team surfaced, the press conference
asked whether they had argued among themselves, missed their
hair dryers, and who did the cooking.

Earle's answer — patient, measured, describing the science they
had done — was the moment that defined the next fifty years of
her career. The through-line from Tektite Mission 6 to Mission
Blue, her NOAA tenure, and her position as the ocean's most
prominent living advocate is direct and documented.

*Illustrated content:* Twin Tektite cylinder cutaway; Tektite II
mission timeline with Mission 6 highlighted; portrait panel of
the five Mission 6 scientists.

*Fleet tag:* `nasa-tektite-program`

---

**DEDICATED SECTION 3 — Aquarius Reef Base**

Florida Keys National Marine Sanctuary, 19m depth, since 1987.
Six aquanauts, missions of ten to fourteen days. Ambient pressure —
6 atmospheres — means nine hours per day outside on the reef.
A standard scuba dive to 19m gives forty minutes. An Aquarius
mission gives nine hours per day for ten days.

*NASA NEEMO* — NASA Extreme Environment Mission Operations. Since
2001, astronaut crews train at Aquarius for spacewalks, robotic
operations, and long-duration mission psychology. The communication
delay, slow deliberate movement, isolation, suit-like constraints
of dive equipment all map onto EVA training. Crews who trained
here went on to conduct EVAs from the ISS. Simultaneously a marine
biology field station and an astronaut training ground.

*The 2014 moment* — Fabien Cousteau spent thirty-one days at
Aquarius, breaking his grandfather's Conshelf record. Three
generations connected by the same idea, in the same body of water.

*Illustrated content:* Aquarius cutaway on seafloor; NEEMO panel;
depth comparison chart tracking all habitats from Tektite to Sentinel.

---

**DEDICATED SECTION 4 — DEEP: Vanguard and Sentinel**

*The long pause*
After the habitat boom of the 1960s ended with Sealab III in 1969,
new habitats became rare. Aquarius, placed in 1987, was the last new
one for nearly forty years; it kept living underwater alive as a
working station while nothing new was built. Vanguard in 2025 ends
that pause. And no habitat has gone deeper than the 185m Sealab III
attempted — a mark Sentinel plans to pass. (Dates and the "last new
habitat" claim to be checked against primary sources before
publication, BA-06 §6.)

*Vanguard — in the water now*
12m × 7.5m, crew of four, a week or more. Unveiled in Miami,
October 2025. Deployed off the Florida Keys — the same waters
as Aquarius. The first new subsea habitat in nearly forty years.

Inside: banquettes that convert to bunks, a microwave, a French
press, crockery. Functional and economical. Until you look at
the door — a massive steel disc with a wheel that spins to lock.
And below the wet porch, the moon pool: a permanent opening in
the floor that doesn't flood because the air pressure inside
matches the water outside.

DNV classified. Built with Triton Submarines — who built Vescovo's
Limiting Factor. The deep ocean engineering community is small
and connected.

*Sentinel — the ambition*
Modular: 6m-wide modules connecting into stations of varying
scale. Eight crew in a small configuration — same as the ISS.
Fifty people in a large one. Depths up to 225 metres. Planned
for 2027.

225m is deeper than any habitat has ever operated. Deeper than
Sealab III attempted in 1969. At 225m — 23 atmospheres — the
aquanauts breathe helium-oxygen trimix.

DEEP makes the ISS comparison explicitly: when the International
Space Station launched in November 2000, it drove research,
capital, and inspiration for an entire generation. DEEP believes
Sentinel can do the same for the ocean.

*The closing line:*
Conshelf I, 1962: 10m, 2 aquanauts, 7 days, a steel cylinder the
size of an elevator. Sentinel, 2027: 225m, 50 aquanauts, permanent.
Sixty-five years. The same idea, finally at the scale it always
deserved.

*Illustrated content:* Scale comparison of all habitats drawn to
the same scale; Sentinel great hall interior render; Vanguard
moon pool cross-section; vertical depth profile with Sealab III's
"never reached" marker as a dashed line.

*Fleet tag:* `deep-program`

---

#### Collection: Expeditions

The history of going underwater, globally representative —
deliberately correcting the US-centric bias of most ocean exploration
history.

**The timeline** — horizontal, scrubable, 1930s to present. Key events
as sized dots. It is a view of the Atlas mission catalogue: each dot
opens its mission, and a mission with a story arc offers
to play it. The same dots appear on the Globe scrubber.

Featured expedition arcs: bathysphere dives (1930–34), Calypso
expeditions, Project Tektite, Titanic discovery, DEEPSEA CHALLENGER,
Five Deeps, Pristine Seas missions, current Schmidt and OceanX
expeditions. Each is a mission in the Atlas; the featured ones
also get a story arc with phases.

---

## 6. Atlas

One address per object, `/atlas/{kind}/{id}`. The kinds, set by the
owner on 2026-12-24: **place** (regions, dive sites, protected areas,
vents, trenches, wrecks, reefs), **species**, **research asset**,
**mission**, **organization**, **person** and **event**. The Globe,
Pulse, Stories and search all open Atlas addresses; the Atlas is where
an object's facts live once. An entry is shown only when every fact in
it has a source (owner, 2026-12-24); one source of any kind is enough and
a primary source is preferred (D11). Every entry is a prerendered page of
its own, shown as the panel, and its feature article is at
`/atlas/{kind}/{id}/story` (D3). People and events have no catalogue in
V1: people are named inside entries and articles, events live on Pulse and
their own page (D6).

### Anatomy of an Atlas page

Every kind uses one pattern (owner, 2026-12-24; ADR-006): a page of cards under a
row of kind tiles, and a panel that opens on a card, has its own
address, and on a phone is the whole screen (UXS-002). A catalogue page
also offers a list and a view of the same entries (owner, 2026-12-24,
mockup plan C13). The panel's tabs are:

- **Overview** — three figures, the overview text and links to related
  entries.
- **Story**, **Missions** and **Timeline** — only where the entry has one.
- **Pictures** — the entry's gallery.
- **Data** — every figure as a table.
- **Sources** — the pages the facts were read on.

The one exception is the **feature article** (UXS-001): the long form
for a subject with a story to tell, such as a migration or a home range.
The panel of a place shows "Here today" and a record count in Overview,
answered by routes, and a Timeline tab. Other data panels from the platform
(a region's temperature series, a species' occurrence map) and the evidence
drawer belong to the object; where they sit in the panel is not drawn. The
mock-up builds the pattern for research assets, missions, organizations,
places and species, and it gives an event its own page.

Where a curated field and a structured source disagree, the page shows
both with their sources.

### How the six ocean sources feed Atlas pages

The six structured sources (BA-03 holds access and terms) keep the
Atlas current:

- **Missions** that are at sea get structured facts (dates, positions,
  vessel, site, links) from NOAA Ocean Exploration, Schmidt Ocean
  Institute and Ocean Exploration Trust; log text is not copied (BA-03
  §4.4).
- **Species** get a "described" date from WoRMS and a Red List status
  history from IUCN.
- **Places** that are protected areas get their WDPA changes on the
  timeline, such as a new or changed area.
- **Research ships** get their current position from the research vessel
  position source.
- **Reefs and coral regions** get Coral Reef Watch alerts and outlooks
  in their data panels.

Curated fields stay curated. A source adds timeline entries and data
panels; it does not overwrite a card.

### Expeditions (missions and expeditions)

A **mission** is an expedition, a research cruise, a single dive notable
on its own, or a programme whose parts are child missions (owner,
2026-12-24). Missions are chosen for good stories that differ in era,
ocean, machine and purpose, not loaded in bulk. An expedition or a dive
carries a story of six to eight dated beats, reviewed by a second
reader; a programme carries none.

Each entry answers:

- *The question* — what scientific or exploratory question motivated this mission
- *Who* — lead researchers, institution, vessels deployed
- *When* — date range, phase structure for multi-phase programs
- *Where* — region, depth, geographic scope
- *What happened* — key events narrative, including failures
- *What changed* — the specific discovery or outcome. Why this mission matters.
- *Status* — Complete / Active / Ongoing program
- *Links* — vessels, researchers, dive sites, species discovered

Featured entries: bathysphere dives (1930–34), Calypso expeditions,
Project Tektite, Titanic discovery, DEEPSEA CHALLENGER, Five Deeps,
Pristine Seas missions, current Schmidt and OceanX expeditions.

### Vessels and submarines

These are **research assets**: things that carry instruments into or
onto the ocean, whether they move or not (ships, crewed submersibles,
robots on a cable, free robots and floats, satellites, observatories,
habitats). A tagged animal is an observation of a species, not an asset
(owner, 2026-12-24).

**Research asset fields:**

- Type (research ship / crewed submersible / robot on a cable / free robot or float / habitat / towed sled)
- Builder, operator, commission/active dates
- Technical specs (length, displacement, depth rating, endurance)
- Deployment method
- Mother ship → deployed vehicle relationship (visual diagram)
- Operator (a link to its organization)
- Key missions (3–5, linked)
- Current status
- Significance — what this vessel contributed that no other could

**Research ships:**
Calypso · RV Atlantis · RV Falkor · RV Petrel · RRS Discovery ·
RRS James Cook · RV Sonne · RV Meteor · RV Polarstern ·
Marion Dufresne · Akademik Mstislav Keldysh · Xuelong 2 ·
RV Kairei · RV Kaimei

**Manned submersibles:**
Bathysphere · Trieste · SP-350 Denise (Cousteau collection link) · Alvin ·
Mir-1 and Mir-2 · Nautile · Shinkai 6500 · Limiting Factor ·
DEEPSEA CHALLENGER · Fendouzhe · Deep Sea Warrior

**ROVs and AUVs:**
Jason and Medea · Hercules and Argus · SuBastian · Kaiko ·
VICTOR 6000 · Sentry · Nereid Under Ice

### Habitats (Atlas objects)

An underwater habitat is a research asset, a stationary one, like a
ship that stays put (owner, 2026-12-24). The four with
dedicated story arcs (Sealab, Tektite, Aquarius, DEEP) are linked from
their entries. Card-only habitats:

- *Ben Franklin mesoscaphe (1969)* — Piccard fils, 30 days drifting the Gulf Stream. Card only.
- *Hydrolab (1966–1985)* — 19 years, 700+ scientists. Scientific workhorse. Card only.
- *Proteus (planned)* — Fabien Cousteau, Yves Béhar, Curaçao. Card only until built.
- *Conshelf I, II, III* — dedicated stories in the Cousteau collection. Cross-reference cards here.

### Fleets

A fleet is not a kind of its own: it is the list of research assets on
its organization's page (owner, 2026-12-24).

### People (researchers and explorers)

Person is a reserved kind with no catalogue in V1 (D6): people are named
inside entries and articles. The roster below is the globally representative
one a later catalogue draws on; each entry is an editorial card:
portrait, biography, key expeditions, notable discoveries,
links to related research assets and missions.

*Pioneers:* Hans Hass (Austria) · Jacques-Yves Cousteau (France, links to the Cousteau collection) · Don Walsh (USA) · Jacques Piccard (Switzerland) · Robert Ballard (USA)

*Active scientists:* Sylvia Earle (USA) · Antje Boetius (Germany) · Enric Sala (Spain) · Laurent Ballesta (France) · Asha de Vos (Sri Lanka) · Edith Widder (USA) · Jon Copley (UK) · Mensun Bound (UK) · Victor Vescovo (USA) · Anatoly Sagalevitch (Russia) · Pinxian Wang (China)

*Engineers:* Ron Allum (Australia) · James Cameron (Canada)

### Species

The species library. In V1 it holds curated cards only: a card for each
species that a feature article, a place or a story names, written and
reviewed by the catalogue recipe, with no on-demand long tail and no
bulk cards (owner, 2026-12-24). The mock-up enters it by kind tiles,
like every catalogue. Four further entry paths (by taxonomy, depth zone,
geography and theme) are not in the mock-up; entering a depth zone
shifts the interface to the corresponding depth register.

Data backbone: OBIS, IUCN Red List, WoRMS, FishBase, SeaLifeBase.
Every species card cites its sources.

Each species page adds a live occurrence map and a count of records by
year from the platform's biodiversity ingestion, the date the species
was described (WoRMS) and its Red List status history (IUCN).

**Six content sections:**

**Marine Plants & Microbes** — Phytoplankton (50% of Earth's O₂), diatoms/dinoflagellates/coccolithophores, seagrass, kelp forests (*Macrocystis pyrifera*, 30cm/day), mangroves.

**Invertebrates** — Corals (animal, not plant; bleaching mechanism), cephalopods (*Architeuthis dux* filmed alive by JAMSTEC 2004), immortal jellyfish *Turritopsis dohrnii*, echinoderms, crustaceans, glass sponges (potentially thousands of years old).

**Fish** — Sharks (500+ species; 37% threatened; IUCN breakdown; corridor sites as refuge). Blobfish properly explained — a normal deep fish, only collapses at surface. *Mola mola* — heaviest bony fish, up to 2.3 tonnes.

**Marine Mammals** — Blue whale (largest animal ever, 30m, 190t). Asha de Vos connection: northern Indian Ocean population doesn't migrate. Sperm whale (2km+ depth, 90-minute breath-hold, giant squid in darkness). Vaquita (fewer than 10 remaining).

**Marine Reptiles & Birds** — Seven sea turtle species (magnetic navigation). Galápagos marine iguana (only aquatic lizard). Wandering albatross (3.5m wingspan).

**Deep Sea & Extremophiles** — Hydrothermal vents (discovered 1977, Alvin). Chemosynthesis. Tube worms, yeti crabs, vent shrimp. Each known vent field mapped with discovery date and expedition. Hadal species. PCB concentrations in Challenger Deep amphipods.

**The endemism thread** — Gold endemic badge on endemic species. Counter per biodiversity hotspot. 18.2% endemism in Galápagos.

### Dive sites

Top 100 sites are Atlas places of kind dive site. Filter by type. Each
page carries the site's depth and decompression information and its
history. A **Plan This Dive** button that loads the site's depth profile
into the Lab simulator comes with the simulator, after V1 (D4, D44).

Featured: Eastern Tropical Pacific corridor (Galápagos, Cocos,
Malpelo, Revillagigedo) · Sha'ab Rumi/Conshelf II (links to the
Cousteau collection) · Raja Ampat · Tubbataha · Thistlegorm · Chuuk
Lagoon · USAT Liberty · The Yongala · Poor Knights · Monterey Bay.

### Search

Search covers every Atlas entry (species, places, research assets,
missions, organizations, dive sites), the stories, the science articles,
the glossary and the data sources (operator, 2026-12-22; TA
§components/search-index). Results group by object kind.
It is a catalogue search, opened from a command palette as in Orrery;
there is no text corpus behind it. V1 search is a static index built with
the site (D7). Platform search over places and events that come from data
follows after V1, when the platform can index an extension's content; their
measured values are reached through them, not indexed (RFC-012). Search is
full text: every word of every article and entry on the site is searchable
(D27). The words a visitor types are never sent anywhere (D50).

---

## 7. Science

The knowledge engine of Bathys, and an encyclopedia of how the ocean works for
anyone from 7 to 77 (D60). It is cohesive, navigable and full of pictures. It is
made of **science sections**, each opened by its **101**, the first lesson, and
each holding **science articles**; they have nothing to do with stories. V1 holds
eleven science sections, Coral reefs among them, and some sixty science
articles, from physics down to life in the sea (D61, D173, D177). Science explains how something works; a particular thing that
exists, and every animal or group of animals, is in the Atlas (D62). A science
article whose subject Bathys measures leads to where it can be seen today, and
each data view leads back to the science article that explains it; charts from
collected data and the platform's analysis come in along the way (D63).

The reader meets three levels: the landing, with the ocean in section, the eleven
sections and the glossary; a science section, with its 101, its instrument and
its science articles; and a science article, in one shape. The instruments on
light and pressure (section 8, D44) and an echo timer stand in their sections'
101s. The Science Lens leads here from every other surface, and every page has
at least one note before V1 (D43).

The hero illustration and the six pillars below come after V1. The pillars carry
live charts from the platform: the climate pillar charts the real temperature
series, coral bleaching events and sea level, not only diagrams.

Opens with the ocean cross-section hero illustration — the most
complex graphic in the project. Full water column, all zones,
organisms at correct depths, interactive zone navigation.

**Six pillars** (secondary navigation):

**1 — Ocean Physics** — 101 card + pressure gauge (drag-to-explore), colour absorption spectrum, sound speed profile (SOFAR channel), thermocline cross-section.

**2 — Ocean Chemistry** — 101 card + pH timeline (pre-industrial to 2100 scenarios), bioluminescence mechanism, salinity variation globe overlay.

**3 — Ocean Biology — Zones of Life** — Zone cross-section as primary navigation. Five zones clickable: epipelagic, mesopelagic (deep scattering layer, biological pump), bathypelagic, abyssal, hadal (PCB concentrations in Challenger Deep amphipods).

**4 — Ocean Geology** — 101 card + plate tectonics map, hydrothermal vent cross-section (animated), cold seep communities, sediment core timeline.

**5 — Ocean & Climate** — 101 card + thermohaline conveyor belt (animated, interactive slider), coral bleaching timeline, sea level projections, ocean acidification causal chain.

**6 — Ocean Technology** — 101 card + tool spectrum diagram (all technology types by depth), multibeam sonar animation, Argo float cycle, eDNA technology.

Each live chart names its dataset and shows its evidence like any
other claim, and links to the Atlas objects it concerns.

---

## 8. Lab

After V1. The Lab has no item in V1's bar; its two instruments, light and
pressure at depth, sit inside the science sections on light and pressure, and the
Lab returns as a surface with the simulator (D44).

The most technically unique surface in Bathys. The decompression
simulator does not exist anywhere as a free, beautiful, educational
tool. Explicitly not a dive planning tool. The simulator waits for the
validation of its engine, and the Lab's other tools ship first (owner,
2026-12-23, OQ-13); the mock-up shows light and pressure at depth inside
Science. The simulator and dive planning come after V1 (D4), and the two
sections below describe the Lab as it grows.

The Lab is the v0.2 Dive Lab, minus the dive sites, which are now in
the Atlas. A site's "Plan This Dive" button opens the simulator with
that site's profile.

**Section 1 — Physics of Diving** — Nitrogen narcosis (Martini effect), oxygen toxicity window (interactive chart updating with gas mix selection), pressure, light, sound, thermal effects in diver-specific context.

**Section 2 — Decompression Simulator**

Desktop: three-panel canvas.

- Left: Dive Plan Builder (drag-to-draw depth/time profile, gas cards dragged to depth ranges)
- Centre: 16 Tissue Compartment bars (Bühlmann compartments, real-time fill, ceiling shown)
- Right: Deco Schedule (updates real-time, model selector: ZHL-16C / VPM-B / RGBM / Haldane 1908)

Mobile: preset depth profiles via swipeable card picker. All three panels fully functional stacked vertically.

Freediving module: O₂ depletion and CO₂ accumulation during breath-hold. Shallow water blackout mechanism with live O₂ curve simulation.

---

## 9. Data and Cross-Cutting Systems

### Sources and credits (`/data`)

Where the numbers come from (owner, 2026-12-23). Bathys is not an API
hub: it offers no dataset downloads and no public data API, and passes a
provider's values to its own pages only where that dataset's terms allow
it (D95; ADR-016). The page lists:

- **Sources** — each dataset with its provider, licence, version,
  coverage, the credit line it requires, and a link to the provider's
  own download. Rights are shown as "to verify" until the provider's
  terms are read; they are never assumed. The list is generated from
  the platform's dataset records (`datasets.json`).
- **Citing and sharing** — charts and pages can be cited and shared.
  The reuse kit under each chart (BA-05 section 8) offers a citation,
  the chart image and a link, not the data behind it.
- **MCP server** — comes later. It answers questions about stories,
  places and results with citations and links. It does not hand out
  provider data in bulk, and it is not part of any early release.
- **Credits** — data-driven page: pictures and datasets with licence and
  credit (D47). Non-commercial videos and pictures whose licence forbids
  derivatives are shown like any other (D48). See BA-06 for the full
  provenance system.
- **Colophon** — Bathys's own work: renders, maps, diagrams,
  illustrations, writing, fonts and code. It says once per section that the
  illustrations are generated from written briefs and checked against
  references, and prints no brief (D49); a picture's caption says "Bathys
  illustration" and what it was checked against (owner, 2026-12-24).
- **Library** — every source, grouped by kind, sorted before V1 and without
  the link audit's codes (D47). Credits lists pictures and datasets with
  licence and credit.

### Cross-cutting

**Evidence drawer** — every claim in Bathys opens it. For a claim from
data: dataset, product version, variable, time and area. For curated
content and stories: the cited source. For an event: its source and
its verification status (section 4). Bathys
makes no machine-made claims, so there is no machine-generated label.
Translated and drafted text is disclosed in its provenance record and on
the Colophon (ADR-002).

**Science Lens** — in V1 (D5). It marks terms on the page and shows one
note at a time beside it, with a link into `/science` for the full
explanation (section 2). Every page has at least one note before V1, and the
"nothing here yet" message stays as a safety net (D43).

**Depth register transitions** — Section-level CSS attribute, 1200ms
transition. The effect is a descent, not a page change.

**Time scrubber** — one control, shared by the Globe and data stories
(section 3).

**Search** — one search across objects, stories and science articles (section 6).

**Guided tour** — the narrated tour mechanism of section 5, available
from any surface. After V1 (D18).

**Corrections** — a correction or retraction updates the record and
stays visible, instead of being replaced silently. No page says when it was
checked, and an Atlas entry has no list of corrections; the history is in the public
repository (D42). V1 has no way for a reader to report an
error (D9).

### 3D scenes

Bathys is built in three dimensions, the way the orrery is, and goes
further: where the orrery builds most of its models from code,
Bathys starts with the seafloor and water explorer and adds real 3D
models and textures of chosen places later. Each scene teaches
something and links to the objects it shows.

| Scene | Where | What it shows |
|-------|-------|---------------|
| **Seafloor and water explorer** | Globe | The main 3D (owner, 2026-12-22): zoom from the globe below the sea surface and fly over ridges, valleys, trenches and shelves (GEBCO); temperature and currents at any depth (Copernicus Marine) as a depth slice, a vertical curtain, or a 3D volume (prototype 01: ray-marched, partial, look untuned) come after V1 (D30). Measured and estimated seafloor look different; the vertical exaggeration in use is shown. BA-04 §19A. |
| **The globe** | Globe | Bathymetry as relief, data textures draped on the sphere (temperature, anomaly, chlorophyll, sea ice, sea level), current particles. |
| **The descent** | Stories, Science, Atlas (depth zones) | A continuous dive from the surface to the hadal zone. Light fades by depth, pressure and temperature read out, animals appear at their real depths, the depth register shifts as you sink. The Science cross-section becomes a place you move through. |
| **Vessel and habitat viewers** (later) | Atlas pages, story collections | Explorable models of Calypso, the SP-350, Trieste, Alvin, Shinkai 6500, Limiting Factor, Conshelf II, Sealab II, Aquarius, Vanguard: rotate, cut away, pick a part to read about it (the orrery's ISS explorer is the model). Mother ship and deployed vehicle shown together. |
| **Seafloor sites** (later, first enrichment) | Atlas places, stories | Detailed terrain from high-resolution bathymetry for trenches, vent fields, seamounts, reefs and wrecks, with the expedition tracks and dive sites placed on it. |
| **Species models** (later, after sites and wrecks; not in the first mock-up) | Atlas species pages | Featured animals in 3D at true relative scale, beside a diver for size; a scale lineup from plankton to blue whale. |
| **Site reconstructions** (later) | Atlas dive sites | Photogrammetry of wrecks and reefs from the owner's own dives, where captures exist. |
| **Data in 3D** | Pulse, data stories | A year of anomalies as a time-lapse on the globe; Argo profiles as vertical columns; a storm's track over the warm water that fed it. |

**Featured places** (owner, 2026-12-23). High-resolution terrain beyond
GEBCO and EMODnet goes to 20 to 40 featured places across the world's
oceans, each famous for something: a trench, a ridge, a vent field, a
wreck, a reef. Each place uses a public survey where its licence allows
it (BA-06). The candidate list is content work still to draft; no
place is chosen yet.

Until V1 ships, 3D models are free and openly licensed ones and the
owner's own photogrammetry; a commissioned model gets a per-model
quote when a story needs one (owner, 2026-12-23).

**Models at places of interest** (owner, 2026-12-24; moved after V1 by
D29). Wrecks and reefs appear as 3D models on the Globe itself, as the
deepest tiers of a
place of interest: tap the Thistlegorm's pin, zoom in, and the wreck
sits on the seafloor at its depth (RFC-010). This is the owner's current
wish and replaces the earlier remark of 2026-12-22 that 3D is not for
wrecks or animals; exploring the terrain stays the main 3D. The models
come after V1, each when its source and licence are read (D29).

Every model and texture carries a provenance record (BA-06) and a
size budget (BA-04 §19). Every scene has a 2D, text and keyboard
equivalent (BA-05 §10).

---

## 10. User Journeys

**The curious non-specialist** — Globe, scrub back to 1998 and watch
the Pacific warm in an El Niño year → tap the Gulf Stream current →
Galápagos hotspot → the Atlas species page for a shark, with its
occurrence map → Pulse: a marine heatwave in progress and its
evidence, then "this month in the ocean" and an expedition now at sea
with its latest dive → the data story *The North Atlantic in 2023* →
the Pristine Seas mission, where Enric Sala is named → the
Cousteau collection, starting with *The Man*.

**The diver** — Atlas: Thistlegorm → its depth and decompression
information and history → Plan This Dive → Lab: the 32m/45min
profile, tissue bars recognisable from a dive computer → Bühlmann vs
VPM-B comparison → nitrox 32 bottom time extension → oxygen toxicity
curve explained visually. Then Cocos Island, where the page's
temperature panel shows what the water has been doing this month. (The
steps from Plan This Dive through the toxicity curve come after V1, D4,
and wait for the engine's validation, OQ-13; the Lab itself returns with
them, D44.)

**The student or researcher** — Science, climate pillar → the live
sea-surface-temperature chart, named dataset and climatology in the
evidence drawer → Bühlmann coefficient table in source code (Sources and credits:
Credits link) → DOI to Bühlmann 2002 → the 1977 Alvin mission's
entry and its story → *Riftia pachyptila* occurrence data →
MBARI credited with data licence. Considers the project citable.

**The person who wants to know where the numbers come from** (owner, 2026-12-23) —
Sources and credits → finds the sea surface temperature anomaly
dataset, reads its licence and the credit it requires → follows the
link to the provider's own download → opens the evidence behind a
bleaching alert on a Pulse chart → cites the chart and the dataset
version from the reuse kit. Bathys serves no raw data, so there is
nothing to scrape; the provider is the source. An MCP server for AI
assistants comes later and explains with citations (BA-04 section 16).

---

## 11. What Bathys Is Not

| Not a... | Because... |
|----------|-----------|
| **Dive planning software** | Does not save dive plans, does not connect to dive computers. It is the science behind the dive, not the operational tool. |
| **Conservation campaign** | Presents conservation data honestly. Does not advocate for a specific position. The 30x30 progress bar is a fact, not a call to action. |
| **Species identification app** | Does not support photo identification, field notes, or dive logging. |
| **Encyclopaedia** | Coverage is curated. V1 has a species card only for a species that a feature article, a place or a story names, with no long tail (owner, 2026-12-24). |
| **Academic journal** | Cites primary literature and uses real data. Not peer-reviewed. Credits page distinguishes data sources, literature, and curated content. |
| **Tourism site** | Lists top 100 dive sites with honest depth and decompression information. Does not promote operators, liveaboards, or travel products. |
| **Alerting service** | Pulse shows what is happening and when it was last updated. It sends no notifications and makes no promise of timeliness. Do not use it for safety decisions at sea or on the water. |
| **News site** | Bathys does not publish breaking news, does not write headlines, and does not rank events by attention. |
| **News or literature aggregator** | Bathys does not collect, index or summarise news, papers, reports or podcasts. Papers are cited as sources only. |
| **Commercial intelligence product** | No workspaces, watchlists, private data or paid tiers. The evidence is public. |
| **API hub or data portal** | Bathys offers no public data API or dataset downloads; its own pages receive a provider's values only where the dataset's terms allow it (D95). Providers stay the source; Bathys links to them (owner, 2026-12-23). |

---

## Changelog

- v0.14 · 2026-12-31 · No page says when it was checked (owner).
- v0.13 · 2026-12-26 · Section 7: eleven science sections, Coral reefs added, and some sixty science articles (D173,
  D177).
- v0.12 · 2026-12-26 · "Redistributes no provider data" corrected to what D95 and ADR-016 allow.
- v0.11 · 2026-12-25 · Drafted stories pass an independent scientific review, not the owner's (D102, ADR-018; §5).
- v0.10 · 2026-12-25 · Data from 2020 and the long record in V2 (D93); a day's map is one data file (D95); twelve
  stories, Cousteau as feature articles (D90).
- v0.9 · 2026-12-25 · The reference to the superseded ADR-003 now names ADR-013, and section 5 says who makes an
  event's share picture (D79).
- v0.8 · 2026-12-25 · Science (section 7 and its row in section 2) is an encyclopedia of science sections and science
  articles, with its line against the Atlas and its links with the data (D60 to D63); "chapter" replaced where Science
  is meant.
- v0.7 · 2026-12-25 · The owner's answers written in: full-text search (D27); curated wrecks, reefs and vents, surface currents and chlorophyll, the whole record and the Globe's six views (D29 to D32); event pages (D33), the six-source strip (D34), data states and the error estimate (D35, D36), two heatwave baselines (D37); the stories (D38, D39); corrected entries (D42); a Lens note on every page (D43); the Lab after V1 with its instruments in Science (D44); six openers (D45); no strong turquoise (D46); Library, Credits, licences and the Colophon (D47 to D49); search words never sent (D50); protected areas' terms (D51); the card's second link (D57).
- v0.6 · 2026-12-25 · The owner's answers written in: the three parts and English first (D20, D1); the Lab (D4); the Science Lens as drawn (D5); no people or event catalogue (D6); static search (D7); layers from routes, daily maps as picture tiles, protected areas as tiles (D8, D14, D15); no error report (D9); one source (D11); the highlight card and the Atlas panel (D17); no guided tours (D18); absent until sourced (D19); a page per entry and `/story` (D3); Home and `/globe` (D2).
- v0.5 · 2026-12-24 · Owner decisions of 2026-12-23 and 2026-12-24 and the mock-up written in: V1 is everything in the mock-up built in one pass (amends D2); no accounts; the seven Atlas kinds, with research assets, missions and organizations in place of vessels, habitats, fleets, expeditions and institutions; one card-and-panel pattern with feature articles as the exception; an entry is shown only when every fact has a source; species as curated cards only; platform search from the start; places of interest on the Globe; guided tours and drafted text; the Colophon.

---

*Bathys — BA-02 Project Concept · v0.13 · December 2026*
