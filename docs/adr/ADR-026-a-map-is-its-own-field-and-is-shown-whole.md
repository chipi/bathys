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

A place and a mission may carry `maps`, a list of one or two picture ids. The panel shows each in Overview, whole,
at its own shape, with a link to the stored file. The words that go with a map live in its picture record: `alt`, the
text alternative, and `caption`, which names the data the map was drawn from. The content check asks that each id has
a record, that the record says it is a map (`map`) of our own work (`own`) and has both, and that a place with `no_position`
names only a map whose record says it shows a region and marks no point (`region_only`).

## Rationale

The picture of an entry and the map of it answer different questions, so one does not replace the other. An id in a
list is how an entry already names a picture, and one record holds the words for every entry that shows the map. A
position that is withheld stays withheld: the default refuses, and a person states the exception in the record.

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
- The check reads what a record says of itself. Whether a map with `region_only` marks no point is a person's look.

## Implementation notes

`schema/place.schema.json`, `schema/mission.schema.json` and `schema/pictures.schema.json`;
`scripts/content_check.py`; `web/src/routes/atlas/views.server.ts`, `web/src/lib/components/atlas/EntryMaps.svelte`
and `web/src/lib/server/manifests.ts`. How it looks: [UXS-002](../uxs/UXS-002-atlas-catalogue.md).
