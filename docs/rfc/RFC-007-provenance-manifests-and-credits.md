# RFC-007 — Provenance manifests, the licence allowlist, and the Credits, Colophon and Library pages

> **Status** · Draft v0.14
> **TA anchor** · TA §contracts/curated-files · TA §contracts/curated-json · TA §contracts/dataset-snapshot · TA §components/rendered-assets · TA §constraints/every-fact-has-a-source · TA §constraints/rights-never-inferred · TA §constraints/no-provider-data-in-repo · TA §constraints/no-machine-made-text
> **Related** · BA-06 (the provenance principle and record shapes), BA-04 §10.3, ADR-004, ADR-007, ADR-008, PRD-007, RFC-004 (verification status), the mock-up's Credits, Colophon and Library pages
> **Closes into** · ADR-NNN (pending): provenance manifests and the build gate; ADR-NNN (pending): the Credits and Colophon pages
> **Closing slice** · Part 1, the static site
> **Why this is an RFC** · BA-06 says nothing is shown without a complete provenance record, but how the records are produced, checked and shown is open: generated from upstream metadata or written by hand, which licences pass, how a non-commercial record is marked and taken out again, and what fails the build.

## The question

BA-06 settles the principle: every image, text, dataset and model has
exactly one provenance record before it is used, and rights are read,
never inferred. It describes record shapes per category. It does not
settle the machinery. The catalogue pages now being drawn (Research
assets, then missions and organizations) bring in photographs, facts
and outbound links by the hundred, and the Globe and the feature
articles bring renders that Bathys makes itself. Each needs to reach a public
page that says where it came from, under what licence, and what was
changed.

Orrery, the owner's earlier project, solved the same problem for
spaceflight: one manifest per content type, each with a schema; a
licence allowlist that fails closed; credits generated from upstream
metadata rather than typed; a Credits page for reused material and a
Colophon for its own work, both in the footer. Bathys reuses those
concepts. It is a different project, with a different stack and two
differences that matter: Bathys shows pictures, models and records
licensed for non-commercial use (D16), which Orrery
refuses, and Bathys renders much of its
imagery itself from provider data it may not redistribute.

Below, D-numbers label the owner's decisions and O-numbers the open
questions.

The question is how Bathys produces, checks and publishes provenance,
in terms the real build can implement in whatever language it uses.

## What Part 1 builds

`/library`, `/credits` and `/colophon` are built (commit `e6fa94f`; TA §components/web-app). The pages are made at
build time from the content files by `web/src/lib/server/manifests.ts`; no manifest file, manifest schema, licence
allowlist, waiver, link checker or diff report exists.

`/library` lists every source that a content file cites, once by address, under the pages that cite it, grouped by the
source's `kind`. A source with no kind, or only the generic `source`, stands under "Unsorted", last. At commit
`2ef8a11` the content files cite 848 addresses, each with one or more of the eleven kinds the page names (§9), so none
stands there (counted from the files, not from a build). Nothing enforces this: the source schema takes any text as
`kind` and does not require one, and `scripts/content_check.py` does not look at it. Each link says "no check date
recorded". A release build lists no source of a piece it gives no page.

## Use cases

- A visitor sees a photograph of Okeanos Explorer on its Atlas card and
  wants to know who took it and whether they may reuse it.
- A visitor reads "found the first hydrothermal vents in 1977" on Alvin's
  card and wants the source.
- A visitor sees 103 hammerhead records on the Cocos map and wants to
  know which are sightings, which are eDNA, and under which licences.
- The owner adds a photo from the owner's own site and expects it credited
  by name, with no watermark (BA-06 §4.1).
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
4. Display-only rights (CC BY-NC pictures, videos, models and records,
   pictures that forbid derivatives, WDPA
   boundaries, EOX imagery as tiles) are a first-class case, not a waiver.
5. Bathys's own work (renders, diagrams, illustrations, writing, code) is
   listed on a Colophon with how each was made.
