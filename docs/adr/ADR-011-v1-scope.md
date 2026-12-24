# ADR-011 — V1 is everything the mock-up shows, built in one pass, and shows only sourced entries

> **Status** · Accepted  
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
This amends D2: there are no thin slices. An entry is shown only when every
fact in it has a source, and every flagged entry of the mock-up is verified.
Species in V1 are curated cards only: a card for each species that an
article, place or story names, written and reviewed by the recipe, with no
on-demand long tail and no bulk cards. The Lab in V1 is what the mock-up
shows; the decompression simulator and dive planning come after V1 (owner,
2026-12-24). V1 is public in English (ADR-012).

## Rationale

What the work needs is known from the mock-up, so it is built together. An
unsourced fact has no place in an atlas that claims evidence. A curated card
is checked; a bulk card is not.

## Alternatives considered

- Slices, as D2 had them: the owner wants all of it in one pass.
- Leaving parts of the mock-up out of V1: nothing is left out.
- Showing unverified entries with their mark: the owner refused it.
- A species long tail fetched on demand, or about 2,000 pre-built cards: out
  of V1.

## Consequences

Positive:

- The mock-up is one reference for the whole scope.

Negative:

- Nothing is released until everything works, and no effort is estimated.
- Verification of every entry gates the content.

## Not decided here

- The order of work inside the one pass and the gate of each part. BA-04
  §21, TA `map` and the RFCs' closing slices still cite D2's slices.
- What happens to a mock-up item marked "sample" or a stand-in.
- Whether one source is enough, and what counts as one.
- Which other things the concept package names and the mock-up does not
  draw are in V1.

## Implementation notes

The mock-up is `web/mockup/`. The long tail is RFC-004's to describe as out
of V1 (BA-04 OQ-46).
