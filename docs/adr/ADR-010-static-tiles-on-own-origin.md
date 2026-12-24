# ADR-010 — Tiles are static files beside the site, on the same origin, behind a delivery network

> **Status** · Accepted  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §components/rendered-assets · TA §constraints/own-origin-only  
> **Related RFC** · RFC-011 (tiles)

## Context

The prototype's tiles for the globe and 29 regions are 4.9 GB of plain files
on a geographic grid, rebuilt only when a source changes. The options are in
the [path to build](../wip/2026-12-24-path-to-build.md) §7.1. The owner chose
option B on 2026-12-24.

## Decision

The tiles are static files beside the site, on the same origin, served by the
same web server under a versioned path with long-lived cache headers, with a
content delivery network in front of the origin.

## Rationale

It adds no new part, keeps the one-origin rule, and lets the delivery network
sit in front of the whole origin without a path changing.

## Alternatives considered

- An extension route on the platform, as BA-04 §14.3 proposes: application
  workers serve about 100,000 small files, and tiles and API share one
  process and one failure.
- Object storage with its own delivery network: a new service, account and
  cost, and on another address it breaks the one-origin rule.
- One archive per layer, read by byte range: a new reader in the globe code
  and a new tool in the pipeline.

## Consequences

Positive:

- The pipeline's output stays plain files, as the prototype has them.

Negative:

- The host's disk and bandwidth carry the tiles.
- A rebuild copies many small files.

## Not decided here

- The tile format (RFC-011, OQ-33) and the form of the version in the path.
- Whether images rendered daily from data, such as anomaly textures, are
  served the same way.
- The land imagery licence: how much was fetched is open with its provider
  (OQ-61).
- Load on a phone over a slow link and the size of a deployment, which
  RFC-011 measures.

## Implementation notes

The tile pipeline of prototype 01 becomes the batch job that writes the
files. Hosting and the delivery network are deployment configuration and live
outside this repository.