6. The rules are written so the real build, in any language, implements
   the same checks.

## Constraints

- **Rights are never inferred** (TA §constraints/rights-never-inferred):
  a licence is read on the provider's page and recorded with the clause.
- **No provider data in the repository**
  (TA §constraints/no-provider-data-in-repo): manifests hold metadata
  (titles, authors, licences, URLs), never the provider's data. A finished
  picture that Bathys rendered for a page is committed with its sources
  credited; tile sets and data grids never are (D56).
- **Ours committed, others fetched** (D24): our own drawings, renders and
  the owner's photographs are committed after their rights are checked; other
  people's pictures are fetched from their recorded source, checked against a
  stored checksum and kept beside the repository.
- **No claims from a model** (TA §constraints/no-machine-made-text):
  drafted and translated text is allowed (ADR-002), and each records how
  it was made, in its provenance record and on the Colophon.
- **Every fact has a source** (TA §constraints/every-fact-has-a-source):
  one source of any kind is enough, Wikipedia included; a primary source
  is preferred; nothing added to the mock-up is dropped, so an item still
  unsourced is given a source (D11).
- **Curated JSON in the web repo is the source of truth for asset
  provenance** (TA §contracts/curated-json, BA-06 §2); dataset,
  observation and event provenance live in the platform.
- **Owner photography**: credit line in caption and metadata, no
  watermark, all rights reserved by the photographer and shown with the
  photographer's permission, for Bathys only (BA-06 §4.1, D202).
- **CC BY-SA photographs are shown unmodified** (OQ-53).

## Proposed approach

### 1. One manifest per content type

What a person writes is the picture credit record, the graphics record
and the sources on an entry, with the fields of
TA §contracts/curated-files. The manifests below are what the build makes
from them and from the pages, for the Credits, Colophon and Library
pages to draw. In the mock-up, `scripts/mockup_provenance.py` writes
four of them (images, original work, links, sources) and the three pages
read nothing else.

Each manifest is a JSON file with a header (`schema_version`,
`generated_at`, `generator`, `commit`) and an `entries` array, validated
against a JSON Schema kept next to it. `generated_at` is the time of the
commit, not of the run, so two builds of one commit write the same file.

| Manifest | One entry per | Lives in | Fed by |
|---|---|---|---|
| `images.json` | shipped image file, crops bundled by upstream id | web repo | the picture credit records, which the fetcher fills from upstream metadata |
| `texts.json` | reused or paraphrased text, and each cited fact | web repo | hand-written entries, checked |
| `links.json` | outbound link shown on a page, listed on the Library page | web repo | the page data, classified by host, checked offline |
| `records.json` | a record set shown on a map (OBIS, Argo, wrecks) | web repo, generated | the dataset snapshot |
| `sources.json` | a source masthead: name, kind, URL, licence summary, optional logo | web repo | hand-written |
| `original-work.json` | a piece of Bathys's own work | web repo | the build scripts that make it |
| `audio.json` | a narrated episode (RFC-008); none in V1 (D18) | web repo | the audio build |
| `waivers.json` | a reviewed exception | web repo | hand-written, reviewed |

An image entry carries what its picture credit record holds
(TA §contracts/curated-files) and what the build adds: `source_type`
(commons, agency archive, owner, direct, derived), `licence_rationale`,
`display_only` (true when the licence allows showing but not reuse by
others, see §3), `non_commercial` (§3), `modifications` (re-encoded,
cropped to a ratio, never colour-graded for CC BY-SA), `no_derivatives`
(§3), `used_on` (pages
and Atlas ids), `fetched_at`, and the upstream id that bundles crops. A
text entry carries `location` (page and field), `relationship` (original,
paraphrased, quoted, translated), `snippet`, `source_url`, `publisher`,
`licence`, and for a fact, its `verification` status (shared with
RFC-004).

