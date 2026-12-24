# BA_TA — Technical reference

> **Status** · v0.3 · 2026-12-23  
> **Mode** · Reference. Read by linking into a section, never end to end.  
> **Sources** · BA-04 Technical Architecture, BA-06 Provenance, ADR-001

TA holds what is true about the architecture: the components, the data
shapes between them, the non-negotiable constraints, the locked stack
and the state board of RFCs and ADRs. An RFC or ADR anchors to it by
section (for example `TA §components/ocean-extension`). When an RFC
closes into an ADR, update §map and §stack in the same commit. Status
words here are Locked (an accepted ADR, or a decision the owner locked
in BA-04 §20), Proposed (the concept package proposes it, no ADR yet),
Open (a question in BA-04 §21) and In place (it exists in the repository).

## components

Each item is a heading; its name is the last part of its anchor.

### platform

The public intelligence platform Bathys builds on: pipeline, Postgres
as source of truth, search, scheduler and jobs, enrichment framework,
and the operator and app APIs. A separate public repository; its name is
changing and no Bathys schema, route or identifier may contain it.
Locked (BA-04 §1.1, §13.2). Bathys changes nothing for a platform
without the extension.

### ocean-extension

The Python package in `ocean/` that registers with the platform through
its extension entry point: ocean ingestion, job kinds, enrichers
(heatwave detection, region aggregates), API routes, and its own tables
for Place, Observation, Event and evidence until the platform holds
them. Locked as a layer (BA-04 §1.1, §13.2); the folder `ocean/` does
not exist yet. Open: process shape and run record for scheduled jobs
(RFC-001).

### web-app

The SvelteKit app in `web/`: seven surfaces, content routes
prerendered, live panels filled from the platform API, the clickable
mock-up in `web/mockup/`. Proposed folder, locked framework choice per
BA-04 §20. Talks to the platform over HTTP and imports neither the
platform nor the extension.

### globe-engine

CesiumJS renders the globe and the seafloor and water explorer, with no
Cesium ion: terrain and imagery are self-hosted. Locked, ADR-001. The
terrain tile format is open (OQ-33).

### decompression-engine

Client-side TypeScript modules in the web app (ZHL-16C, VPM-B, RGBM,
Haldane 1908), independent of the platform, stateless, validated
against published profiles. Locked (BA-04 §5). Whether it waits for the
validation of the reference engine gates the Lab's decompression simulator; the other Lab tools ship first (owner, 2026-12-23, OQ-13).

### raw-store

Immutable, checksummed raw provider files on disk or object storage.
Everything derived rebuilds from it. Locked (BA-04 §14.3). No provider
data is committed to the repository.

### rendered-assets

Textures and tiles rendered from raw grids by the pipeline and served by
an `ocean` extension static route. Layout proposed (BA-04 §14.3); the
terrain tile format is open (OQ-33).

### stack-folder

`stack/`: a lock file pinning the platform commit, the compose stack and
the stack tests. No product code. Proposed folder (BA-04 §13.1). It
does not exist yet.

### docs-site

The MkDocs Material site built from `docs/`, checked by `make
docs-check` and published to GitHub Pages by the Docs workflow.

## contracts

The data shapes that cross a component boundary. A change to one is an
RFC or an ADR.

### extension-entry-point

The `ocean` package registers in the platform's extension entry-point
group and exposes one `EXTENSION` object. The group name today is
`podcast_scraper.extensions`; the code adapts in one commit when the
platform's rename lands (owner decision D3, 2026-12-23). Locked (BA-04
§13.2).

### evidence-record

Every Observation and Event has at least one evidence record; a record
without evidence is not shown. Two locator shapes: observation (dataset,
product version, variable, time, area) and record (provider, record id,
retrieval time, checksum of the raw file). Every evidence record also
carries `product_state` (`preliminary` or `final`) where a source has
both. The rule is locked; the shapes are proposed (BA-04 §13.5, BA-06
§3.5).

### read-api

The internal contract between the platform and Bathys's own pages
(owner, 2026-12-23: Bathys is not an API hub, so no public data API).
The web app reads through the platform's read-only plane, with the
`ocean` routes mounted on it. Locked as a surface (BA-04 §16.1). The
OpenAPI contract and pagination, as an internal contract, are open
(RFC-002). Today only Bathys's own pages call it; whether anyone else may
is decided later (OQ-15, BA-04 §21.2; owner, 2026-12-24).

