# ADR-011 — V1 is everything the mock-up shows, built in one pass, and shows only sourced entries

> **Status** · Accepted; the number of stories superseded by [ADR-017](ADR-017-twelve-stories-cousteau-as-feature-articles.md); "a missing source fails the build" superseded by [ADR-019](ADR-019-content-is-files-in-two-families.md); amended for craft model views by [ADR-024](ADR-024-craft-models-are-a-view-on-the-atlas-asset.md); its scope extended by [ADR-027](ADR-027-v1-holds-map-plates-interactive-figures-and-craft-models.md)  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §constraints/every-number-has-evidence · TA §map  
> **Related RFC** · RFC-004 (the content model), RFC-017 (the spike)

## Context

Decision D2 of 2026-12-23 planned V1 in slices: the data path first, then the
explorer. On 2026-12-24 the owner was asked for the first slices and for what
V1 leaves out, and answered: "we do all we know in one go", and nothing. Most
catalogue entries then carried a "to verify" mark; the owner answered:
"refused and we just have to verify all".

## Decision

V1 is everything the mock-up shows, built in one pass, and grows after V1.
This amends D2 of 2026-12-23: there are no thin slices. The later answers of
2026-12-24 say what that holds.

- **One V1, one release, three parts** ("Static part first, then data", D20):
  first the site built from files (Home, the Atlas with its five catalogues,
  feature articles, Science with the Lens and two instruments, Sources,
  search); then
  the platform side (jobs, tables, routes, Pulse and events); then the Globe
  on the real engine with its layers.
- **Sources** (D11): "One of any kind. Primary preferred. Don't drop anything
  we added to mockup." An entry is shown only when every fact in it has a
  source; an item still unsourced is given one, so a missing source fails the
  build.
- **Layers and figures with no source yet** ("Find sources; ship each when it
  has one", D19): a thing with no source, or with unread terms, is absent from
  V1 until its source is real and its terms are read. It is never shown with
  sample data and stays in the plan.
- **Species** are curated cards only: a card for each species that an
  article, place or story names, written and reviewed by the recipe, with no
  on-demand long tail and no bulk cards.
- **No Lab item in V1.** Light and pressure at depth sit inside the Science
  chapters on light and pressure; the Lab returns with the decompression
  simulator, which with dive planning comes after V1 (D4, D44).
- **The Science Lens** is in V1 ("Mockup plus the Science Lens", D5), with at
  least one note on every page (D43); each of the six words on Science has an
  opener (D45); the six pillars come after.
- **The Globe** shows curated wrecks, reefs and vents, with bulk layers and 3D
  models after V1 (D29), and currents and chlorophyll at the surface only, the
  water column after V1 (D30).
- **Pulse** carries the six-source strip (D34) and a heatwave baseline the
  reader can switch (D37).
- **Stories:** all eighteen are the goal; six stories and six feature articles
  first (D38, D39).
- **Guided tours** are not in V1 ("No guided tours in V1", D18); stories are
  the written stories.
- **English only** at first ("English first", D1,
  [ADR-012](ADR-012-fourteen-languages.md)).
- **No error report:** the "Spot an error?" link is removed ("Not in V1",
  D9).

## Rationale

What the work needs is known from the mock-up, so it is built together, the
part that needs no platform first. An unsourced fact has no place in an atlas
that claims evidence. A curated card
is checked; a bulk card is not.

## Alternatives considered

- Slices with releases of their own, as D2 of 2026-12-23 had them: the owner
  wants one V1 and one release.
- Dropping what has no source: the owner drops nothing that was added; it is
  given a source (D11) or waits for one (D19).
- Showing unverified entries with their mark: the owner refused it.
- A species long tail fetched on demand, or about 2,000 pre-built cards: out
  of V1.

## Consequences

Positive:

- The mock-up is one reference for the whole scope.
- The first part can be proven with no platform running.

Negative:

- Nothing is released until all three parts work, and no effort is
  estimated.
- Verification of every entry gates the content.
- V1 can open with layers and figures absent that the mock-up draws (D19).

## Not decided here

- What the gate of each part is, and which RFC closes at which part; the
  definition set proposes the assignment.
- Whether stories and feature articles keep two forms after the first six of
  each (open: O42).
- Which other things the concept package names and the mock-up does not
  draw are in V1.

## Implementation notes

The mock-up is `web/mockup/`. The long tail is RFC-004's to describe as out
of V1 (BA-04 OQ-46). The parts are listed in the
definition set §4.

## Changelog

- 2026-12-25 · Corrected in place (D21): the Lab out of V1 and its instruments
  in Science (D44); Lens notes and openers (D43, D45); the Globe's curated
  places and surface layers (D29, D30); Pulse's strip and baselines (D34,
  D37); the stories (D38, D39).
- 2026-12-24 · Corrected in place (D21): the three parts (D20), one source and
  nothing dropped (D11), unsourced data absent (D19), the Lab (D4), the Lens
  (D5), no guided tours (D18), English first (D1), no error report (D9).