Dataset credits are not typed. `datasets.json`
(TA §contracts/dataset-snapshot) is exported from the platform's `ocean`
tables by the extension's export command
(TA §components/ocean-extension), run before the build by whoever updates
the credits, not by the build. Its output is committed (proposed,
RFC-016), and the build reads the committed file. D24 is about pictures and
does not decide where this file lives. Credits, the Sources and credits
page and `records.json` take title, licence and credit line from it. The
freshness that page shows comes from route 21 when the site runs; where the route does not answer it shows none,
and no date of the file (TA §contracts/dataset-snapshot).

### 2. Where pictures come from

The owner is asked for photographs before any search (ADR-007). Then
several candidates are collected, from more than one source: the
operator's own public-domain or openly licensed archive (NOAA Ocean
Exploration, NOAA Photo Library), institutional archives and Wikimedia
Commons. The score of ADR-007 chooses among them, not the order they
were found in. Each entry records `source_type`, so a drift toward one
source shows in the counts. Sources whose terms forbid reuse are listed
as excluded with the reason (OceanX: personal use only; Ocean Exploration
Trust: all rights reserved), and their pages are linked, not copied.

### 3. The licence allowlist, with display-only rights

The allowlist is a written list; each entry has an id, a display name, a
licence URL, a rationale, `attribution_required`, `share_alike`, and
`scope`: `reuse` or `display`.

- **Reuse**: public domain (US government works, PD-old, CC0), CC BY 1.0
  to 4.0, CC BY-SA 1.0 to 4.0 (shown unmodified).
- **Display**: the owner's photographs, all rights reserved (D202);
  licences for non-commercial use only, for pictures, videos,
  models and records (D16, D48); licences that forbid derivatives, for
  pictures and videos (D48); NOAA Ocean Exploration's published
  photogrammetry models, which state no licence, on the owner's decision
  that they are usable for this non-commercial work, credited to their
  creators, until NOAA is asked (BA-04 §19); WDPA boundaries, drawn into
  map tiles and never passed on as shapes (D15); EOX
  Sentinel-2 cloudless as part of our tiles. A display entry is shown
  with its licence on the credit line and never offered for download or
  in a reuse kit.
- **Refused**: no-derivatives licences for anything Bathys tiles, or alters
  beyond the crop and resize of a picture (§7), "all rights reserved", "courtesy of" without a licence, and any string
  the normaliser cannot map. Refusal is by omission: what is not on the
  list fails.

**The non-commercial mark.** Bathys carries no advertising and charges
nothing. Every picture, model and record set shown under a
non-commercial term is recorded as such, so that all of them can be
removed in one pass if Bathys ever takes money (D16). The
mark is derived from the licence id, or set by hand where the basis is a
decision and not a licence. The licence stands on the credit line under
the picture, in the gallery and on Credits. One command lists every
marked item and where it is used, and one build switch leaves them all
out; an entry that loses its hero falls back to its next picture at the
bar (ADR-007).

**Non-commercial videos, and pictures that forbid derivatives (D48).** The
owner's decision: both are shown like any other, and a crop for layout is
treated as display. This is the owner's reading for Bathys and not a reading
of any licence's text. So that they can be found and removed in one pass, each
such item records its normalised `licence_id`, its licence address, author or
credit, source page and every place it is used. Two marks are derived from the
licence id: `non_commercial` and `no_derivatives`; an item can carry both. A
picture carries them in `images.json`. A video is an embed and not a shipped
file, so the same command reads the video records on the entries
(TA §contracts/curated-files), poster included. The command lists either mark
or both, and the build switch leaves out what it lists.

A waiver (`waivers.json`) names the licence, a scope (one path or a
folder), a justification, a reviewer and an expiry. Extending the
allowlist with a rationale is preferred to waiving.

### 4. Staging, then approval

