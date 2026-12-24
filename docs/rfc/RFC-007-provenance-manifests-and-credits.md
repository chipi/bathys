# RFC-007 — Provenance manifests, the licence allowlist, and the Credits, Colophon and Library pages

> **Status** · Draft v0.3
> **TA anchor** · TA §components/curated-json · TA §components/rendered-assets · TA §constraints/rights-never-inferred · TA §constraints/no-provider-data-in-repo · TA §constraints/no-machine-made-text
> **Related** · BA-06 (the provenance principle and record shapes), BA-04 §10.3, RFC-004 (verification status), the mockup's Research assets catalogue (`web/mockup/vessels.html`)
> **Closes into** · ADR-NNN (pending): provenance manifests and the build gate; ADR-NNN (pending): the Credits and Colophon pages
> **Closing slice** · The first slice that ships an Atlas page with a reused image (provisional)
> **Why this is an RFC** · BA-06 says nothing is shown without a complete provenance record, but how the records are produced, checked and shown is open: generated from upstream metadata or written by hand, which licences pass, how a non-commercial record can be shown, and what fails the build.

## The question

BA-06 settles the principle: every image, text, dataset and model has
exactly one provenance record before it is used, and rights are read,
never inferred. It describes record shapes per category. It does not
settle the machinery. The catalogue pages now being drawn (Research
assets, then missions and organizations) bring in photographs, facts
and outbound links by the hundred, and the Globe and the Map uses page
bring renders that Bathys makes itself. Each needs to reach a public
page that says where it came from, under what licence, and what was
changed.

Orrery, the owner's earlier project, solved the same problem for
spaceflight: one manifest per content type, each with a schema; a
licence allowlist that fails closed; credits generated from upstream
metadata rather than typed; a Credits page for reused material and a
Colophon for its own work, both in the footer. Bathys reuses those
concepts. It is a different project, with a different stack and two
differences that matter: the owner shows CC BY-NC records (owner,
2026-12-24), which Orrery refuses, and Bathys renders much of its
imagery itself from provider data it may not redistribute.

The question is how Bathys produces, checks and publishes provenance,
in terms the real build can implement in whatever language it uses.

## Use cases

- A visitor sees a photograph of Okeanos Explorer on its Atlas card and
  wants to know who took it and whether they may reuse it.
- A visitor reads "found the first hydrothermal vents in 1977" on Alvin's
  card and wants the source.
- A visitor sees 103 hammerhead records on the Cocos map and wants to
  know which are sightings, which are eDNA, and under which licences.
- The owner adds a photo of their own from markodragoljevic.com and
  expects it credited by name, with no watermark (BA-06 §4.1).
- A contributor adds an image whose licence is unclear; the build must
  refuse it, not ship it with a guess.
- A reviewer wants to see, before merging, which credits a change added,
  removed or altered.

## Goals

1. Every reused image, text fragment, record set and outbound link on a
   public page has a provenance record, and the build refuses to ship one
   that does not.
2. Credits are generated from upstream metadata where it exists (the
   Wikimedia Commons API, NOAA's public-domain statement, OBIS dataset
   rights), never typed by hand where they can be read.
3. A licence passes only if it is on a written allowlist with a rationale;
   anything else fails closed, with a reviewed, scoped, expiring waiver as
   the only exception.
4. Display-only rights (CC BY-NC records, WDPA boundaries, EOX imagery as
   tiles) are a first-class case, not a waiver.
5. Bathys's own work (renders, diagrams, illustrations, writing, code) is
   listed on a Colophon with how each was made, including any generator.
6. The rules are written so the real build, in any language, implements
   the same checks.

## Constraints

- **Rights are never inferred** (TA §constraints/rights-never-inferred):
  a licence is read on the provider's page and recorded with the clause.
- **No provider data in the repository**
  (TA §constraints/no-provider-data-in-repo): manifests hold metadata
  (titles, authors, licences, URLs), never the provider's data. Images
  that are provider data are fetched at build time, not committed.
- **No machine-made text** (TA §constraints/no-machine-made-text): the
  Colophon names generated illustrations as such; published writing is
  the owner's or a contributor's, and says so.
- **Curated JSON in the web repo is the source of truth for asset
  provenance** (TA §components/curated-json, BA-06 §2); dataset,
  observation and event provenance live in the platform.
