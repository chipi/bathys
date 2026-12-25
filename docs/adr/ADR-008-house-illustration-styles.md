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

Science articles have two styles of their own (D65). The opening picture is
a luminous cross-section on a deep navy ground. An explainer that carries
labels is an encyclopedia cutaway on flat cream paper, with no text in the
picture: the page sets numbered marks and a key. The kit of a science article
(D66) is one opening picture, up to two explainers, one live chart or figure
from Bathys's data where the subject is measured, one instrument where one
fits, a photograph when the owner has one, and small comparisons drawn by
code. At most three pictures of a science article are generated.

 A page's caption says "Bathys illustration" and what it was
checked against. That the pictures are generated from written briefs and
checked against references is said on the Colophon, once per section, without
naming a product; no brief is printed, and the briefs and check notes stay in
the repository beside the recipe ("One statement per section, no briefs",
D49). The record of a drawing that the site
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
- For science articles, cut paper and ink and wash, shown with the two chosen
  styles as samples of one scene (D65): not chosen.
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

## Implementation notes

The [house graphics recipe](../recipes/house-graphics.md) holds the style and
ground sentences. UXS-001 states the caption rule. Each picture has a record
with its brief, date and check; the served and unserved records are in TA
§contracts/curated-files.

## Changelog

- 2026-12-25 · Corrected in place (D21): the two styles of science articles and
  their kit of pictures (D65, D66).
- 2026-12-25 · Corrected in place (D21): one statement per section on the
  Colophon and no briefs on the site (D49).
- 2026-12-24 · Corrected in place (D21): the served record names no model or
  tool (D12); blueprint and logbook recorded in the owner's words; O71
  named.