A fetch command, run before the build and never by it, writes to a staging
folder outside the shipped tree. A reviewer approves images on a review
page; approval writes an approved list. The approved files by others are then
kept beside the repository, and each one's checksum is stored in its credit
record (TA §contracts/curated-files); a later fetch is checked against it. Our
own drawings, renders and the owner's photographs are committed after their
rights are checked (D24). The manifest is
the intersection of what is on disk, what is approved and what has a
passing licence, so a staged image is never credited and a shipped image
never loses its credit.

### 5. The build gate

**The build of a commit makes no network call and gives the same output
each time** (TA §constraints/hermetic-build;
[RFC-015](RFC-015-web-application.md) §8 and
[RFC-013](RFC-013-translation-at-build-time.md) §3). Pictures,
translations and `datasets.json` are brought by commands run before it.

The build fails when:

- a manifest does not validate against its schema;
- an entry's licence is neither allowed nor waived, or a waiver had
  expired at the time of the commit;
- a manifest entry names a file that is not on disk, or a shipped image
  file has no manifest entry;
- a fetched picture differs from the checksum in its credit record (D24);
- two entries name the same file, or two files are the same image
  (perceptual hash);
- a link's host cannot be classified to a source in `sources.json`;
- an entry has a fact with no source (TA §constraints/every-fact-has-a-source).
  The failure names the entry, and it is mended with a source, not by
  dropping what was added to the mock-up;
- a served provenance record of a drawing carries an image model, a job id,
  the name of a product, its written brief, its check note or its checker
  (§6).

Each run writes a diff report (credits added, removed, changed) for the
reviewer, and lists the facts whose only source is an encyclopedia, where
a primary source is preferred. The same checks run before a push and in CI.
A check outside the build warns of waivers that have since expired.

### 6. Credits, Colophon, Sources and credits

- **Library** (footer, `/library`): every source we link to, grouped by kind,
  without the audit's codes (D47; §9).
- **Credits** (footer, `/credits`): pictures and datasets, each with its
  licence and credit line (D47). Pictures are grouped by source, each source
  with its masthead and licence summary, then its images
  (thumbnail, title, author, licence, what was changed, where it is
  used). Photos bundled across crops and pages. Datasets come from
  `datasets.json`. One line
  at the top: use of an agency's or institution's imagery does not imply
  endorsement; trademarks belong to their owners.
- **Colophon** (footer, `/colophon`): Bathys's own work, by section:
  renders of the globe and the seafloor (with the data each uses), maps
  and profiles, diagrams, illustrations, the owner's photographs, writing
  (by whom), code and fonts (with their licences, from a dependency bill
  of materials).
- **Sources and credits** (`/data`, IA §surfaces): stays the page for
  data sources: each dataset with its licence, credit and a link to the
  provider's own download. It carries no error-report link or form in V1
  (D9).

D47 names pictures and datasets. Where the credit of a reused or quoted text
is shown is not settled by it (question 5).

**What is said of a generated drawing** (D12, D49; ADR-008). A
caption says "Bathys illustration" and what it was checked against, never
that it is generated. The Colophon says once per section that the
illustrations are generated from written briefs and checked against
references, without naming a product. It prints no brief.

The record of a drawing that the site serves holds the file, aspect, style,
date, name, scientific name, look, labels, note, length, the generic word for
the tool, what was changed (`modifications`, from the house-graphics recipe;
no served record has it yet), and what it was checked against (TA
§contracts/curated-files). The
brief, the check note, the checker, the model and the job are in the record
beside the recipe and are never served (D12, D49).

### 7. Image variants

Every image is a file named by its picture id
(TA §contracts/curated-files) and is served as derived variants named
beside it, so a variant is found by its name alone:
`{id}.{ratio}.{width}.{format}`, for example `alvin.4x3.640.avif`. The
pipeline makes a variant only for a placement that uses it (Orrery made
4:3 and 16:9 crops and retired them unused):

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
around the `focal` point of the picture's credit record, which the
scoring model proposes and a person approves (ADR-007). Every byte written as an image goes through one encoder,
never trusted as fetched. Variants are recorded in the image entry's
`modifications` (cropped to a ratio, resized, re-encoded) and bundled
under the original on the Credits page. CC BY-SA images are cropped and
resized only, never colour-graded (OQ-53), and the same holds for a picture
that forbids derivatives (D48). A size budget per page fails
the build when the images a first screen loads exceed it on a phone.

