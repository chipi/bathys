# ADR-007 — A picture is chosen from scored candidates, and a hero scores 4 or 5 of 5

> **Status** · Accepted  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §contracts/curated-json  
> **Related RFC** · RFC-007 (provenance manifests)

## Context

The first catalogue entries took the first openly licensed picture found.
The owner's review found the hero pictures weak. The
[picking pictures recipe](../recipes/picking-pictures.md) is the flow that
replaces it, worked out on the fifty heroes the catalogue then had.

## Decision

Rights come first: a picture that fails the licence check is never a
candidate. A picture licensed for non-commercial use can be one: it is shown
with the licence on its credit line and listed, so that all can be removed in
one pass if Bathys ever takes money ("Shown, marked, each recorded", D16). The owner is asked for photographs before any search. Several
candidates are collected, six or more where they exist, from more than one
source. Each is scored from 1 to 5, every level described with examples, by
a vision model the owner runs locally, not by a paid service. The hero is
the highest score at 4 or 5 among pictures that show the thing itself. A
gallery holds at most five items, the hero included, at most one of them a
video. The score is evidence: a person looks at the top three, may overrule
the model, and records why.

## Rationale

A card's main picture is the first thing a reader sees. Stating facts about
the frame first and then giving a mark on an anchored scale spreads the
scores usefully; limits set by those facts catch the weak classes.

## Alternatives considered

- The first openly licensed picture found: gave weak heroes.
- A bare mark from 1 to 10: the model gave 9 or 10 to 28 of 50 pictures.
- A score summed from the stated facts: came out about a point high.
- A paid scoring service: the owner's own model does the work.

## Consequences

Positive:

- Every picture in use carries a score, a reason and its rejected rivals.

Negative:

- Each entry takes a search, a scoring run and a person's look.
- Without the local model, marks are made by eye.
- The model judges the picture, not the identity or a borrowed photograph.

## Not decided here

- What the hero is when nothing reaches 4. The recipe keeps a photograph at
  3 of the real thing as the hero, and at 2 or below our drawing replaces it.
  This is a reading of the recipe, to be confirmed by the owner, not a
  decision; the recipe's own verification list allows only a 4, a 5 or a
  drawing.
- Whether a picture whose licence also forbids cropping is shown (open: O70).
- Whether two items are a minimum for a gallery. The recipe aims at two and
  lets an entry with one good picture have one.

## Implementation notes

`scripts/score_images.py` scores candidates; the endpoint of the model is
set in the environment. The mock-up records each choice in
`web/mockup/img/assets/credits.json`; the build's form is RFC-007's.

## Changelog

- 2026-12-24 · Corrected in place (D21): non-commercial pictures are shown,
  marked and recorded (D16); the rule for a photograph at 3 is marked as a
  reading to confirm; O70 named.
