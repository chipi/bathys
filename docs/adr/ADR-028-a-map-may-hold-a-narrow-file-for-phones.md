# ADR-028 — A map may hold a narrow file for phones

> **Status** · Accepted
> **Date** · 2026-12-29
> **TA anchor** · TA §contracts/curated-files
> **Related RFC** · none

## Context

A [map plate](../recipes/map-plates.md) holds its words as pixels and is shown whole ([ADR-026](ADR-026-a-map-is-its-own-field-and-is-shown-whole.md)).
A locator card is drawn about 470 px wide. On a phone the panel shows it about 350 px wide, and its labels come out at
about 7 px, which cannot be read without enlarging the picture.

## Decision

A map's record may hold `narrow`: a second file of the same map, drawn for a narrow screen, with its `sha256`, `bytes`
and `master`, and perhaps an `alt`. Only a record with `map` holds it. Under 600 px the panel shows the narrow file;
the link to the full size is the wide one at every width.

A narrow map has larger words and may name fewer things than the wide one. It names nothing the wide one does not, and
it marks the same places. The record's `alt` is true of both files; `narrow.alt` is for a map where no one text is.

The narrow file is held as any stored picture is: the content check reads its checksum, size and master, its sizes are
made with the rest, its master is pushed with the rest, and the build copies it.

## Rationale

Words that are pixels grow only if the picture is drawn again for the width it is shown at. One record keeps one set
of facts about one map: the credit, the licence, the caption and what it marks are not written twice.

## Alternatives considered

- One drawing for every width with larger words: a wide screen then shows fewer names for the sake of a phone.
- Enlarging the map by a tap, with nothing else: the words stay unreadable where the map stands.
- A second record with its own id: the credit and the marks are written twice and can part.
- A map drawn live by the page: set aside in ADR-026 for relief plates.

## Consequences

Positive:

- A locator card's words are readable on a phone where it stands.
- A map with no narrow file is shown as before.

Negative:

- A second picture to draw, check and keep for each map that has one.
- A crowded map names less on a phone; the whole of it is one tap away.
- An `alt` of the narrow file's own takes the place of the record's only once the page's script runs.

## Implementation notes

`schema/pictures.schema.json`; `scripts/content_store.py` and `scripts/picture_ladder.py`; `web/scripts/pictures.mjs`;
`web/src/routes/atlas/views.server.ts` and `web/src/lib/components/atlas/EntryMaps.svelte`. How it looks:
[UXS-002](../uxs/UXS-002-atlas-catalogue.md).