### 8. The gallery

Clicking any image opens the gallery of its entry: the image at full
size with its credit line (title, author, licence, what was changed),
a counter ("3 of 5"), a thumbnail strip, arrows and swipe to move,
pinch and double-tap to zoom, Esc or a swipe down to close, focus kept
inside while it is open, motion cut under reduced motion. A gallery holds
five items at most, one of them at most a video (ADR-007); a video has a
poster, a credit and a licence like a picture, and its player loads when
the reader chooses it. The open picture is in the address of the
catalogue or entry (IA §url-structure: `/atlas/asset/alvin?img=3`) so it
can be shared, and the next image is preloaded. Orrery's viewer shows one
image and its credit and closes on a click; the rest is new in Bathys.

### 9. The Library: every link we send people to

Bathys points readers to the original as much as it can: the operator's
own page for a ship, the agency's page for NOAA, the dataset's landing
page, the paper. Every outbound link shown anywhere is an entry in
`links.json` and is listed on a public **Library** page in the footer,
next to Credits. The page groups every source by kind, and every link is
sorted into its source and kind before V1: none ships as unclassified (D47).
Under a source the newest checked comes first. A link entry
carries `id`, `entry` (the Atlas id or page it appears on), `url`,
`label`, `source` (a masthead in `sources.json`), `kind` (as the content files have it:
`agency`, `institute`, `interview`, `museum`, `operator`, `paper`, `participant`, `partner`, `pointer`,
`press`, `programme` or `report`),
`tier` (intro, core, deep), `language` and `last_checked`. The tier and the
checker's answer are the audit's codes: they stay in the file and its report
and are not printed on the page (D47).

- **Operator first**: the first link on an entry is its operator's own
  page; where the operator publishes in its own language, that link is
  added too. A primary source is preferred; where an encyclopedia is the
  only source there is, it stands (D11).
- **Under every link** a short credit: source and language. The day a link was checked stays in the record.
- **Normalised**: tracking parameters and mobile prefixes are stripped
  before a link is stored.
- **Checked offline**: a link checker probes every link outside the build,
  records redirects, certificate errors and slow answers, and writes a
  report; an intro or core link that answered with an error fails the
  build, a deep link warns. The checker is a command of its own, and the
  build reads its committed report (§5).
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
  by the owner's decision to show them, marked and recorded (D16).
  The display scope keeps them out of anything offered for reuse.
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
- Taking the non-commercial items out in one pass leaves some entries
  with a weaker picture or none.
- Perceptual-hash checks cost build time; they run on changed images only.

## Open questions

1. Whether the colophon's renders are credited per tile set or per
   picture on a page (the Map uses renders are pictures; the Globe is a
   tile set).
2. Whether facts on Atlas cards are text entries in `texts.json` or
   fields of the curated entry with a source (overlaps RFC-004's
   verification status and correction history). A reader sees no date
   of checking and no list of corrections.
3. Where the review page for staged images lives (a dev-only route, as
   in Orrery, or a pull-request comment).
4. Whether the Colophon names the language model that drafted text.
5. Where the credit of a reused or quoted text is shown, since D47 gives
   Credits pictures and datasets (no register number).

## Closing evidence

At the gate of Part 1, the static site: the
manifests and schemas exist; the build fails on a planted image with no
record, a planted NC image in a reuse kit, a planted unknown licence, a
planted fact with no source and a planted model name and brief in a served
drawing record; two builds of one commit give the same output with no network call;
the removal pass lists a planted NC picture, NC video and no-derivatives
picture and builds without
them; `/library` renders grouped by kind with no unclassified link; `/credits`
and `/colophon` render from the manifests; the diff report
shows the additions. The mock-up's version of both pages (below) is the
visual reference, not the evidence.

