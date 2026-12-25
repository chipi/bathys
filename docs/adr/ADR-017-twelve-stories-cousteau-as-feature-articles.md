# ADR-017 — V1 needs twelve stories, and Cousteau's material is told as feature articles

> **Status** · Accepted  
> **Date** · 2026-12-25  
> **Decider** · the owner  
> **TA anchor** · TA §contracts/curated-files  
> **Related RFC** · RFC-004 (the content model)  
> **Supersedes** · [ADR-011](ADR-011-v1-scope.md), in one part: the number of stories

## Context

[ADR-011](ADR-011-v1-scope.md) sets V1's scope, and states of stories that all eighteen are the goal, with six stories
and six feature articles first (D38, D39). On 2026-12-25 the owner decided: "Twelve, and Cousteau's shelf becomes
feature articles" (D90, a row of the [owner's decisions](../wip/2026-12-24-owner-decisions.md)).

## Decision

V1 needs twelve stories: the six that are written and six more, from subjects that pass the story recipe's gate,
wherever they fall among the collections. Cousteau's material is told as feature articles in the Atlas and not as
stories.

This replaces one statement of ADR-011, "all eighteen are the goal". Everything else ADR-011 decides stands, the six
stories and six feature articles written first and reviewed side by side among it (D38, D39).

## Rationale

The owner's choice among the options put to him (D90).

## Alternatives considered

- Eighteen stories (D41, as ADR-011 has it): replaced by the owner.
- A Cousteau shelf of stories: set aside; that material becomes feature articles (D90).

## Consequences

Positive:

- Six stories remain to be written, not twelve.

Negative:

- The mock-up draws a Cousteau collection and counts that add to eighteen, and no longer matches.
- Cousteau's articles are feature articles to write, and no number of feature articles is fixed.

## Not decided here

- Whether the Stories index keeps a Cousteau row that leads to those articles, or shows three collections (open:
  O105).
- How the twelve split among the collections.
- Whether stories and feature articles keep two forms after the first six of each (open: O42).

## Implementation notes

[PRD-003](../prd/PRD-003-stories.md), [UXS-006](../uxs/UXS-006-stories.md) and the
[story recipe](../recipes/story.md). A story names its collection by an id that `content/order.json` lists
(`content/_schema/order.schema.json`); neither that file nor any story file exists yet.
