# RFC-010 — Places of interest on the Globe: pins, tiers, cards and the way down

> **Status** · Draft v0.4
> **TA anchor** · TA §components/globe-engine · TA §components/tile-set · TA §components/rendered-assets · TA §contracts/route-table · TA §contracts/curated-files · TA §contracts/atlas-id · TA §constraints/performance-gate · TA §constraints/webgl2-with-fallback
> **Related** · PRD-001, BA-02 §9 and BA-04 §19 (models at places of interest, owner, 2026-12-24), ADR-001 (CesiumJS), ADR-006, ADR-010, ADR-011, IA §url-structure, RFC-004 (content model), RFC-007 (provenance, variants), RFC-008 (tours), the mock-up's Home, Globe and Atlas pages, prototype 01
> **Closes into** · ADR-NNN (pending): the place-of-interest record and its tiers; ADR-NNN (pending): 3D models and tracks on the Globe
> **Closing slice** · The part of the build that makes it (not yet named)
> **Why this is an RFC** · The owner wants the Globe's layers to carry clickable places that open a card and let the visitor zoom down to more detail (a wreck model, a reef, a migration path); which records, which tiers, which imagery at each, and what a phone can carry are open.

## The question

The Globe, at `/globe` (Home, at `/`, has its own smaller globe), shows
layers (highlights, now, life, seafloor and places, vessels and
instruments). The owner wants each layer to carry places worth stopping
at: a wreck, a reef, a vent field,
a seamount where hammerheads school, the corridor blue whales follow, a
heatwave's footprint. Clicking one shows a card or a side panel that
ends in the way to the entry's own page in the Atlas; zooming in brings more detail, down to a model of the wreck
or the reef; and every panel links to the Science chapter that explains
what is seen.

Orrery does this for the Moon and Mars: per-site pins tinted by nation,
four tiers chosen by how large the site is on screen (a glyph, a 3D
model of the lander, regional and detail imagery laid on the sphere, a
panorama to stand inside), a flat true-scale patch at the deepest zoom,
rover traverses with stops that have their own addresses, a source card
that names the imagery and its resolution at each tier, and a low mode
for phones. Bathys has a different engine (CesiumJS, ADR-001), real
terrain and tiles of its own, and ocean subjects that move (animals,
ships, floats). The question is the record, the tiers and the budgets.

What the mock-up draws today:

- a Highlights layer with ten stops, each opening a **card** (kind, name,
  two facts, what is in hand, one link, "Go deeper");
