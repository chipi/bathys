# RFC-010 — Places of interest on the Globe: pins, tiers, cards and the way down

> **Status** · Draft v0.10
> **TA anchor** · TA §components/globe-engine · TA §components/tile-set · TA §components/rendered-assets · TA §contracts/route-table · TA §contracts/curated-files · TA §contracts/atlas-id · TA §constraints/performance-gate · TA §constraints/webgl2-with-fallback
> **Related** · PRD-001, BA-02 §9 and BA-04 §19 (models at places of interest, owner, 2026-12-24), ADR-001 (CesiumJS), ADR-006, ADR-011, ADR-016, IA §url-structure, RFC-004 (content model), RFC-007 (provenance, variants), RFC-008 (tours, after V1), the mock-up's Home, Globe and Atlas pages, prototype 01
> **Closes into** · ADR-NNN (pending): the place-of-interest record and its tiers; ADR-NNN (pending): 3D models and tracks on the Globe
> **Closing slice** · Part 3, the Globe
> **Why this is an RFC** · The owner wants the Globe's layers to carry clickable places that open a card and let the visitor zoom down to more detail (a wreck model, a reef, a migration path); which records, which tiers, which imagery at each, and what a phone can carry are open.

## The question

The Globe, at `/globe` (Home, at `/`, has its own smaller globe), shows
layers (highlights, now, life, seafloor and places, vessels and
instruments). The owner wants each layer to carry places worth stopping
at: a wreck, a reef, a vent field,
a seamount where hammerheads school, the corridor blue whales follow, a
heatwave's footprint. Pressing one opens a small card whose button opens
the entry's Atlas panel over the Globe (D17); zooming in brings more
detail, down to a model of the wreck or the reef; and every panel leads to
the science article that explains what is seen.

Orrery does this for the Moon and Mars: per-site pins tinted by nation,
four tiers chosen by how large the site is on screen (a glyph, a 3D
model of the lander, regional and detail imagery laid on the sphere, a
panorama to stand inside), a flat true-scale patch at the deepest zoom,
rover traverses with stops that have their own addresses, a source card
that names the imagery and its resolution at each tier, and a low mode
for phones. Bathys has a different engine (CesiumJS, ADR-001), real
terrain and tiles of its own, and ocean subjects that move (animals,
ships, floats). The question is the record, the tiers and the budgets.

**What V1 holds.** Of wrecks, reefs and vents, V1 shows the curated ones
only, those that have entries, as highlights and Atlas entries. The bulk
layers and the walk-around 3D models come after V1, each when its source and
licence are read (D29). The water column is after V1 too (D30). The six view
buttons stay, and on a phone the source under each layer switch stays visible
(D32).

What the mock-up draws on 2026-12-24 (`web/mockup/explore.html`,
`heroes.js`, `index.html`), as it is redrawn for D17 and D18:

- a Highlights layer with ten stops, each opening a **card**: a picture, the
  kind, the name, one line and a button. The heatwave and float cards also
  carry a quieter "Show all" link (D57). The WHOI and heatwave cards have no
  picture;
- the button, "Open in the Atlas", opens the entry's **Atlas panel** over the
  Globe, 520 px wide and the whole screen below 600 px. The mock-up does it
  by framing the catalogue page; the heatwave's button opens the event's
  page instead;
- no side panel of the Globe's own, and no tour button;
- a layer panel in which only the Highlights switch draws, and on Home a
  smaller globe with three pins that link to other pages.

It does not draw what a press opens on any layer but Highlights, the
panel's loading and unavailable states, tiers, tracks with stops or
models.

## Use cases

- A diver taps the pin on the Strait of Gubal, sees the Thistlegorm's
  card and opens its entry. After V1 the diver zooms in and the wreck appears
  as a model on the EMODnet seafloor at 30 m.
- A student turns on Life, sees the Cocos–Galápagos corridor drawn as
  tracks of tagged hammerheads, taps a stop, and reads the science
  article on seamounts.
- A visitor shares a highlight's Globe address
  (`/globe?hero={id}`, IA §url-structure); the link opens the Globe there
  with the card open. The address of the Lucky Strike entry,
  `/atlas/place/{id}`, opens the entry.
- A phone on a slow connection shows the pins and cards but not the
  models.
- A visitor turns on Organizations and sees where WHOI, JAMSTEC, Ifremer
  and NOAA are based; tapping WHOI's pin on Cape Cod opens its card, and
  the card's button its panel, with its fleet and the places its missions
  went.

## Goals

1. One record for every place of interest, whatever the layer, linked to
   its Atlas entry and its science articles.
2. Detail that grows with zoom, chosen by size on screen, capped per
   place (the walk-around models and the water column after V1).
3. Every tier names its source, its resolution and its uncertainty.
4. A card on a press, the Atlas panel one step further, and an address
   for what is open.
