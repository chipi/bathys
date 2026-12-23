# Bathys

Bathys is an ocean learning lab. Think of an orrery for the ocean: a globe
you can dive into, from the sunlit surface to the floor of the Challenger
Deep, with real data, stories and an atlas of the places, species and
expeditions that shape our knowledge of the sea.

It is built as an extension of a public data platform, so every number it
shows can be traced back to its source.

## Where to start

| If you want to | Read |
|---|---|
| Understand what Bathys is and why | [BA-01 Vision](concept/BA-01-vision.md), then [BA-02 Project concept](concept/BA-02-project-concept.md) |
| See the data it uses and the terms | [BA-03 Data catalog](concept/BA-03-data-catalog.md) |
| See how it is built | [BA-04 Technical architecture](concept/BA-04-technical-architecture.md) and the [decisions](adr/index.md) |
| See the look and the rules for it | [BA-05 Design system](concept/BA-05-design-system.md) |
| See how every fact is sourced | [BA-06 Provenance](concept/BA-06-provenance.md) |
| See who it serves and what it promises | [Product reference](prd/BA_PA.md) and the [PRD index](prd/index.md) |
| See the shape of the surfaces and the shared tokens | [UX reference](uxs/BA_IA.md) and the [UXS index](uxs/index.md) |
| See the open technical questions | [RFC index](rfc/index.md); the full list is [BA-04 §21](concept/BA-04-technical-architecture.md) |
| See the settled architecture | [Technical reference](adr/BA_TA.md) |
| See what was built and measured so far | [Prototypes](prototypes.md) |
| See what is being worked on now | [Work in progress](wip/index.md) |

## Status

Concept package v0.4, closed after its audit on 2026-12-23 (BA-00 §4).
The definition documents are set up: the product, UX and technical
reference documents exist, with templates and indexes for PRDs, UXS
documents, RFCs and ADRs; the candidate PRDs and the initial RFC backlog
are listed, and none is written yet. The 3D seafloor and water explorer
has a working prototype in CesiumJS
([ADR-001](adr/ADR-001-globe-engine-cesiumjs.md)). The next phase is
planned in the [next phase plan](wip/2026-12-23-next-phase-plan.md).

## Licence

The code and documents in this repository are under the MIT licence. Data
from providers keeps its own licence and credit; see the
[data catalog](concept/BA-03-data-catalog.md). No provider data is stored in
this repository.