- one **side panel**, for Lucky Strike (a paragraph, position, depth, year
  found, today's sea surface anomaly, "Open the Atlas page"), reachable
  only with Highlights switched off;
- a layer panel in which only the Highlights switch draws, and on Home a smaller
  globe with three pins that link to other pages.

It does not draw a panel for any other place, what a highlight's card
leads to inside the Globe, tiers, tracks with stops or models.

## Use cases

- A diver taps the pin on the Strait of Gubal, sees the Thistlegorm's
  card, zooms in, and the wreck appears as a model on the EMODnet
  seafloor at 30 m.
- A student turns on Life, sees the Cocos–Galápagos corridor drawn as
  tracks of tagged hammerheads, taps a stop, and reads the Science
  chapter on seamounts.
- A visitor shares a highlight's Globe address
  (`/globe?hero={id}`, IA §url-structure); the link opens the Globe there
  with the card open. The address of the Lucky Strike entry,
  `/atlas/place/{id}`, opens the entry.
- A phone on a slow connection shows the pins and cards but not the
  models.
- A visitor turns on Organizations and sees where WHOI, JAMSTEC, Ifremer
  and NOAA are based; tapping WHOI's pin on Cape Cod opens its card, with
  its fleet and the places its missions went.

## Goals

1. One record for every place of interest, whatever the layer, linked to
   its Atlas entry and its Science chapters.
2. Detail that grows with zoom, chosen by size on screen, capped per
   place.
3. Every tier names its source, its resolution and its uncertainty.
4. A card or panel on tap, the entry's own page one step further, and an
   address for what is open.
5. A phone budget the Globe never exceeds.

## Constraints

- **CesiumJS** (ADR-001), with the prototype's terrain and imagery tiles.
- **Performance gate** (TA §constraints/performance-gate): the Globe holds
  its frame rate on the reference phone.
- **Atlas ids** (TA §contracts/atlas-id): a place on the Globe is keyed by
  the id its Atlas address carries. Every entry has its own page,
  `/atlas/{kind}/{id}`, shown on its catalogue as the panel, and its
  article at `/atlas/{kind}/{id}/story`; the separate full page for a
  place folds into the panel and the article (owner, 2026-12-24).
- **Data layers come from routes** (owner, 2026-12-24;
  TA §contracts/route-table). The daily maps are picture tiles the route
  answers with, and the value under the pointer is a second call.
  Protected-area outlines are drawn into tiles and the shapes never reach
  the browser; a route names the area under a click. Every record layer
  is capped by window and count (RFC-002), so a wide view draws less than
  is held.
- **The ground is static tiles** on Bathys's own origin (ADR-010).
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
whether it stands on land, the facts of its card and which entries are
highlights. Where these are written is for TA to say.

### 2. Tiers, by size on screen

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
1 at most (its pin and label); its card shows the organization's fleet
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

### 5. Card, panel, Science

- **Card**, for a highlight, as the mock-up draws it: the kind, the name,
  two facts, a line on what is in hand, one link, and "Go deeper", which
  turns on the whole layer and flies there. It has no photograph.
- **Side panel**, for a place pinned on the Globe (IA §shell-regions: at
  the right, 380 px; in the page flow below 900 px). Proposed: what the
  Lucky Strike panel holds (a short paragraph, position, depth, when
  found, what the sea surface above is doing today), each value opening
  to its evidence, then one photograph with its credit, and the link to
  `/atlas/{kind}/{id}`. Today's values come from the route for a place
  (TA §contracts/route-table); the rest comes from the entry's files. It
  is not the catalogue's panel (UXS-002) and has no tabs.
- **To draw first.** Only one such panel is in the mock-up. The panel for
  other places and kinds, its empty and unavailable states, how it sits
  with the card and its phone form are drawn in the mock-up before
  UXS-004, its visual contract, is final.
- **Science.** The panel and the entry lead to the Science chapters the
  place links to, through the Science Lens (in V1, not yet drawn), and a
  chapter lists the places that show it. The build checks links both
  ways.
- **Source card** at tier 2 and 3: the imagery's source, resolution and
  product, and the position's uncertainty in metres.

### 6. Phone budgets

- The quality tier is detected on each visit and never stored
  (TA §constraints/no-browser-storage); a chip (auto, low, high) may
  change it. Low is the default when the phone asks to save data or to
  reduce motion: it keeps tier 0 and 1 and the cards, and loads tier 2
  and 3 only on a press.
- Models are 3D Tiles or glTF within a size cap per model; a model over
  the cap is offered as "Load the model (~8 MB)".
- The places within view are loaded from a small index per region, not
  all at start.

### 7. The first places: heroes on a mixed opening map

The Globe opens on one layer, **Highlights**, that mixes a few heroes:
one place for each kind of wonder, spread across the oceans, each in its
kind's colour, so the first look shows the range of what Bathys holds.
Each hero is a door: its card offers "Go deeper", which turns on its
full layer (all hammerhead records, every reef, every wreck) and flies
there. The Curator Tour (RFC-008) visits six of them. A card's address is
`/globe?hero={id}`. The set the mock-up draws, with what is in hand on
2026-12-24:

| Hero | Kind | In hand | Tier it reaches now |
|---|---|---|---|
| SS Thistlegorm, Strait of Gubal | wreck | EMODnet seafloor, reef imagery, the wreck's position, the owner's wreck photos | 2 (a model needs a licensed survey) |
| The ribbon reefs, Great Barrier Reef | reef | Sentinel-2 over the reefs | 2 |
| Cocos Island | sharks at a seamount | 103 OBIS hammerhead records, the owner's photos | 2 |
| The hammerhead corridor, Cocos to Galápagos | migration | the two ends' records | 1, as an approximate corridor until a tagging dataset may be shown |
| Lucky Strike, Mid-Atlantic Ridge | vent field | EMODnet seafloor, the water column | 3 (the water column) |
| Challenger Deep | the deepest place | GEBCO trench, the Trieste and DEEPSEA CHALLENGER dives | 2 |
| Strait of Gibraltar | two seas meeting | model salinity, the side-on profile | 3 (the profile) |
| The marine heatwave of the day | the ocean now | Pulse's detected event (sample until OISST is live) | 1 |
| Argo float 3902586, off the Azores | an instrument at work | its real profiles of December 2026 | 2 (track and profile) |
| WHOI, Cape Cod | an organization ashore | its fleet in the catalogue | 1 |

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
2. Where wreck and reef models come from, and under which licences. The
   owner wants them from the start (BA-04 §19); PRD-001 leaves models to
   walk around out of V1. Which tier 2 and 3 parts V1 holds is open.
3. Which tagging datasets may be shown for hammerheads and blue whales.
4. Whether a tour stage can set a tier (`dive` already enters tier 3).
5. Whether the time scrubber plays tracks on the Globe or only in the
   panel.
6. Which other places on land belong on the map (home ports, field
   stations, ground stations), and whether a line joins an organization
   to its fleet's positions.
7. What address an open panel has when its place is not a highlight, and
   whether a link from an entry can open the Globe at it.
8. Whether the pins of curated places come from a route, as the data
   layers do, or from the site's files.

## Closing evidence

At the gate of the part of the build that makes it (not yet named): the
side panel is drawn in the mock-up; three places across two layers reach
tier 2, one reaches tier 3; the phone holds the performance gate with ten
places above tier 0; a highlight's shared address opens the Globe with
its card; the build fails on a place with no provenance for its tiles or
a Science link that does not exist.

## How this closes

- ADR: the place-of-interest record, its tiers and the source card.
- ADR: models and tracks on the Globe, their formats and budgets.

## Links

- ADR-001 (CesiumJS), ADR-010 (tiles); PRD-001; RFC-004, RFC-007, RFC-008
- The mock-up: `web/mockup/explore.html`, `heroes.js`, `index.html`
- Orrery: PRD-014 (surface hotspots), RFC-017, ADR-061 (sites as
  rectangles), ADR-062 (the flat patch), ADR-073 (texture LOD),
  ADR-074 (panoramas)

## Changelog

- v0.4 · 2026-12-24 · Brought to the owner's decisions and the revised references: Home at `/` and the Globe at `/globe`; every entry its own page, the full place page folded away; data layers from routes, daily maps as picture tiles, protected areas drawn into tiles, record layers capped; the record's fields cited from TA; the card as drawn and the side panel as a proposal still to be drawn.
- v0.3 · 2026-12-24 · §7, the first places: heroes on a mixed Highlights layer as the entry point, at the owner's suggestion.
- v0.2 · 2026-12-24 · Places on land (§3): organizations' headquarters in an Organizations layer, at the owner's request.
- v0.1 · 2026-12-24 · Drafted from the owner's request for clickable
  places on the Globe, after a study of Orrery's Moon and Mars hotspots.
