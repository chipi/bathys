# RFC-010 — Places of interest on the Globe: pins, tiers, cards and the way down

> **Status** · Draft v0.3
> **TA anchor** · TA §components/globe-engine · TA §components/atlas-id · TA §components/rendered-assets · TA §constraints/performance-gate
> **Related** · BA-02 §9, 3D scenes (models at places of interest, owner, 2026-12-24), ADR-001 (CesiumJS), RFC-007 (provenance, variants), RFC-008 (tours), RFC-004 (content model), the mockup's Globe, Atlas and Map uses pages, prototype 01
> **Closes into** · ADR-NNN (pending): the place-of-interest record and its tiers; ADR-NNN (pending): 3D models and tracks on the Globe
> **Closing slice** · The first slice that puts Atlas places on the Globe (provisional)
> **Why this is an RFC** · The owner wants the Globe's layers to carry clickable places that open a card and let the visitor zoom down to more detail (a wreck model, a reef, a migration path); which records, which tiers, which imagery at each, and what a phone can carry are open.

## The question

The Globe shows layers (events, life, seafloor and places, vessels and
instruments) but its places are labels, not doors. The owner wants each
layer to carry places worth stopping at: a wreck, a reef, a vent field,
a seamount where hammerheads school, the corridor blue whales follow, a
heatwave's footprint. Clicking one shows a card; the card opens the
entry's side panel with its own shareable address (the catalogue
template); zooming in brings more detail, down to a model of the wreck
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

## Use cases

- A diver taps the pin on the Strait of Gubal, sees the Thistlegorm's
  card, zooms in, and the wreck appears as a model on the EMODnet
  seafloor at 30 m.
- A student turns on Life, sees the Cocos–Galápagos corridor drawn as
  tracks of tagged hammerheads, taps a stop, and reads the Science
  chapter on seamounts.
- A visitor shares the address of the Lucky Strike panel; the link opens
  the Globe there with the panel open.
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
4. A card on tap, the side panel on "more", a shareable address for both.
5. A phone budget the Globe never exceeds.

## Constraints

- **CesiumJS** (ADR-001), with the prototype's terrain and imagery tiles.
- **Performance gate** (TA §constraints/performance-gate): the Globe holds
  its frame rate on the reference phone.
- **Atlas ids** (TA §components/atlas-id): a place's address is its Atlas
  address; the Globe adds the camera.
- **Provenance** (RFC-007): every tile, model and track has a record.

## Proposed approach

### 1. The record

A place of interest is an Atlas entry (place, research asset, mission,
species, event) plus a map sidecar, joined by id, so the Atlas record is
untouched and an entry without a sidecar is not on the map.

| Field | Meaning |
|---|---|
| `id`, `kind`, `layer` | the Atlas id, the Atlas kind, the Globe layer that shows it |
| `geometry` | a point, a footprint polygon (a reef, a protected area, a heatwave), or a track |
| `depth_m` | depth of the place, so a pin sits on the seabed, not the surface; empty for a place on land |
| `on_land` | true for a place on land (an organization's headquarters, a port, a station ashore); its pin sits on the ground |
| `tier_max` | the deepest tier this place offers (0 to 3) |
| `tiers` | per tier: what is drawn, its source, resolution and uncertainty |
| `stops` | for a track: points with stable ids, labels and dates |
| `science` | the Science chapters it links to |
| `card` | the short facts shown on tap |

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
Organizations layer: a pin on land at the address it publishes, tinted
with the organization's colour (the catalogue's operator colours). These
are the first places of interest that are not in the ocean; home ports,
field stations and ground stations may follow. A land place reaches tier
1 at most (its pin and label); its card shows the organization's fleet
and links to the places its missions went, so the map can be read from
an institution outward. The address is the organization's own published
one, recorded with its source (RFC-007).

### 4. Tracks

A track is a line with stops: a tagged animal's path, a ship's cruise, a
float's drift. Each stop has an id that is part of the address
(`…?stop=2026-12-21`). Tracks are drawn as lines on the sea surface or
at their depth, tinted by layer; a track may be played back in time
with the time scrubber. Animal tracks come from tagging datasets whose
licence allows showing (RFC-007, display scope); where only a published
map exists, the track is drawn as a corridor, said to be approximate.

### 5. Card, panel, Science

- **Card** on tap: name, kind and layer chips, two or three facts, one
  photo, "More" and "Zoom in".
- **Side panel** on "More": the catalogue template's panel (Overview,
  Gallery, Story, Learn), at the entry's Atlas address with the Globe's
  camera in the query, so the shared link opens the Globe there with the
  panel open.
- **Learn** lists the Science chapters the place links to; every Science
  chapter lists the places that show it. Links both ways are checked by
  the build.
- **Source card** at tier 2 and 3: the imagery's source, resolution and
  product, and the position's uncertainty in metres.

### 6. Phone budgets

- A quality chip (auto, low, high) in the address; low by default when
  the phone asks to save data or to reduce motion. Low keeps tier 0 and
  1 and the cards, and loads tier 2 and 3 only on a press.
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
there. The Curator Tour (RFC-008) visits the heroes in order. The first
set, with what is in hand on 2026-12-24:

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
our own renders are on the Colophon.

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

1. Proposed in §7: heroes on a mixed opening map. Open: the owner's
   choice of the first set, and whether the owner's own places are heroes
   or a layer of their own.
2. Where wreck and reef models come from, and under which licences.
3. Which tagging datasets may be shown for hammerheads and blue whales.
4. Whether a tour stage can set a tier (`dive` already enters tier 3).
5. Whether the time scrubber plays tracks on the Globe or only in the
   panel.
6. Which other places on land belong on the map (home ports, field
   stations, ground stations), and whether a line joins an organization
   to its fleet's positions.

## Closing evidence

At the gate of the first slice with Atlas places on the Globe: three
places across two layers reach tier 2, one reaches tier 3; the phone
holds the performance gate with ten places above tier 0; a shared
address opens the Globe at the place with its panel; the build fails on
a place with no provenance for its tiles or a Science link that does
not exist.

## How this closes

- ADR: the place-of-interest record, its tiers and the source card.
- ADR: models and tracks on the Globe, their formats and budgets.

## Links

- ADR-001 (CesiumJS); RFC-004, RFC-007, RFC-008
- Orrery: PRD-014 (surface hotspots), RFC-017, ADR-061 (sites as
  rectangles), ADR-062 (the flat patch), ADR-073 (texture LOD),
  ADR-074 (panoramas)

## Changelog

- v0.3 · 2026-12-24 · §7, the first places: heroes on a mixed Highlights layer as the entry point, at the owner's suggestion.
- v0.2 · 2026-12-24 · Places on land (§3): organizations' headquarters in an Organizations layer, at the owner's request.
- v0.1 · 2026-12-24 · Drafted from the owner's request for clickable
  places on the Globe, after a study of Orrery's Moon and Mars hotspots.
