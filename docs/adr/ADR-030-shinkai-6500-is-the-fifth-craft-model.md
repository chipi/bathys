# ADR-030 — Shinkai 6500 is the fifth craft model, in version 1.1

> **Status** · Accepted  
> **Date** · 2026-12-30  
> **Decider** · the owner  
> **TA anchor** · TA §contracts/curated-files · TA §map  
> **Related RFC** · [RFC-021](../rfc/RFC-021-craft-models-data-loading-and-views.md) (how a model is loaded and shown)

## Context

[ADR-029](ADR-029-alvin-is-the-fourth-craft-model.md) holds four craft models in V1 and puts further craft after it.
SHINKAI 6500 is now modelled as she was in 2013, when a dive at the Beebe vent field was streamed live from the sea
floor. Her sizes and proportions come from the general arrangement in her operator's user's guide, and her shapes are
checked against freely licensed photographs.

## Decision

Version 1.1 holds a fifth craft model, SHINKAI 6500, with all the views of the others, on every surface they stand on.
Her model and her dive wait for their independent review as theirs did
([ADR-018](ADR-018-independent-review-is-the-release-gate.md)).

The operator's drawing serves only for sizes and proportions. Neither it, nor any picture of the operator's, nor a
tracing of its lines is held in a repository, shown on the site or used as a texture. The operator's emblem is marked
by a plain circle.

## Rationale

She is a Japanese submersible still at work, documented well enough to be rebuilt outside with its sources shown, and her
live-streamed dive gives the model one day with a public record.

## Alternatives considered

- A model by eye from photographs only: it gives up sizes that the operator states and draws.
- The craft as she was in 1989: no dive of that year has both a clock and a tracked report.
- The craft as she is today: no timed dive of the present state is held.

## Consequences

Positive:

- The craft side by side hold a submersible that works today.

Negative:

- Much of what is inside her is not documented and is shown as stand-ins.

## Implementation notes

A model is `content/model/{id}.json` of the content repository, `schema/model.schema.json`. SHINKAI 6500 needs no code of
her own.