### curated-json

Curated attribution and content as structured JSON in the web repo:
photography, algorithms, institutions, people, papers, models and
method records, each with a provenance record. Curated entries win over
platform records on a conflict. Locked (BA-04 §9; BA-06 §3).

### dataset-snapshot

`datasets.json`, generated from the platform's dataset records at build
time so CI needs no running platform. Decided (owner, 2026-12-23,
OQ-51; BA-04 §4.1, §9).

### texture-route

A static route on the app plane serving rendered textures and tiles,
one per date and variable. Proposed (BA-04 §14.3).

### atlas-id

An Atlas object that exists in the platform uses the platform's stable
id; a Bathys-only scheme is added only for objects the platform has no
kind for and never contains the platform's repo name. Locked (BA-04
§7.1, §13.4 rules).

## constraints

Non-negotiables. A constraint that feels limiting is probably right;
changing one takes a new ADR that supersedes the decision behind it.

### one-way-dependency

The extension imports the platform; the platform never imports the
extension. The web app talks to the platform over HTTP. (BA-04 §1.1.)

### public-only

Bathys depends on the public platform only. No dependency on a private
repository or package, and no private data in this repository.
(BA-04 §1.1, §13.1.)

### no-provider-data-in-repo

No provider data, derived tiles, generated textures or screenshots of
other sites are committed. A file that matches an ignored pattern is
added on purpose, after its rights are checked. (BA-03 §0.2.)

### no-machine-made-text

