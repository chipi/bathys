# ADR-007 — A picture is chosen from scored candidates: a hero aims at 4 of 5, and a real photograph at 3 stays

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
one pass if Bathys ever takes money ("Shown, marked, each recorded", D16). A
video under a non-commercial licence, and a picture whose licence forbids
derivatives, are shown like any other: a crop for layout is treated as
display ("Both shown like any other", D48). The owner is asked for photographs before any search. Several
candidates are collected, six or more where they exist, from more than one
source. Each is scored from 1 to 5, every level described with examples, by
a vision model the owner runs locally, not by a paid service. The hero is
the highest score at 4 or 5 among pictures that show the thing itself.
When none reaches 4, a photograph at 3 of 5 that shows the real thing stays
as the main picture: "Yes: a real photo at 3 stays" (D28). Our drawing
replaces a photograph only at 2 or below, or when there is none. A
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

- Whether two items are a minimum for a gallery. The recipe aims at two and
  lets an entry with one good picture have one.

## Implementation notes

`scripts/score_images.py` scores candidates; the endpoint of the model is
set in the environment. The mock-up records each choice in
`web/mockup/img/assets/credits.json`; the build's form is RFC-007's.

## Changelog

- 2026-12-25 · Corrected in place (D21): non-commercial videos and pictures
  whose licence forbids derivatives are shown like any other (D48); the title
  brought to D28.
- 2026-12-25 · Corrected in place (D21): a photograph at 3 of the real thing
  stays; our drawing replaces it only at 2 or below or when there is none
  (D28).
- 2026-12-24 · Corrected in place (D21): non-commercial pictures are shown,
  marked and recorded (D16); the rule for a photograph at 3 is marked as a
  reading to confirm; O70 named.