- **Owner photography**: credit line in caption and metadata, no
  watermark, CC BY 4.0 with the rest of the content (BA-06 §4.1, OQ-54).
- **CC BY-SA photographs are shown unmodified** (OQ-53).

## Proposed approach

### 1. One manifest per content type

Each manifest is a JSON file with a header (`schema_version`,
`generated_at`, `generator`, `commit`) and an `entries` array, validated
against a JSON Schema kept next to it.

| Manifest | One entry per | Lives in | Fed by |
|---|---|---|---|
| `images.json` | shipped image file, crops bundled by upstream id | web repo | the fetcher, from upstream metadata |
| `texts.json` | reused or paraphrased text, and each cited fact | web repo | hand-written entries, checked |
| `links.json` | outbound link shown on a page, listed on the Library page | web repo | the page data, classified by host, checked offline |
| `records.json` | a record set shown on a map (OBIS, Argo, wrecks) | web repo, generated from the platform | the platform's dataset records |
| `sources.json` | a source masthead: name, kind, URL, licence summary, optional logo | web repo | hand-written |
| `original-work.json` | a piece of Bathys's own work | web repo | the build scripts that make it |
| `waivers.json` | a reviewed exception | web repo | hand-written, reviewed |

An image entry carries: `id`, `path`, `source_type` (commons, agency
archive, owner, direct, derived), `title`, `author`, `source`,
`source_url`, `image_url`, `licence`, `licence_url`,
`licence_rationale`, `display_only` (true when the licence allows showing
but not reuse by others, see §3), `modifications` (re-encoded, cropped
to 16:10, never colour-graded for CC BY-SA), `used_on` (pages and Atlas
ids), `fetched_at`, and the upstream id that bundles crops (`commons_pageid`,
`nasa_id`). A text entry carries `location` (page and field), `relationship`
(original, paraphrased, quoted, translated), `snippet`, `source_url`,
`publisher`, `licence`, and for a fact, its `verification` status
(verified or to verify, shared with RFC-004).

### 2. A source ladder

Images are sought in a fixed order: the operator's own public-domain or
openly licensed archive (NOAA Ocean Exploration, NOAA Photo Library),
then institutional archives, then Wikimedia Commons, then the owner's
photographs. Each entry records `source_type`, so a drift toward one
source shows in the counts. Sources whose terms forbid reuse are listed
as excluded with the reason (OceanX: personal use only; Ocean Exploration
Trust: all rights reserved), and their pages are linked, not copied.

### 3. The licence allowlist, with display-only rights

The allowlist is a written list; each entry has an id, a display name, a
licence URL, a rationale, `attribution_required`, `share_alike`, and
`scope`: `reuse` or `display`.

- **Reuse**: public domain (US government works, PD-old, CC0), CC BY 1.0
  to 4.0, CC BY-SA 1.0 to 4.0 (shown unmodified), the owner's CC BY 4.0.
- **Display**: CC BY-NC (OBIS and iNaturalist records; owner, 2026-12-24),
  WDPA boundaries (shown, not redistributed), EOX Sentinel-2 cloudless
  as part of our tiles. A display entry is shown with its licence named
  and never offered for download or in a reuse kit.
- **Refused**: no-derivatives licences for anything Bathys crops or tiles,
  "all rights reserved", "courtesy of" without a licence, and any string
  the normaliser cannot map. Refusal is by omission: what is not on the
  list fails.

A waiver (`waivers.json`) names the licence, a scope (one path or a
folder), a justification, a reviewer and an expiry. Extending the
allowlist with a rationale is preferred to waiving.

### 4. Staging, then approval

A fetch writes to a staging folder outside the shipped tree. A reviewer
approves images on a review page; approval writes an approved list. The
manifest is the intersection of what is on disk, what is approved and
what has a passing licence, so a staged image is never credited and a
shipped image never loses its credit.

### 5. The build gate

The build fails when:

- a manifest does not validate against its schema;
- an entry's licence is neither allowed nor waived, or a waiver has
  expired;
- a manifest entry names a file that is not on disk, or a shipped image
  file has no manifest entry;
- two entries name the same file, or two files are the same image
  (perceptual hash);