5. A phone budget the Globe never exceeds.

## Constraints

- **CesiumJS** (ADR-001), with the prototype's terrain and imagery tiles.
- **V1 is curated places** for wrecks, reefs and vents, with no bulk layer of
  them and no walk-around model (D29).
- **Performance gate** (TA §constraints/performance-gate): the Globe holds
  its frame rate on the reference phone.
- **Atlas ids** (TA §contracts/atlas-id): a place on the Globe is keyed by
  the id its Atlas address carries. Every entry has its own page,
  `/atlas/{kind}/{id}`, shown on its catalogue as the panel, and its
  article at `/atlas/{kind}/{id}/story`; the separate full page for a
  place folds into the panel and the article (D3).
- **A press opens a small card** (name, one line, one picture) whose button
  opens the Atlas panel over the Globe; there is no separate side panel
  (D17; [ADR-006](../adr/ADR-006-one-card-and-panel-pattern.md)).
- **Data layers come from routes** (D8, D15, D95;
  TA §contracts/route-table). A day's map is one data file per day that the
  Globe colours itself, and the value under the pointer is read from the same
  file. That gives the engine a job the pictures did not: it decodes and colours
  a layer on the phone. A first proof did both on a laptop with software
  rendering ([findings](../research/findings/day-file.md)); on a phone it is still to
  prove. Argo floats are a layer the reader turns on, off when the Globe opens
  (D105).
  Protected-area outlines are drawn into tiles and the shapes never reach
  the browser; a route names the area under a click. Every record layer
  is capped by window and count (RFC-002), so a wide view draws less than
  is held.
- **The ground is static tiles** on Bathys's own origin (ADR-016).
- **Without WebGL 2** every scene has a 2D equivalent
  (TA §constraints/webgl2-with-fallback).
- **Provenance** (RFC-007): every tile, model and track has a record.

## Proposed approach

### 1. The record

A place of interest is an Atlas entry (place, research asset, mission,
species, event) plus what the map needs, joined by id, so an entry with
nothing for the map is not on it. The authored fields are in
TA §contracts/curated-files and what reaches a row in
TA §contracts/curated-import and §contracts/data-dictionary. Beyond
those, the Globe needs to know which layer shows the entry, the deepest
tier it offers and what each tier draws from, the stops of a track,
whether it stands on land, the line and picture of its card and which
entries are highlights. Where these are written is proposed in
TA §contracts/curated-files, "The Globe's authored fields".

### 2. Tiers and models, by size on screen (after V1)

This section is the design for after V1. D29 puts the walk-around models
after V1 and D30 the water column, which are what tier 3 draws and part of
tier 2. In V1 a place is a pin (tier 0), a card and a panel, over ground that
is the tile set's at every zoom. Whether a footprint or finer imagery of one
place (tiers 1 and 2 without a model) comes into V1 is not stated by either
decision; this RFC proposes that it waits with the rest.

| Tier | Shown when the place is | Drawn |
|---|---|---|
| 0 | small on screen | a pin in the layer's colour, on the seabed at its depth; a label when there is room |
| 1 | larger | its footprint or track; for a single object, a simple model at true size |
| 2 | close | the detail of the place: our seafloor and reef imagery at its finest level, along-track imagery, a model from a survey where one is licensed (a wreck's photogrammetry, a reef's) |
| 3 | entered on purpose | standing in the place: a 360 view or the model to walk round, the water column at that point (the C12 column), a profile through it |

The tier is chosen by the place's size in pixels, not by camera
distance, and capped at `tier_max`. Tiers cross-fade. A small number of
places may be above tier 0 at once (least-recently-used out), so a
dense region does not exhaust the phone. Tier 3 is entered by a button
("Stand at the wreck", "Into the water column") and left by its mirror.

Where Orrery hands off to a flat 2D patch at true scale, Bathys does not
need to: the prototype's terrain is already at true scale to level 13.

### 3. Places on land

An organization in the Atlas has its headquarters on the map, in an
Organizations layer (not in the mock-up's layer panel, which shows one
organization among the highlights): a pin on land at the address it
publishes, tinted
with the organization's colour (the catalogue's operator colours). These
are the first places of interest that are not in the ocean; home ports,
field stations and ground stations may follow. A land place reaches tier
1 at most (its pin and label); its panel shows the organization's fleet
and links to the places its missions went, so the map can be read from
an institution outward. The address is the organization's own published
one, recorded with its source (RFC-007).

### 4. Tracks

A track is a line with stops: a tagged animal's path, a ship's cruise, a
float's drift. Each stop has an id that can be part of the address
(`…?stop=2026-12-21`, proposed; IA §url-structure does not list it). Tracks are drawn as lines on the sea surface or
at their depth, tinted by layer; a track may be played back in time
with the time scrubber. Animal tracks come from tagging datasets whose
licence allows showing (RFC-007, display scope); where only a published
map exists, the track is drawn as a corridor, said to be approximate.

