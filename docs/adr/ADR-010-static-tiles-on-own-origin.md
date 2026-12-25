# ADR-010 — Tiles are static files beside the site, on the same origin, behind a delivery network

> **Status** · Superseded by [ADR-016](ADR-016-day-file-and-static-ground-tiles.md)  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §components/tile-set · TA §components/rendered-assets · TA §constraints/own-origin-only  
> **Related RFC** · RFC-011 (tiles)

## Context

The prototype's tiles for the globe and 29 regions are 4.9 GB of plain files
on a geographic grid, rebuilt only when a source changes. Its four tile
folders hold 945,985 files, 753,911 without the second sea imagery set
([RFC-011](../rfc/RFC-011-tiles.md) §9). The options are in
the [path to build](../wip/2026-12-24-path-to-build.md) §7.1. The owner chose
option B on 2026-12-24.

## Decision

The tiles are static files beside the site, on the same origin, served by the
same web server under a versioned path with long-lived cache headers, with a
content delivery network in front of the origin.

This covers the Globe's ground (imagery, heights, land relief) and the
protected-area outlines, which are drawn into tiles so that the browser never
receives the shapes; a route gives the name and category of the area under a
click ("Drawn into tiles; exception to routes", D15).

It does not cover the daily maps. A route answers a day's map as picture
tiles at full detail, rendered by the daily job and cached, and a second
small call gives the value under the cursor ("Routes answer images", D14).

## Rationale

It adds no new part, keeps the one-origin rule, and lets the delivery network
sit in front of the whole origin without a path changing.

## Alternatives considered

- An extension route on the platform for the ground, as BA-04 §14.3
  proposes: application workers serve hundreds of thousands of small files,
  and tiles and API share one process and one failure.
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
- Which process answers a daily map tile's address (RFC-011).
- What the provider's terms say about drawing protected areas into tiles and
  answering point lookups. The layer is absent until the current terms are
  read in full and the reading written down (D51).
- Which sea imagery set ships: one of the two, picked after the same six views
  are rendered with each (D55; open until then: O95).
- The land imagery licence: how much was fetched is open with its provider
  (OQ-61).
- Load on a phone over a slow link and the size of a deployment, which
  RFC-011 measures.

## Implementation notes

The tile pipeline of prototype 01 becomes the batch job that writes the
files. Hosting and the delivery network are deployment configuration and live
outside this repository.

## Changelog

- 2026-12-25 · Corrected in place (D21): protected areas after their terms are
  read (D51); one sea imagery set, chosen by comparison (D55).
- 2026-12-24 · Corrected in place (D21): the file count from RFC-011; what
  the ADR covers (ground and protected-area tiles, D15) and does not (daily
  maps from a route, D14); O73 and O95 named.
