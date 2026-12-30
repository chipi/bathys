# ADR-029 — Alvin is the fourth craft model of V1

> **Status** · Accepted  
> **Date** · 2026-12-30  
> **Decider** · the owner  
> **TA anchor** · TA §contracts/curated-files · TA §map  
> **Related RFC** · [RFC-021](../rfc/RFC-021-craft-models-data-loading-and-views.md) (how a model is loaded and shown)

## Context

[ADR-027](ADR-027-v1-holds-map-plates-interactive-figures-and-craft-models.md) holds three craft models in V1 and puts
further craft after it. Alvin, as she dived at the Galápagos Rift in February 1977, is now modelled from the outline
drawings of 1973 and photographs, with the same views as the three.

## Decision

V1 holds four craft models: the bathyscaphe Trieste, the JIM suit, DEEPSEA CHALLENGER and Alvin, each with all its
views. Alvin stands on every surface the other three stand on, and the release waits for her independent review as it
waits for theirs ([ADR-018](ADR-018-independent-review-is-the-release-gate.md)). Further craft come after V1.

This changes the number in item 3 of ADR-027's decision and in item 3 of
[ADR-024](ADR-024-craft-models-are-a-view-on-the-atlas-asset.md), and nothing else in either.

## Rationale

The first dive to hydrothermal vents is one of the turns of ocean science, and the craft that made it is documented well
enough to be rebuilt with its sources shown.

## Alternatives considered

- Alvin after V1, as ADR-027 has it: she is built, and the owner wants her in the project like the other three.
- Alvin as she is today: the craft has been rebuilt many times, and the model needs one moment with a story.

## Consequences

Positive:

- The craft side by side hold one machine for each of four ways down.

Negative:

- The release waits for one more review.

## Implementation notes

A model is `content/model/{id}.json` of the content repository, `schema/model.schema.json`. Alvin needs no code of her
own.
