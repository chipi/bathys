# ADR-027 — V1 holds the map plates, four interactive figures and three craft models

> **Status** · Accepted  
> **Date** · 2026-12-29  
> **Decider** · the owner  
> **TA anchor** · TA §contracts/curated-files · TA §map  
> **Related RFC** · [RFC-022](../rfc/RFC-022-data-for-interactive-figures.md) (how two of the figures get their data)

## Context

[ADR-011](ADR-011-v1-scope.md) says V1 is everything the mock-up shows. The mock-up draws none of the map plates, the
figures a reader can move, or the craft models. Work on all three is under way, and a release has to know whether it
waits for them.

## Decision

V1 also holds:

1. **The map plates**, on the entries and articles they belong to, as a map of an entry
   ([ADR-026](ADR-026-a-map-is-its-own-field-and-is-shown-whole.md)) or as a figure of a science article.
2. **Four interactive figures**: how deep things go; the Trieste's dive in section; the sea year by year; El Niño week
   by week, in the editions of 2023 to 2026 and of 1997 to 1998. Each has a page of its own under Science, and the
   pieces that use one show a still, one line and a link.
3. **Three craft models**: the bathyscaphe Trieste, the JIM suit and DEEPSEA CHALLENGER, each with all its views.
   Further craft come after V1. The three are recorded in
   [ADR-024](ADR-024-craft-models-are-a-view-on-the-atlas-asset.md).

The release waits for every one of them to pass its independent review
([ADR-018](ADR-018-independent-review-is-the-release-gate.md)). This extends ADR-011's scope and changes nothing else in
it.

## Rationale

Each shows something that words and a still picture do not: a depth felt by travelling it, a dive read in section, a sea
watched as it warms, a craft seen from any side. Naming them makes the release wait for them openly, instead of by
drift.

## Alternatives considered

- V1 as ADR-011 alone, the figures and models after it: the owner wants them in V1.
- Only the two figures that need no data builder: the owner wants all four.
- Every craft model in V1: the cost of one craft is large, and three are chosen.
- A figure drawn inside its article: heavy code on article pages, and too little width on a phone.

## Consequences

Positive:

- One list says what the release waits for.
- A figure's page is reviewed, sourced and released by the rules that hold for a piece of writing.

Negative:

- The release date rests on work that is not started for some of it.
- Two figures need data that a server builds and serves (RFC-022).

## Implementation notes

The figure kind is `content/interactive/{id}.json` of the content repository, TA §contracts/curated-files. The pages are
`/science/figures/{id}` (IA §url-structure). How they look: [UXS-012](../uxs/UXS-012-the-figure-frame.md) and
[UXS-013](../uxs/UXS-013-the-depth-column.md). The argument for the reader:
[PRD-008](../prd/PRD-008-figures-a-reader-can-move.md).
