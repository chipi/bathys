# ADR-008 — Bathys draws in fixed house styles, and says "generated" once, on the Colophon

> **Status** · Accepted  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §contracts/curated-json  
> **Related RFC** · RFC-007 (provenance manifests and the credits pages)

## Context

Bathys draws its own illustrations with an image model from a written brief.
The owner compared styles on 2026-12-24 and then gave an instruction: never
name the image tool, and do not say on a page that a picture is generated;
the page for our own work says it.

## Decision

House graphics use a small set of fixed styles. The owner chose the flat
silhouette for small figures that show size and ink and wash for large
plates, and set aside gouache and engraving. For story drawings the owner
liked blueprint (machines and dives) and logbook (historical voyages) in a
first test. A page's caption says "Bathys illustration" and what it was
checked against. That the pictures are generated is said on the Colophon, by
section, without naming a product. The owner's own photographs come first.
An illustration is checked against a reference before it is used.

## Rationale

A fixed set of styles makes a page made next year match a page made today. An
illustration of an animal is a claim about that animal, so it is checked.

## Alternatives considered

- Gouache: its colour changes with each animal, so plates do not read as a
  set.
- Engraving: set aside by the owner; no reason is recorded.
- Saying "generated" in each caption and naming the tool: the owner's
  instruction rules it out.

## Consequences

Positive:

- One look across plates, figures and drawings.
- The disclosure has one place to keep true.

Negative:

- A reader of a page learns that a picture is generated only on the Colophon.
- Each picture costs a generation run and a check; misses are redrawn.

## Not decided here

- The ink and wash diagram style: the owner asked for the first one, and no
  choice is recorded.
- Whether blueprint and logbook are final.
- The rights in the generated output: the terms have not been read.
- What the published record of a picture may hold about the model.

## Implementation notes

The [house graphics recipe](../recipes/house-graphics.md) holds the style and
ground sentences. UXS-001 states the caption rule. Each picture has a record
with its brief, date and check.
