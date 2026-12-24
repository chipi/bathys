# Requests for comment (RFCs)

An RFC explores one open technical question that has plausible
alternatives and trade-offs. It proposes a path with named alternatives
and ends with a proposal, not a task list. If the answer is mostly known
going in, write an ADR instead. If the work is "put these keys in this
file", it is a config file and a commit, not an RFC.

An RFC closes into one or more ADRs at a slice gate, not on judgement:
the Closing evidence section names the evidence and the slice whose gate
produces it. [RFC_TEMPLATE](RFC_TEMPLATE.md) is the skeleton. Every RFC
anchors to [the technical reference](../adr/BA_TA.md), and this index
mirrors the RFC table in its `map` section.

## RFCs

RFC-007 to RFC-010 are written. The rest of the backlog below is derived
from the open questions marked "likely RFC" in BA-04 §21.1.

| RFC | Title | Status |
|---|---|---|
| RFC-001 | Orchestration of scheduled extension jobs: process shape and run record | Not started |
| RFC-002 | Internal API contract for Bathys's own pages: OpenAPI description and pagination | Not started |
| RFC-003 | Observation uncertainty: storing and showing error fields | Not started |
| RFC-004 | Content model: kinds, relation vocabulary, the species long tail, and where verification status and correction history live | Not started |
| RFC-006 | MCP: explain, not export. Tools and access for the `ocean` extension | Not started |
| [RFC-007](RFC-007-provenance-manifests-and-credits.md) | Provenance manifests, the licence allowlist, and the Credits, Colophon and Library pages | Draft v0.3 |
| [RFC-008](RFC-008-guided-tours-and-narration.md) | Guided tours: narrated episodes that drive the interface | Draft v0.2 |
| [RFC-009](RFC-009-usage-analytics.md) | Usage analytics: cookieless, on our own origin, with a typed event list | Draft v0.1 |
| [RFC-010](RFC-010-map-places-of-interest.md) | Places of interest on the Globe: pins, tiers, cards and the way down | Draft v0.2 |

The platform's own RFC on non-text content types is written in the
platform repository; it is listed as an external dependency in the
technical reference.