### 5. Card, Atlas panel, Science

- **Card**, on any press (D17): the name, one line, one picture and one
  button. The mock-up adds the kind above the name. A "Show all" link, which
  turns on the whole layer, shows only on a card whose layer is live in V1
  (D57), so a wreck or vent card has none (D29).
- **Atlas panel**, opened by the card's button: the panel of UXS-002, with
  its tabs, over the Globe. The Globe has no panel of its own. An event has
  a page of its own and no panel (D6), so the heatwave's button opens the
  page.
- **To draw first.** The card and the panel over the Globe are drawn for the
  highlights, and the live blocks of a place ("Here today", the timeline; TA
  §contracts/route-table, routes 7 to 9) with their loading and unavailable
  states are drawn in the panel for one place. A press on the other layers
  is not drawn yet.
- **Science.** The panel and the entry lead to the science articles the
  place links to, through the Science Lens (in V1, D5), and a science article lists
  the places that show it. The build checks links both ways.
- **Source card** at tier 2 and 3, after V1 with them: the imagery's source,
  resolution and product, and the position's uncertainty in metres.

### 6. Phone budgets

- The quality tier is detected on each visit and never stored
  (TA §constraints/no-browser-storage); a chip (auto, low, high) may
  change it. Low is the default when the phone asks to save data or to
  reduce motion: it keeps the pins and cards, and after V1 loads tier 2
  and 3 only on a press.
- After V1, models are 3D Tiles or glTF within a size cap per model; a model
  over the cap is offered as "Load the model (~8 MB)".
- The six view buttons stay, and the source under each layer switch stays
  visible on a phone (D32).
- The places within view are loaded from a small index per region, not
  all at start.

### 7. The first places: heroes on a mixed opening map

The Globe opens on one layer, **Highlights**, that mixes a few heroes:
one place for each kind of wonder, spread across the oceans, each in its
kind's colour, so the first look shows the range of what Bathys holds.
Each hero is a door: its card's button opens the entry, and where the hero's
layer is live in V1 a "Show all" link turns that layer on (D57). Wrecks,
reefs and vents have no bulk layer in V1 (D29). A card's address is
`/globe?hero={id}`. The set the mock-up draws, with what is in hand on
2026-12-24. Its last column is the tier the material in hand would reach
after V1 (§2):

| Hero | Kind | In hand | Tier it reaches now |
|---|---|---|---|
| SS Thistlegorm, Strait of Gubal | wreck | EMODnet seafloor, reef imagery, the wreck's position, the owner's wreck photos | 2 (a model needs a licensed survey) |
| The ribbon reefs, Great Barrier Reef | reef | Sentinel-2 over the reefs | 2 |
| Cocos Island | sharks at a seamount | 103 OBIS hammerhead records, the owner's photos | 2 |
| The hammerhead corridor, Cocos to Galápagos | migration | the two ends' records | 1, as an approximate corridor until a tagging dataset may be shown |
| Lucky Strike, Mid-Atlantic Ridge | vent field | EMODnet seafloor, the water column | 3 (the water column) |
| Challenger Deep | the deepest place | GEBCO trench, the Trieste and DEEPSEA CHALLENGER dives | 2 |
| Strait of Gibraltar | two seas meeting | model salinity, the side-on profile | 3 (the profile) |
| The marine heatwave of the day | the ocean now | Pulse's detected event; absent until the daily data is real, never a sample (D19) | 1 |
| Argo float 3902586, off the Azores | an instrument at work | its real profiles of December 2026 | 2 (track and profile) |
| WHOI, Cape Cod | an organization ashore | its fleet in the catalogue | 1 |

The heatwave is an event, and RFC-004 proposes that an event is never a
curated place, while this table keys a highlight by an Atlas entry and the
mock-up's places catalogue holds the heatwave. Which holds is open (O50).

The set is curated, not computed, and changes with the seasons and the
news of the ocean (a new heatwave, a new expedition). A hero that cannot
show its tier honestly says so on its card.

### 8. Provenance

Every tile, model, 360 view and track has a record in RFC-007's
manifests; a model's survey and its licence are on the Credits page;
our own renders are on the Colophon. A model or picture licensed for
non-commercial use is shown, marked on its credit line and recorded for
removal (RFC-007).

## Alternatives considered

- **Pins as a separate map overlay library.** Set aside: Cesium draws
  points, polygons, lines and models on its own terrain; a second map
  stack would duplicate the camera.
- **Tiers by camera distance.** Set aside, as Orrery found: a large
  reef and a small wreck need different distances; size on screen
  treats both right.
- **A flat 2D patch at the deepest zoom, as in Orrery.** Not needed: the
  terrain is at true scale already.
