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
plates ("D as you recommended", ink and wash), and set aside gouache and
engraving. For story drawings the styles are blueprint (machines and dives)
and logbook (historical voyages): "I love the whole concept of a blueprint
and logbook, like a bit of old school."
 A page's caption says "Bathys illustration" and what it was
checked against. That the pictures are generated is said on the Colophon, by
section, without naming a product. The record of a drawing that the site
serves does not name the image model or tool; the runbook does ("Strip from
the served file, keep in the runbook", D12). The owner's own photographs come
first.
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
- The rights in the generated output: the terms have not been read.
- Whether the served record keeps the brief and the checker's line, and
  whether the Colophon prints a brief per drawing (open: O71).

## Implementation notes

The [house graphics recipe](../recipes/house-graphics.md) holds the style and
ground sentences. UXS-001 states the caption rule. Each picture has a record
with its brief, date and check; the served and unserved records are in TA
§contracts/curated-files.

## Changelog

- 2026-12-24 · Corrected in place (D21): the served record names no model or
  tool (D12); blueprint and logbook recorded in the owner's words; O71
  named.
