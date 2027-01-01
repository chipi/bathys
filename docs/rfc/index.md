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

RFC-007 to RFC-010 are written. The rest are being written in one pass.
RFC-005 is not used.

| RFC | Title | Status |
|---|---|---|
| [RFC-001](RFC-001-scheduled-jobs-and-run-record.md) | Scheduled jobs of the extension and their run record | Draft v0.17 |
| [RFC-002](RFC-002-pages-api-conventions.md) | The pages' API: conventions, errors, paging, caching, versioning | Draft v0.10 |
| [RFC-003](RFC-003-observation-uncertainty.md) | Observation uncertainty: stored and shown | Draft v0.8 |
| [RFC-004](RFC-004-content-model.md) | The content model: kinds, relations, file schemas, the import and its rules, how a new kind is added | Draft v0.15 |
| [RFC-006](RFC-006-mcp.md) | MCP: explain, not export (deferred) | Draft v0.2 |
| [RFC-007](RFC-007-provenance-manifests-and-credits.md) | Provenance manifests, the licence allowlist, and the Credits, Colophon and Library pages | Draft v0.14 |
| [RFC-008](RFC-008-guided-tours-and-narration.md) | Guided tours and narration | Draft v0.7 |
| [RFC-009](RFC-009-usage-analytics.md) | Usage analytics | Draft v0.7 |
| [RFC-010](RFC-010-map-places-of-interest.md) | Places of interest on the Globe | Draft v0.10 |
| [RFC-011](RFC-011-tiles.md) | Tiles: format, pipeline, versioned paths, cache rules | Draft v0.11 |
| [RFC-012](RFC-012-search.md) | Search: the static index, the platform's search, and what each covers | Draft v0.11 |
| [RFC-013](RFC-013-translation-at-build-time.md) | Translation at build time | Draft v0.6 |
| [RFC-014](RFC-014-sources.md) | Sources: each dataset, what is fetched, how often, into which table | Draft v0.21 |
| [RFC-015](RFC-015-web-application.md) | The web application: prerendering, routing, the shell, the globe's loading | Draft v0.14 |
| [RFC-016](RFC-016-development-and-operations.md) | Development and operations | Draft v0.15 |
| [RFC-017](RFC-017-the-spike.md) | The spike: one kind end to end, with an exit test of measured results | Closed v0.8, into ADR-015 |
| [RFC-018](RFC-018-lab-engines.md) | The Lab's engines: the instruments inside Science, and how they are tested | Draft v0.6 |
| [RFC-019](RFC-019-the-content-store.md) | The content store: where content, media and masters live, and how a build gets them | Closed v0.9, into ADR-020 |
| [RFC-020](RFC-020-sharing-and-search.md) | Sharing and search: the head of a page, share pictures, the sitemap | Draft v0.4 |
| [RFC-021](RFC-021-craft-models-data-loading-and-views.md) | Craft models: how they are stored, loaded and drawn | Draft v0.11 |
| [RFC-022](RFC-022-data-for-interactive-figures.md) | Data for interactive figures: how it is built, served and refreshed | Draft v0.7 |
| [RFC-023](RFC-023-data-products.md) | Data products: one place for each number, one daily job, published with its inputs | Draft v0.6 |
| [RFC-024](RFC-024-a-site-is-visited-in-three-dimensions.md) | A site is visited: its shape, loading and views | Draft v0.4 |
| [RFC-025](RFC-025-ship-models.md) | Ship models | Draft v0.2 |

The platform's own RFC on non-text content types is written in the
platform repository; it is listed as an external dependency in the
technical reference.