- **A side panel of the Globe's own,** 380 px wide, with a paragraph and a
  few figures, as the mock-up first had for Lucky Strike. Replaced by the
  Atlas panel (D17): one panel to build and to keep.
- **Clustering pins.** Deferred: tiers and the per-region index carry
  density first; clustering is revisited if a layer exceeds a few
  hundred pins in view.

## Trade-offs

- Each tier-2 and tier-3 place is curated work: imagery, a model, a
  source card.
- Models of wrecks and reefs exist for few places, and their licences
  vary; most places stop at tier 2.
- Animal tracks are sparse and their licences restrict use; many will be
  drawn as corridors, not paths.

## Open questions

1. Whether the owner's own places are highlights or a layer of their own.
2. Where wreck and reef models come from, and under which licences. They
   come after V1 (D29).
3. Which tagging datasets may be shown for hammerheads and blue whales.
4. Whether the time scrubber plays tracks on the Globe or only in the
   panel.
5. Which other places on land belong on the map (home ports, field
   stations, ground stations), and whether a line joins an organization
   to its fleet's positions.
6. What address an open panel has when its place is not a highlight, and
   whether a link from an entry can open the Globe at it.
7. Whether the pins of curated places come from a route, as the data
   layers do, or from the site's files.
8. Whether the marine heatwave is a place or only an event (O50).
9. Whether tiers 1 and 2 without a model are in V1 (§2; no register
   number).

## Closing evidence

At the gate of part 3, the Globe: the card and the Atlas panel over the
Globe are drawn in the mock-up, desktop and phone, and built as drawn; the
phone holds the performance gate with the curated places shown; a highlight's
shared address opens the Globe with its card; no card offers "Show all" for a
layer that is not live; on a phone each layer switch shows its source; the
build fails on a place with no provenance for its tiles or a Science link
that does not exist.

After V1, for §2: three places across two layers reach tier 2, one reaches
tier 3, and the phone holds the gate with ten places above tier 0.

## How this closes

- ADR: the place-of-interest record, its tiers and the source card.
- ADR: models and tracks on the Globe, their formats and budgets.

## Links

- ADR-001 (CesiumJS), ADR-006, ADR-016 (tiles); PRD-001; RFC-004, RFC-007,
  RFC-008 (after V1)
- The mock-up: `web/mockup/explore.html`, `heroes.js`, `index.html`
- Orrery: PRD-014 (surface hotspots), RFC-017, ADR-061 (sites as
  rectangles), ADR-062 (the flat patch), ADR-073 (texture LOD),
  ADR-074 (panoramas)

## Changelog

- v0.10 · 2026-12-26 · As built: plain points in place of highlights, with no layer panel switch for them; the card
  has no "Show all"; the card's button opens the Atlas panel over the Globe, with its address `hero={id}&panel=on`
  and Back closing it (question 6 is answered for a place with an entry); the time bar neither plays tracks nor
  offers ranges; without WebGL 2 a list of places by side of the globe and a flat map of the day. Not closed: the
  Globe's card and panel differ from the mock-up, no phone has been measured against the performance gate, and no
  build check of tile provenance exists.
- v0.9 · 2026-12-25 · ADR-016 supersedes ADR-010; Argo floats a layer off by default (D105).
- v0.8 · 2026-12-25 · The Globe draws a day's map itself from one data file (D95, replacing D14 for data that may be
  passed on).
- v0.7 · 2026-12-25 · Consolidation (D60): "science article" replaces "chapter".
- v0.6 · 2026-12-25 · V1 is curated wrecks, reefs and vents; bulk layers and
  walk-around models after V1, and the tiers and models section with them
  (D29, D30, closes O23); one card button, "Show all" only where the layer is
  live (D57); six view buttons and the source under each switch on a phone
  (D32).
- v0.5 · 2026-12-24 · A press opens a small card whose button opens the Atlas panel over the Globe; the side panel and the two-fact card are replaced (D17). No tour (D18); the heatwave highlight absent until real (D19) and its standing as a place marked open (O50); closing slice named: part 3, the Globe (D20).
- v0.4 · 2026-12-24 · Brought to the owner's decisions and the revised references: Home at `/` and the Globe at `/globe`; every entry its own page, the full place page folded away; data layers from routes, daily maps as picture tiles, protected areas drawn into tiles, record layers capped; the record's fields cited from TA; the card as drawn and the side panel as a proposal still to be drawn.
- v0.3 · 2026-12-24 · §7, the first places: heroes on a mixed Highlights layer as the entry point, at the owner's suggestion.
- v0.2 · 2026-12-24 · Places on land (§3): organizations' headquarters in an Organizations layer, at the owner's request.
- v0.1 · 2026-12-24 · Drafted from the owner's request for clickable
  places on the Globe, after a study of Orrery's Moon and Mars hotspots.