- a link's host cannot be classified to a source in `sources.json`;
- an Atlas fact marked verified has no text entry with a source URL.

Each run writes a diff report (credits added, removed, changed) for the
reviewer. The same checks run before a push and in CI.

### 6. Credits, Colophon, Sources and credits

- **Library** (footer, `/library`): every outbound link, by source (§9).
- **Credits** (footer, `/credits`): reused material, grouped by source,
  each source with its masthead and licence summary, then its images
  (thumbnail, title, author, licence, what was changed, where it is
  used) and its texts. Photos bundled across crops and pages. One line
  at the top: use of an agency's or institution's imagery does not imply
  endorsement; trademarks belong to their owners.
- **Colophon** (footer, `/colophon`): Bathys's own work, by section:
  renders of the globe and the seafloor (with the data each uses), maps
  and profiles, diagrams, illustrations (generated ones named as
  generated, with the tool), the owner's photographs, writing (by whom),
  code and fonts (with their licences, from a dependency bill of
  materials).
- **Sources and credits** (`/data`, IA §surfaces): stays the page for
  data sources: each dataset with its licence, credit and a link to the
  provider's own download.

### 7. Image variants

Every image enters as an original slot (`NN.jpg`, 01 is the hero) and is
served as derived variants named beside it, so a variant is found by its
name alone: `NN.{ratio}.{width}.{format}`, for example
`01.4x3.640.avif`. The pipeline makes a variant only for a placement
that uses it (Orrery made 4:3 and 16:9 crops and retired them unused):

| Placement | Ratio | Widths | Where |
|---|---|---|---|
| Card | 16:10 | 400, 800 | Atlas cards, Map uses |
| Panel hero | 16:10 | 640, 1280 | the side panel |
| Tile | 3:2 | 320, 640 | the kind tiles |
| Thumbnail | 1:1 | 160, 320 | the gallery strip, Credits |
| Full | original | 1600, 2400 | the gallery |
| Share card | 1.91:1 | 1200 | the link preview |

Each variant is AVIF and WebP with a JPEG fallback, chosen by the page
with `srcset` and `sizes`, so a phone fetches the 400 px card and a
desktop the 800 px one. The crop is the largest window of the ratio
around a focal point, kept in a sidecar file per image (a curator sets
it; a vision model may propose it, as in Orrery, but the curator
approves). Every byte written as an image goes through one encoder,
never trusted as fetched. Variants are recorded in the image entry's
`modifications` (cropped to a ratio, resized, re-encoded) and bundled
under the original on the Credits page. CC BY-SA images are cropped and
resized only, never colour-graded (OQ-53). A size budget per page fails
the build when the images a first screen loads exceed it on a phone.

### 8. The gallery

Clicking any image opens the gallery of its entry: the image at full
size with its credit line (title, author, licence, what was changed),
a counter ("3 of 8"), a thumbnail strip, arrows and swipe to move,
pinch and double-tap to zoom, Esc or a swipe down to close, focus kept
inside while it is open, motion cut under reduced motion. The gallery
has its own address (`?id=alvin&img=3`) so an image can be shared, and
the next image is preloaded. Orrery's viewer shows one image and its
credit and closes on a click; the rest is new in Bathys.

### 9. The Library: every link we send people to

Bathys points readers to the original as much as it can: the operator's
own page for a ship, the agency's page for NOAA, the dataset's landing
page, the paper. Every outbound link shown anywhere is an entry in
`links.json` and is listed on a public **Library** page in the footer,
next to Credits, grouped by source, newest checked first. A link entry
carries `id`, `entry` (the Atlas id or page it appears on), `url`,
`label`, `source` (a masthead in `sources.json`), `kind` (operator,
agency, mission site, data provider, publisher, encyclopedia, community),
`tier` (intro, core, deep), `language` and `last_checked`.

- **Operator first**: the first link on an entry is its operator's own
  page; where the operator publishes in its own language, that link is
  added too. No entry has an encyclopedia as its only link.
- **Under every link** a short credit: source, language, last checked.
- **Normalised**: tracking parameters and mobile prefixes are stripped
  before a link is stored.