## How this closes

- ADR: provenance manifests, schemas, the allowlist with reuse and
  display scopes, and the build gate.
- ADR: the Credits, Colophon and Library pages and their place in the IA.
- ADR: link stewardship (operator first, the link checker, the Library).
- BA-06 is updated to point at the manifests for the record shapes it
  describes.

## Links

- BA-06 Provenance and content pipeline; BA-04 §10.3 (licences)
- ADR-007 (how a picture is chosen), ADR-008 (house styles), PRD-007
- RFC-004 (content model: verification status, correction history)
- Orrery: ADR-046 (image sourcing), ADR-047 (provenance), ADR-051 (link
  provenance), `scripts/license-allowlist.ts`, `scripts/IMAGE-PIPELINE.md`
- The mock-up: `web/mockup/vessels.html`, `credits.html`,
  `colophon.html`, `library.html`; `scripts/mockup_provenance.py`

## Changelog

- v0.14 · 2026-12-31 · No page says when an entry or a link was checked (owner).
- v0.13 · 2026-12-26 · The owner's photographs are all rights reserved: display only, not reuse (D202).
- v0.12 · 2026-12-26 · A twelfth kind, `press`, for a news agency's report (first used by the Raja Ampat entry).
- v0.11 · 2026-12-26 · Every cited source has a kind, so none is unsorted; §9 names the content's eleven kinds; the
  Sources page shows no date of the snapshot in place of route 21.
- v0.10 · 2026-12-26 · What Part 1 builds of the three pages and what of the machinery does not exist; 572 of 841
  cited sources have no kind. Not closed.
- v0.9 · 2026-12-25 · Consolidation: the served record of a drawing lists
  `modifications`, as the house-graphics recipe and TA have it.
- v0.8 · 2026-12-25 · The served record of a drawing and the record beside the
  recipe stated field by field, as TA has them; the gate also refuses a served
  checker (D12, D49).
- v0.7 · 2026-12-25 · The Library groups every source by kind, sorted before
  V1, without the audit's codes, and Credits lists pictures and datasets
  (D47, closes O64); non-commercial videos and pictures that forbid
  derivatives shown like any other, with what is recorded to remove them
  (D48, closes O70); the Colophon speaks once per section and no brief is
  served (D49, closes O71); finished renders committed, tiles and grids never
  (D56); no list of corrections (D42).
- v0.6 · 2026-12-25 · Our pictures committed after a rights check; others
  fetched, checked against a stored checksum and kept beside the repository
  (D24, closes O93).
- v0.5 · 2026-12-24 · The hermetic build stated and its dated checks tied to
  the commit; one account of `datasets.json`; the fetch command and O93; the
  served drawing record checked against D12; D9, D11, D15, D16 and D18
  cited; O53, O64, O70 and O71 named; closes at Part 1 (D20).
- v0.4 · 2026-12-24 · Brought to the owner's decisions and the revised references: non-commercial pictures and models shown, marked and removable in one pass; the served drawing record names no image model or tool; one source of any kind is enough and nothing is dropped; no error report in V1; authored record fields cited from TA §contracts/curated-files; dataset credits from the build-time snapshot; picture names, focal point and gallery address as ADR-007 and IA have them; an audio manifest listed.
- v0.3 · 2026-12-24 · The Library (§9): every outbound link registered, operator first, checked offline, listed on a footer page, after Orrery's ADR-051 and `/library`, at the owner's request.
- v0.2 · 2026-12-24 · Image variants (§7) and the gallery (§8) added after a study of Orrery's image pipeline, which makes only a 1:1 variant and has a minimal viewer.
- v0.1 · 2026-12-24 · Drafted from the owner's request to carry Orrery's
  provenance concepts into Bathys and to spec them before the real build.
