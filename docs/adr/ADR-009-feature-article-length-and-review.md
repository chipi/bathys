# ADR-009 — A feature article runs about 2,000 words and passes an independent scientific review before it is published

> **Status** · Accepted  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §contracts/curated-json  
> **Related RFC** · none

## Context

A feature article is the long form of an Atlas entry
([UXS-001](../uxs/UXS-001-atlas-feature-article.md)). The
[feature article recipe](../recipes/feature-article.md) sets its length and
its review. The text is drafted with a language model and reviewed by the
owner (ADR-002).

## Decision

A feature article is about 2,000 words, 1,800 to 2,400, in five to seven
sections. The length is a target that the recipe sets. Asked for a length,
the owner answered: "You tell me what's a good amount of words to have."
Reading it as a target and not a floor the owner fixed is a reading. Before it is published, a reviewer who did not write it reads it
against the research note and the sources, sentence by sentence, and marks
each claim supported, unsupported, overstated or wrong, with the source line
that settles it. The article is not finished until every mark other than
"supported" is resolved, by a source or by a cut. The review is kept with the
research note.

## Rationale

The research has to be deep enough to carry the length; where it is not, the
answer is more research, not padding. A reader who did not write the text
finds what the writer invented, narrowed or overstated.

## Alternatives considered

- A shorter piece of a few hundred words, as UXS-001 first describes the
  article: the recipe sets the longer length; no comparison is recorded.
- Review by the writer only: the writer does not see their own inventions.

## Consequences

Positive:

- Every claim in a published article has been checked by a second reader.

Negative:

- Each article costs a deep research pack and a full review, and again after
  large changes.
- The review covers what its reviewer opened; it is not proof of every
  source.

## Not decided here

- Who or what may act as the reviewer, and whether a review by a language
  model is enough on its own.
- What happens to an article that the sources cannot carry to 1,800 words.
- Whether the count includes captions and notes.
- The length of a mission's story: the figure in the recipes is proposed and
  awaits the owner.

## Implementation notes

Research notes and reviews live in `docs/research/`. Step 6a of the recipe is
the review.

Six feature articles and six stories are written first and reviewed side by
side before more are written; whether the two forms stay apart is decided then
(D38, D39; open: O42).

## Changelog

- 2026-12-25 · Corrected in place (D21): the first six feature articles are
  written beside six stories in their two forms and reviewed side by side;
  whether the rest keep two forms is open (O42) (D38, D39).
- 2026-12-24 · Corrected in place (D21): the length is stated as the
  recipe's target, with the owner's words and the reading marked as one. No
  D-numbered answer changes this ADR.