No claim, entity, event or number about the ocean is extracted from
text by a model; numbers come from data by code, and every claim is
backed by a record or a cited source. Machine translation (through the
owner's own service, with the glossary) and text drafted with a language
model are allowed, reviewed by the owner and disclosed in their
provenance records and on the Colophon. (BA-04 §15, §17; ADR-002.)

### structured-records-no-text-stages

Expedition updates, new species, Red List changes and protected-area
changes are structured records. They go through ingest, validate and
derive only; their short text is stored and searchable. (Owner decision
D1, 2026-12-23.)

### every-number-has-evidence

A value without a stored evidence record, retrieval time and raw-file
checksum is not shown and not served. (BA-04 §13.5, §14.3; BA-06 §1.)

### raw-files-immutable

Raw files are stored unchanged with a checksum. A preliminary file is
never overwritten; the final file is stored beside it. (BA-04 §14.3,
§14.3.1.)

### idempotent-jobs

Every ingestion job is idempotent on re-run for the same source and
period, writes the raw file first and the derived records second, and
records its run. (BA-04 §14.2.)

### own-origin-only

The browser calls its own platform origin and no third-party API.
Provider tokens stay server-side. (BA-04 §4.1.)

### no-browser-storage

The web app uses no cookies, no localStorage and no sessionStorage. The
quality tier is detected again on each visit. Locked (owner, 2026-12-23;
BA-04 §4.1, §20).

### rights-never-inferred

Redistribution, which now records what Bathys may show and the credit
it must give, is "to verify" until the provider's terms are read.
Bathys shows a source only where the field allows it. It redistributes
no provider data: no downloads, no public data API, no dataset
releases (owner, 2026-12-23). (BA-03 §0.2; BA-04 §16.)

### webgl2-with-fallback

WebGL 2.0 is required for the globe and the explorer. A browser without
it gets the 2D equivalent of every scene; every other surface works
without WebGL. (BA-04 §10.1.)

### performance-gate

The mobile Lighthouse score is the gating performance metric. The
gating device is a mid-range Android phone in Chrome. The globe module
is lazy-loaded and capped at 1.5 MB gzipped. (BA-04 §10.2; ADR-001.)

### decompression-tests

Decompression modules have unit tests against published dive profiles;
a deviation fails the suite. (BA-04 §5.2.)

### rtl-from-day-one

Layout uses CSS logical properties so right-to-left languages need no
layout work later. English only until stable. (BA-04 §12.)

## stack

The technology choices. Status: Locked means an accepted ADR or an
owner-locked row of BA-04 §20; Proposed means the concept package
proposes it and no ADR exists. Versions are pinned at scaffold time,
starting from the Orrery pins in BA-04 §2.

| Area | Choice | Status | Record |
|---|---|---|---|
| Globe and explorer engine | CesiumJS, no Cesium ion | Locked | ADR-001 |
| Web framework | SvelteKit with Svelte 5 and TypeScript, Vite, `adapter-static` | Locked | BA-04 §2.1 |
| Client state | Svelte runes; display modes as an attribute on the root element | Locked | BA-04 §2.4 |
| Platform language and store | Python extension on the platform; Postgres | Locked | BA-04 §13.2, §14.3 |
| Scheduling | The platform scheduler, no Prefect | Proposed | OQ-07, RFC-001 |
| Raw data layout | Raw NCEI files, region aggregates in Postgres, textures as files | Locked (raw, Postgres); Proposed (grids) | BA-04 §14.3 |
| Tooling | ESLint, Prettier, Vitest, Playwright, svelte-check | Proposed | BA-04 §2.3 |
| Internationalisation | Paraglide-js | Proposed | BA-04 §12.2 |
| 2D analytical maps | Open: CesiumJS 2D, MapLibre with deck.gl, or none | Open | OQ-34 |
| Charts | Open: D3 or Observable Plot, decided in the prototype | Open | BA-04 §2.2 |
| Image delivery | Build-time image pipeline, sized WebP and AVIF, served through Cloudflare | Proposed (CDN chosen by the owner, 2026-12-23) | BA-04 §4.3 |
| Licences | Code MIT; Bathys's own text, stories and illustrations CC BY 4.0 | Proposed (content licence chosen by the owner, 2026-12-23) | BA-04 §10.3, `CONTENT-LICENSE.md` |
| Documentation | MkDocs Material, strict build, GitHub Pages | In place | `docs/requirements.txt` |

## map

The state board for the tech plane. When an RFC closes into an ADR, six
places change in the same commit: the new ADR file; the RFC's header
status; the RFC row below; the ADR row below; §stack if the ADR locks a
stack entry; and [the RFC index](../rfc/index.md) and [the ADR
index](index.md), which mirror these tables. `make docs-check` compares
them.

### RFCs

The initial backlog, derived from the questions marked "likely RFC" in
BA-04 §21.1. None is written. The closing slice is where the evidence
that closes the RFC appears (slice 1 is the data path; slice 2 is the
3D explorer with Copernicus water, owner decision D2, 2026-12-23).
Slices after those are not yet planned; a provisional closing slice is
marked as such.

| RFC | Title | Status | Closes into | Closing slice | Questions |
|---|---|---|---|---|---|
| RFC-001 | Orchestration of scheduled extension jobs: process shape and run record | Not started | ADR (pending) | Slice 1 | OQ-07 |
| RFC-002 | Internal API contract for Bathys's own pages: OpenAPI description and pagination | Not started | ADR (pending) | Slice 1 | OQ-39 |
| RFC-003 | Observation uncertainty: storing and showing error fields | Not started | ADR (pending) | The first slice that stores uncertainty (provisional) | OQ-40 |
| RFC-004 | Content model: kinds, relation vocabulary, the species long tail, and where verification status and correction history live | Not started | ADRs (pending) | The content-model stream, after slice 1 (provisional) | OQ-14, OQ-43, OQ-46, OQ-50 |
| RFC-006 | MCP: explain, not export. Tools and access for the `ocean` extension | Not started | ADRs (pending) | The last slice, after the platform's MCP move (not yet planned) | OQ-16, OQ-17 |
| RFC-007 | Provenance manifests, the licence allowlist, and the Credits, Colophon and Library pages | Draft v0.3 | ADRs (pending) | The first slice that ships an Atlas page with a reused image (provisional) | none (from the owner, 2026-12-24) |
| RFC-008 | Guided tours: narrated episodes that drive the interface | Draft v0.2 | ADRs (pending) | The first slice that ships a narrated episode (provisional) | none (from the owner, 2026-12-24) |
| RFC-009 | Usage analytics: cookieless, on our own origin, with a typed event list | Draft v0.1 | ADR (pending) | The first slice deployed to a public address (provisional) | none (from the owner, 2026-12-24) |
| RFC-010 | Places of interest on the Globe: pins, tiers, cards and the way down | Draft v0.3 | ADRs (pending) | The first slice that puts Atlas places on the Globe (provisional) | none (from the owner, 2026-12-24) |

### Questions closed by a slice or a test

The questions of BA-04 §21.3 that a build or a measurement settles,
and the two that wait on the platform's own RFC. Each has a closing
point; an ADR then records the result. The slices are as above; the mock-up is the
clickable mock-up in `web/mockup/`.

| Closing point | Questions |
|---|---|
| The mock-up | OQ-04 (Science Lens), OQ-34 (2D analytical maps), OQ-58 (atmosphere shader, depth-gradient material, Globe HUD) |
| Slice 1 | OQ-26 for OISST (storage), measured against BA-04 §14.3.1 |
| Slice 2 | OQ-01 (Copernicus current field format), OQ-44 (what to keep of the water column) |
| The V1 terrain spike | OQ-33 (terrain tile format), OQ-21 (Meshopt or Draco), OQ-23 (Gaussian splats) |
| Device tests at the first app build | OQ-57 (GPU particles), OQ-59 (phone behaviour of the explorer) |
| The source review at each source's slice | OQ-28 to OQ-32 (expeditions, WoRMS, IUCN, WDPA, vessels), OQ-05 (WDPA tolerance), OQ-26 for the other sources |
| After the design tokens exist | OQ-60 (contrast audit and colour-vision tests) |
| An external dependency | OQ-48 and OQ-49 (the platform RFC on non-text content types) |

### ADRs

| ADR | Title | Status |
|---|---|---|
| ADR-001 | CesiumJS renders the globe and the seafloor and water explorer | Accepted |
| ADR-002 | Machine translation and AI-drafted text are allowed and disclosed; claims about the ocean still come from data | Accepted |

Direct ADRs expected before or in slice 1, from the slice-1 brief and
the locked rows of BA-04 §20. They are decisions already made or
decided by a prototype, so they need no RFC. They have no numbers until
written.

| Planned ADR | Decides |
|---|---|
| Extension-owned ocean tables | The Place, Observation, Event and evidence tables via the extension database, and how they move to the platform later (BA-04 §13.4) |
| Raw file store and product state | File naming, checksums, preliminary and final files side by side, the 30-day re-check (BA-04 §14.3.1) |
| Region and grid definitions | The 5° grid, the named-sea set, stable ids, area-weighted means with ocean pixels only (owner, 2026-12-23, OQ-36), and the measured difference against a plain mean |
| Texture rendering and serving | Format, the diverging colour scale, size and the static route |
| Web app stack and globe | SvelteKit and CesiumJS set-up, reuse of Orrery components, the 2D fallback |

### External dependencies

Work in another repository that Bathys depends on. These have no RFC
row here; their numbers are assigned in the platform repository.

| Dependency | Owner | Needed by | Questions |
|---|---|---|---|
| Platform RFC on non-text content types: ids, fields, reads and search for items with no body text, and the evidence locators. Requested 2026-12-23. Requirements: `docs/wip/2026-12-23-platform-data-types-requirements.md` | Platform maintainers | The `ocean` extension tables are the bridge until it lands; ocean-neutral ADRs follow what ran | OQ-48, OQ-49 |
| Platform rename, which changes the extension group name | Platform maintainers | One commit in the extension when it lands (D3) | none |
| Move of the platform's MCP server and tools to the public platform | Platform maintainers | RFC-006 | OQ-16 |

## Changelog

- v0.4 · 2026-12-24 · ADR-002 rewrites §constraints/no-machine-made-text (machine translation and drafted text allowed, disclosed). RFC-007 (provenance manifests, licence allowlist, Credits and Colophon) RFC-008 (guided tours) RFC-009 (usage analytics) and RFC-010 (places of interest on the Globe) added to `map`.
- v0.3 · 2026-12-23 · Owner decision: Bathys is not an API hub. RFC-005
  (dataset releases) is removed; RFC-002 is re-scoped to the internal
  API contract for Bathys's own pages; RFC-006 becomes "MCP: explain,
  not export". The "read-api" component and the "rights-never-inferred"
  constraint are reworded.
- v0.2 · 2026-12-23 · After the owner's walk-through of the open
  questions: the "no-browser-storage" constraint, the image-delivery and
  licence stack rows, and the table of questions closed by a slice or
  a test. The RFC backlog is unchanged; every §21.1 question names its
  RFC.
- v0.1 · 2026-12-23 · Created from BA-04. Components, contracts,
  constraints and stack drafted from the concept package; ADR-001 is
  the only accepted ADR; the initial RFC backlog is derived from the
  "likely RFC" questions of BA-04 §21.1.