- **Checked offline**: a link checker probes every link outside the build,
  records redirects, certificate errors and slow answers, and writes a
  report; an intro or core link that answered with an error fails the
  build, a deep link warns. The build itself makes no network calls.
- Links open in a new tab, marked as leaving Bathys, with
  `rel="noopener noreferrer external"` and the link's language.

This follows Orrery's ADR-051 (outbound link stewardship) and its
`/library` page.

### 10. Logos

An operator's logo is shown only when its use is recorded in
`sources.json` with a basis (public domain, a published usage policy, or
a simple wordmark); otherwise the source is shown as a coloured name
badge. The no-endorsement line covers every logo shown.

## Alternatives considered

- **Hand-written credit lines in each page's data** (BA-06 v0.2's
  `credit_line` per record, unchanged). Set aside: by the hundreds, typed
  credits drift from the upstream page and cannot be checked; Orrery
  moved away from it for that reason. BA-06's `credit_line` stays, as a
  field the generator fills.
- **One manifest for everything.** Set aside: images, texts, links and
  record sets have different keys and checks, and one schema would make
  every field optional, which defeats the gate.
- **Refuse non-commercial licences outright, as Orrery does.** Set aside
  by the owner's decision to show CC BY-NC records (2026-12-24). The
  display scope keeps them out of anything offered for reuse.
- **Credits on each card only, no Credits page.** Set aside: a card can
  carry one line, not the licence, the changes and the other places an
  image is used; and the Credits page is the public bill of materials a
  reviewer and a rights holder look for.
- **Waivers as the way to admit new licence kinds.** Set aside: a waiver
  is per path and expires; a kind of licence that recurs belongs on the
  allowlist with its rationale.

## Trade-offs

- A fetcher that reads upstream metadata is more code than typing
  credits, and it depends on the Commons API being reachable (an offline
  mode reuses the last run's metadata).
- Staging and approval add a step before any image ships.
- Display-only entries make the reuse kit and any download logic check
  the scope of every item they include.
- Perceptual-hash checks cost build time; they run on changed images only.

## Open questions

1. Whether the colophon's renders are credited per tile set or per
   picture on a page (the Map uses renders are pictures; the Globe is a
   tile set).
2. Whether facts on Atlas cards are text entries in `texts.json` or
   fields of the curated entry with a source (overlaps RFC-004's
   verification status and correction history).
3. Where the review page for staged images lives (a dev-only route, as
   in Orrery, or a pull-request comment).
4. Whether `/credits` and `/colophon` are surfaces in IA §surfaces or
   footer pages outside the seven surfaces.
5. Whether CC BY-NC display is compatible with any future commercial use
   of Bathys (the owner has not planned one).

## Closing evidence

At the gate of the first slice that ships an Atlas page with a reused
image: the manifests and schemas exist; the build fails on a planted
image with no record, a planted NC image in a reuse kit, and a planted
unknown licence; `/credits` and `/colophon` render from the manifests;
the diff report shows the slice's additions. The mockup's version of
both pages (below) is the visual reference, not the evidence.

## How this closes

- ADR: provenance manifests, schemas, the allowlist with reuse and
  display scopes, and the build gate.
- ADR: the Credits, Colophon and Library pages and their place in the IA.
- ADR: link stewardship (operator first, the link checker, the Library).
- BA-06 is updated to point at the manifests for the record shapes it
  describes.

## Links

- BA-06 Provenance and content pipeline; BA-04 §10.3 (licences)
- RFC-004 (content model: verification status, correction history)
- Orrery: ADR-046 (image sourcing), ADR-047 (provenance), ADR-051 (link
  provenance), `scripts/license-allowlist.ts`, `scripts/IMAGE-PIPELINE.md`
- The mockup: `web/mockup/vessels.html`, `credits.html`, `colophon.html`

## Changelog

- v0.3 · 2026-12-24 · The Library (§9): every outbound link registered, operator first, checked offline, listed on a footer page, after Orrery's ADR-051 and `/library`, at the owner's request.
- v0.2 · 2026-12-24 · Image variants (§7) and the gallery (§8) added after a study of Orrery's image pipeline, which makes only a 1:1 variant and has a minimal viewer.
- v0.1 · 2026-12-24 · Drafted from the owner's request to carry Orrery's
  provenance concepts into Bathys and to spec them before the real build.
