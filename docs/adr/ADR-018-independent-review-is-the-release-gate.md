# ADR-018 — The independent scientific review is the release gate for machine-drafted text

> **Status** · Accepted  
> **Date** · 2026-12-25  
> **Decider** · the owner  
> **TA anchor** · TA §constraints/no-machine-made-text  
> **Related RFC** · RFC-008 (guided tours)  
> **Supersedes** · [ADR-002](ADR-002-machine-translation-and-drafted-text.md), in one part: the owner's review

## Context

[ADR-002](ADR-002-machine-translation-and-drafted-text.md) allows machine translation and text drafted with a language
model, and states that drafted prose is "reviewed by the owner before they ship". No shape in `content/` records a
review by the owner: a written piece records the independent scientific review. Asked whether a release needs the
owner's mark on each piece, the owner answered: "The independent review is enough" (D102, a row of the
[owner's decisions](../wip/2026-12-24-owner-decisions.md)).

## Decision

The independent scientific review, by a reviewer who did not write the piece, is the release gate for machine-drafted
text. The owner's own review of each piece is not required.

This replaces one statement of ADR-002. Everything else in it stands: translation and drafting are allowed; no claim,
entity, event or number about the ocean is extracted from text by a model; and **disclosure is unchanged**: every
translated or drafted text records how it was made and with what, in its provenance record, and the Colophon says so.

## Rationale

The review is what checks each statement against its sources, and it is recorded with the piece.

## Alternatives considered

- The owner's mark on every piece, as ADR-002 has it: set aside by the owner (D102).

## Consequences

Positive:

- A release does not wait on the owner reading each piece.

Negative:

- No step requires the owner to have read a drafted piece before it is public.
- Text on a page or the Colophon that says the owner reviewed it is wrong and has to be reworded.

## Not decided here

- Who or what may act as the independent reviewer (as ADR-009 leaves it).
- The review of the drafted prose of catalogue entries (their lede and overview): an entry's shape has no field for a
  review, and no check asks for one.
- The review of translations: a page in a language nobody has reviewed says so (D53).

## Implementation notes

`reviewed` in a written piece and in `content/glossary.json` is `false` or `{on, file}`, the file a review in
`docs/research/`. `scripts/content_check.py`, with its source check on, refuses a piece with no recorded review; a
planned science article and a science section with no 101 are exempt. The mock-up's tour script and one data file
still name the owner's review.
