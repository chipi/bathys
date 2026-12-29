# ADR-026 — A map is its own field of an entry and is shown whole

> **Status** · Accepted  
> **Date** · 2026-12-29  
> **TA anchor** · TA §contracts/curated-files  
> **Related RFC** · none

## Context

A [map plate](../recipes/map-plates.md) is a finished picture with its title, labels and scale inside it. An Atlas
entry has two places for a picture: `pic`, which every card and panel cuts to 16:10, and the gallery, whose pictures
the panel shows in the same frame. A plate set in either loses its title or its edges.

## Decision

A place and a mission may carry `maps`, a list of one or two different picture ids. The panel shows each in Overview,
whole, at its own shape, with a link to the stored file. A map's words live in its picture record: `alt`, the text
alternative, and `caption`, which names the data it was drawn from. The record says it is a map (`map`) and lists in
`marks` the places it marks or outlines as a spot. The content check holds these rules, in every build:

1. An id in `maps` has a record with `map`, `own`, `alt` and `caption`.
2. A record with `map` or `marks` lists `marks`; the list is empty only where the record has `region_only`; each id
   in it is a place, and none of them has `no_position`, whoever names the map.
3. A place with `no_position` names only a map with `region_only`.
4. A mission related to a place with `no_position`, by a relation on either side, names only maps with `region_only`.
5. No `pic`, gallery or `hero` names a map, and no map is recorded under an asset's id, which would make it that
   asset's picture.

## Rationale

The picture of an entry and the map of it answer different questions, so one does not replace the other. An id in a
list is how an entry already names a picture, and one record holds the words for every entry that shows the map. A
position that is withheld is a fact about the place, not about who names the picture, so the record says what it
marks and the check reads that wherever the map is shown.

## Alternatives considered

- A map as the entry's `pic`: every card and panel crops it.
- A map in the gallery: the same crop, and a place has no gallery.
- `{picture, alt}` on the entry, as a science figure has: two entries showing one map would hold its words twice.
- One `map` on a place and a list on a mission: two shapes for one thing.
- A map drawn live by the page: the [maps recipe](../recipes/maps.md) does that for figures; a relief plate is made
  once.
- A viewer with pan and zoom: a new dependency for what the browser does with the file.

## Consequences

Positive:

- A locator card, a place plate and a section are recorded, checked and credited as every picture of ours is.
- Credits lists them as Bathys maps, apart from the generated illustrations that the Colophon counts.

Negative:

- The words inside a map are pixels, in English. The text alternative and the caption are what can be translated.
- The check reads what a record says of itself. Whether `marks` is complete, and whether a map with `region_only`
  marks no point, is a person's look at the picture.
- A map's frame and labels say where its subject lies, roughly. No rule reads them.
- A feature article's figure may name a map, and only rule 2 reads it there.

## Implementation notes

`schema/place.schema.json`, `schema/mission.schema.json` and `schema/pictures.schema.json`;
`scripts/content_check.py`; `web/src/routes/atlas/views.server.ts`, `web/src/lib/components/atlas/EntryMaps.svelte`
and `web/src/lib/server/manifests.ts`. How it looks: [UXS-002](../uxs/UXS-002-atlas-catalogue.md), and on a science
article [UXS-007](../uxs/UXS-007-science.md).
