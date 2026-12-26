# Bathys — Provenance & Content Pipeline

## BA-06 · Provenance & Content Pipeline

> v0.5 · Draft · December 2026
> What changed in v0.5 (2026-12-26): the owner's photographs are all rights reserved (D202).
>
> The audit process for every asset, dataset, observation and event that
> enters Bathys. Nothing is shown without a complete provenance record.
> Binding input: scope v0.4 (`docs/wip/2026-12-22-scope-v0.4.md`).
> What changed in v0.4: the source document record, the claim record and
> the "grounded" rule for extracted text are removed (§3.6 to §3.8),
> with the machine-generated label, model and prompt versions, and the
> checklist and gate rows that went with them. Bathys has no text corpus
> and no machine-made claims. `correction_history` and event
> verification status are kept and now live in §3.11. Section numbers
> are stable.
> Owner decision, 2026-12-23: Bathys is not an API hub and redistributes
> no provider data. The `redistribution` field now says what may be
> shown and the credit required; dataset releases are removed (§4.2).
> Earlier changes (v0.3): platform-held observation evidence, event
> verification status, redistribution rules for open data, visible
> corrections. `tabs_used` is now `surfaces_used` (BA-02 §6 ids).

---

## 1. The Provenance Principle

Bathys makes a specific claim: every number traces back to a paper or
a dataset version, every image traces back to a photographer, every
event traces back to the data that produced it, and every dataset
traces back to its source with its licence. Papers are cited sources
only; Bathys does not ingest them as content. The Credits page and the
evidence drawer are the public face of that claim. This document is the
process that makes it true.

The provenance pipeline runs before the build pipeline. An asset,
dataset or event without a complete provenance record does not enter the build.
This is the mechanism that keeps the Credits page and the evidence
drawer honest.

**The five rules:**

1. Every asset, dataset, observation series and event has
   exactly one provenance record before it is used.
2. A record is complete when all required fields are filled. Partial
   records block admission.
3. The record is the source of truth. The Credits page and the evidence
   drawer render from it. If something appears there, its record exists.
   If no record exists, the item is not in the build or the app API.
4. Corrections are visible. A correction or retraction is recorded and
   shown wherever the record appears (§3.11).
5. Open access is not permission to show. What Bathys may show, and
   the credit it must give, is decided by the record's redistribution
   field (§4.2). Bathys redistributes no provider data (owner,
   2026-12-23).

---

## 2. Content Categories and Where Records Live

Ten record types enter Bathys (model and data story method records included). The first five are unchanged
from v0.2 and stay as files in the web app (`web/` in the public
`chipi/bathys` repo). Dataset entries (v0.2's scientific datasets) move
to the platform. Observation evidence is new in v0.3; event records replace claims in v0.4
and live in the platform's database.

| Category | Volume | Record lives in | Primary risk |
|----------|--------|-----------------|-|
| **Owner photography** | Medium (~100–300 images) | web repo, `photography.json` | A credit line in caption and metadata on every image; no watermark (owner, 2026-12-23) |
| **Creative Commons photography** | High (~500–1000 images) | web repo, `photography.json` | SA licences restrict derivatives |
| **Institutional photography** | Low (~50–100 images) | web repo, `photography.json` | Cousteau Society TBD |
| **Algorithm implementations** | Low (~4 algorithms) | web repo, `algorithms.json` | Must cite source paper in code |
| **Curated content** | High (~200 expedition entries, ~2000 species cards) | web repo (source of truth); loaded into the platform by an import job (BA-04 §13.4) | Original writing required, no copying |
| **Dataset catalogue entries** | Medium (~20 sources, more as BA-03 widens) | platform (authoritative); web repo `datasets.json` is generated from it | Attribution and redistribution terms vary |
| **Observation evidence** | One per series and processing version | platform | A number with no product version or processing version |
| **Event records** | Low to medium (heatwaves, bleaching alerts, storm tracks) | platform | An event with no input data or no stated method |
| **3D model and texture records** | Low to medium (§3.9) | web repo, `models.json` | A model with no source or licence |
| **Data story method records** | Low (one per data story and Pulse chart, §3.10) | web repo, with the story | A story with no stated method |

Two more record shapes are proposed in v0.4: the artefact record (§3.12) and the provenance of composite tiles (§3.13). Both are 🔶 PROPOSED.

**Which lives where, and why.** Asset provenance (images, algorithms,
institutions, people, papers, library) is curated by hand at build time,
changes rarely, and is reviewed in pull requests, so it stays as JSON in
the web repo. Dataset, observation-evidence and event
provenance are produced by ingestion and enrichment jobs on a schedule,
so the platform stores them next to the data they describe, and the web
app reads them through the platform API. The build-time credit JSON files
in the web repo and the platform records are two halves of one Credits
page: `datasets.json` is not hand-edited in v0.3, it is generated from the
platform's dataset records (owner, 2026-12-23; OQ-51 in BA-04 §21.4).

"The platform" is the intelligence platform Bathys builds on: the public
`podcast_scraper` repo (the name is changing). Ocean record types are added by the `ocean` extension. No schema, route or identifier below carries the repo name.

---

## 3. The Provenance Records

### 3.1 Photography record schema (web repo)

Every image has exactly one record in `/src/data/credits/photography.json`.

```json
{
  "id": "string — unique ID",
  "filename": "string — processed filename in CDN",
  "original_filename": "string",
  "source_url": "string",
  "photographer": "string — full name",
  "photographer_url": "string",
  "institution": "string | null",
  "title": "string | null",
  "date_taken": "string | null",
  "date_obtained": "string — YYYY-MM-DD",
  "license": "owner | CC0 | CC-BY | CC-BY-SA | CC-BY-NC | CC-BY-ND | CC-BY-NC-SA | public-domain | institutional-educational | tbd",
  "license_url": "string | null",
  "source_page_url": "string",
  "attribution_required": "boolean",
  "share_alike_required": "boolean",
  "commercial_use_permitted": "boolean",
  "modifications_permitted": "boolean",
  "credit_line": "string — exact credit line for the UI",
  "surfaces_used": ["array of surface IDs: globe | pulse | stories | atlas | science | lab | data"],
  "audit_status": "pending | approved | rejected",
  "audit_notes": "string | null",
  "audit_date": "string | null"
}
```

**Example — owner photography:**

```json
{
  "id": "owner-malpelo-hammerhead-001",
  "filename": "malpelo-hammerhead-001.webp",
  "original_filename": "IMG_4521.CR2",
  "source_url": "owner-archive",
  "photographer": "[Owner full name]",
  "photographer_url": "[Owner photography website]",
  "institution": null,
  "title": "Scalloped hammerhead school, Malpelo",
  "date_taken": "2023-03",
  "date_obtained": "2026-05-14",
  "license": "owner",
  "license_url": "https://creativecommons.org/licenses/by/4.0/",
  "source_page_url": "owner-archive",
  "attribution_required": true,
  "share_alike_required": false,
  "commercial_use_permitted": true,
  "modifications_permitted": true,
  "credit_line": "© [Owner name] — [Owner website]",
  "surfaces_used": ["atlas", "lab"],
  "audit_status": "approved",
  "audit_notes": null,
  "audit_date": "2026-05-14"
}
```

**Example — Creative Commons photography:**

```json
{
  "id": "mbari-anglerfish-biolum-001",
  "filename": "anglerfish-biolum-001.webp",
  "original_filename": "anglerfish_2847.jpg",
  "source_url": "https://mbari.org/product/anglerfish-bioluminescence/",
  "photographer": "MBARI",
  "photographer_url": "https://mbari.org",
  "institution": "MBARI",
  "title": "Melanocetus johnsonii bioluminescent lure",
  "date_taken": "2021",
  "date_obtained": "2026-05-20",
  "license": "CC-BY",
  "license_url": "https://creativecommons.org/licenses/by/4.0/",
  "source_page_url": "https://mbari.org/product/anglerfish-bioluminescence/",
  "attribution_required": true,
  "share_alike_required": false,
  "commercial_use_permitted": true,
  "modifications_permitted": true,
  "credit_line": "MBARI — CC BY 4.0",
  "surfaces_used": ["atlas"],
  "audit_status": "approved",
  "audit_notes": null,
  "audit_date": "2026-05-20"
}
```

### 3.2 Dataset record schema (platform; exported to the web repo)

One record per dataset (a data product, not one downloaded file). The
platform holds the authoritative record. The web repo's `datasets.json`
is generated from it for the Credits page.

```json
{
  "id": "string",
  "name": "string",
  "provider": "string",
  "provider_url": "string",
  "description": "string",
  "access_url": "string",
  "license": "string — as stated by the provider",
  "license_url": "string | null",
  "attribution_required": "boolean",
  "attribution_text": "string",
  "doi": "string | null — the dataset's DOI, when it has one",
  "citation_text": "string | null — the provider's recommended citation, with the access date",
  "version_or_date": "string",
  "refresh_cadence": "BA-03 §0.1 cadence values, e.g. hourly | daily | weekly | monthly | quarterly | annual | event-driven | on-demand | static",
  "ingest_mode": "platform-job | platform-on-demand | build-time",
  "redistribution": "yes | conditional | no | to-verify",
  "redistribution_basis": "string | null — the clause or page that was read, with the credit required; null while to-verify",
  "bathys_usage": "string",
  "surfaces_used": ["array of surface IDs"],
  "audit_status": "pending | approved",
  "audit_date": "string | null"
}
```

`doi` and `citation_text` let the Credits page and the evidence drawer produce a citation for any value (requirement R4 in
`docs/wip/2026-12-23-platform-data-types-requirements.md`). `redistribution` is "to-verify" until a person has read the provider's
terms and recorded the clause in `redistribution_basis`. It is never
inferred from the licence name. `ingest_mode` and `redistribution` are
the BA-03 catalogue fields. Since 2026-12-23 `redistribution` records
what may be shown and the credit required, not what may be exported
(owner, 2026-12-23).

### 3.3 Algorithm record schema (web repo)

```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "primary_source": {
    "citation": "string",
    "doi": "string | null",
    "url": "string | null"
  },
  "secondary_sources": ["array of citations"],
  "license": "public-domain",
  "implementation_file": "string",
  "coefficient_source": "string",
  "unit_test_file": "string",
  "test_validation_source": "string",
  "audit_status": "pending | approved",
  "audit_date": "string | null"
}
```

### 3.4 Institution record schema (web repo)

```json
{
  "id": "string",
  "name": "string",
  "abbreviation": "string | null",
  "url": "string",
  "country": "string",
  "description": "string",
  "contribution_to_bathys": "string",
  "datasets_provided": ["array of dataset IDs"],
  "photography_provided": ["array of photography IDs"],
  "licensing_contact": "string | null",
  "licensing_status": "open | educational-use | enquiry-required | tbd | declined",
  "licensing_notes": "string | null",
  "audit_status": "pending | approved",
  "audit_date": "string | null"
}
```

### 3.5 Observation evidence record (the `ocean` extension tables; platform kind later)

An observation evidence record says exactly which numbers an event or a
chart rests on.

**Platform status.** The platform has no equivalent today. Its evidence
contract (ontology v3, "The evidence contract") requires `item_id`,
`document_ref`, `variant` and a character range on every span, and the
ontology declares no observation node. The `ocean` extension therefore stores these
records in its own tables through `Extension.database` (a `DbModule` with its own Alembic history, ADR-172; proven by prototype 02), and
this schema is a PROPOSED design, not a platform contract (BA-04
§13.4, "extension first"). The platform RFC on non-text content types
(requested 2026-12-23) comes first, with the extension tables as the
bridge; an ocean-neutral platform ADR then proposes an `Observation` kind and
evidence by dataset, variable, time and area.

```json
{
  "id": "string",
  "dataset_id": "string — dataset record (§3.2)",
  "product_version": "string — e.g. the provider's stated version",
  "variable": "string — e.g. sea_surface_temperature_anomaly",
  "climatology": "string | null — named baseline for anomalies; null for raw values",
  "product_state": "preliminary | final — e.g. OISST preliminary files are replaced by final ones about two weeks later (BA-04 §14.3.1)",
  "time_start": "string — ISO 8601",
  "time_end": "string — ISO 8601; equal to time_start for a single time",
  "area": {
    "kind": "region-id | bbox | point | polygon",
    "region_id": "string | null",
    "geometry": "GeoJSON | null"
  },
  "unit": "string",
  "processing_version": "string — version of the code and parameters that produced the value or aggregate",
  "raw_file": {
    "uri": "string — immutable stored raw file",
    "sha256": "string — checksum of the raw file",
    "fetched_at": "string — ISO 8601"
  },
  "derived_from": ["array of observation evidence IDs, empty for a direct reading"],
  "audit_status": "pending | approved"
}
```

### 3.6 Source document record

Removed in v0.4. Bathys does not store source documents.

### 3.7 Claim record

Removed in v0.4. Bathys has no machine-made claims. `correction_history`
moved to §3.11, and event verification status to §3.11.

### 3.8 Grounding of claims

Removed in v0.4, with the claim record.

### 3.9 3D model and texture record schema (web repo)

Every model and every model texture has one record in
`/src/data/credits/models.json` (BA-04 §19). Data textures rendered
by the platform are covered by their dataset and observation records
instead.

```json
{
  "id": "string",
  "subject": "string — Atlas object id the model depicts",
  "kind": "built | photogrammetry | institutional | community | procedural",
  "author": "string — modeller, institution or 'owner'",
  "source_url": "string | null",
  "reference_material": ["array of photography, drawing or plan ids or citations the model was built from"],
  "capture": { "site": "string", "date": "string", "photo_count": "number", "engine": "string — e.g. Recce, with version" } ,
  "license": "owner | CC0 | CC-BY | CC-BY-SA | CC-BY-NC | public-domain | institutional | tbd",
  "license_url": "string | null",
  "modifications_permitted": "boolean — optimisation, LODs and recolouring are modifications",
  "credit_line": "string",
  "accuracy_note": "string — what is exact, what is approximated or invented (hidden interiors, missing parts)",
  "files": { "light": "string", "full": "string", "bytes_light": "number", "bytes_full": "number" },
  "surfaces_used": ["array of surface ids"],
  "audit_status": "pending | approved | rejected",
  "audit_date": "string | null"
}
```

`capture` is set only for photogrammetry. `accuracy_note` is required:
a reconstruction of a hidden interior is shown labelled as such.

---

### 3.10 Data story method record (web repo)

Every data story and every Pulse chart has one record, kept with the
story's content and rendered as its method block (BA-05 §8).

```json
{
  "id": "story-reefs-burnt-before-2026-12",
  "what_it_shows": "…",
  "why_it_matters": "…",
  "how_it_was_made": "…",
  "thresholds": [
    { "name": "Alert Level 2", "value": 8, "unit": "degree heating weeks (°C-weeks)", "source": "provider" }
  ],
  "own_choices": ["half-degree grouping of reef pixels", "region names"],
  "robustness": [
    { "criterion": "source authority", "rating": "strong | moderate | weak", "reason": "…" }
  ],
  "caveats": ["…"],
  "not_claimed": ["…"],
  "sources": [
    { "dataset_record": "noaa-crw-dhw", "product": "…", "version": "3.1", "range": "2023–2025", "issued": null, "accessed": "2026-12-22" }
  ],
  "reviewed_by": "…",
  "reviewed_at": "2026-12-22",
  "correction_history": []
}
```

`thresholds[].source` is `provider` or `bathys`, so the page can say
which cut-offs are the provider's and which are Bathys's own.
`correction_history` has the shape in §3.11. Reader reports are not in V1 (owner, 2026-12-24, D9); when they
come, accepted ones land there. Curated entries in the web repo carry the same field.
`sources[]` point at dataset records (§3.2); the record adds the
product version, the date range or issue date used, and the access
date. The rendered citation follows the IPY-based form NOAA Coral Reef
Watch recommends (BA-03 §1.11): author, publication year with update
frequency, title with version, dates used, publisher, location or DOI,
access date.

### 3.11 Corrections on any record, and event status

**Corrections.** Any record that a reader can see (a data story, a
curated entry, an event, a dataset record) may carry a
`correction_history`. A correction or retraction updates the record,
appends an entry, and shows a notice on every page that shows the
record. A retracted record stays reachable with its retraction; it is
not silently replaced or deleted. Reader reports are not in V1 (owner,
2026-12-24, D9); when they come, accepted ones land here.

```json
"correction_history": [
  {
    "at": "string — ISO 8601",
    "kind": "correction | retraction | status-change",
    "previous": "string — prior text or status",
    "current": "string",
    "reason": "string",
    "by": "string — person, or the job name for an automated change"
  }
]
```

**Event status.** Every event (a marine heatwave, a bleaching alert, a
storm track, a protected-area or Red List change) is one record in the
`ocean` extension's tables, with its area and time span. Its evidence
depends on where it came from:

- An event **Bathys detects** holds the method and its version and the
  observation evidence records it was derived from (§3.5).
- An event **a provider publishes** (a Coral Reef Watch alert level, a
  storm in a track feed, a WDPA or Red List change) holds a record
  evidence: provider, record id, retrieval time and the checksum of the
  raw file (BA-04 §13.5, "Record").

It also holds `verification_status`, shown as a badge on every event
(operator, 2026-12-22):

- *confirmed*: an authoritative provider publishes the event itself (a
  Coral Reef Watch alert level; a storm in an authoritative track feed).
- *detected*: Bathys's own method found it in provider data; no provider
  publishes it as an event.
- *retracted*: the event was withdrawn, for example because its input
  data was revised.

`verification_status` and `correction_history` are not in the platform's
contracts. The `ocean` extension defines them first and proposes them to
the platform if the pattern generalises (BA-04 §13.4).

### 3.12 Artefact record (the `ocean` extension tables; platform kind later) 🔶 PROPOSED

An artefact is a file that belongs to an item: a raw provider file
(NetCDF, GeoTIFF) or a rendered output (a tile or texture). It is not a
text body. This is requirement R5 in
`docs/wip/2026-12-23-platform-data-types-requirements.md`.

```json
{
  "id": "string",
  "item_id": "string — the observation, place or event it belongs to",
  "kind": "raw | rendered",
  "path": "string — where the file is stored",
  "media_type": "string — e.g. application/x-netcdf, image/webp",
  "size_bytes": "integer",
  "sha256": "string — checksum of the stored bytes",
  "retention_class": "keep-forever | keep-while-current | rebuildable",
  "derived_from": ["array of artefact IDs, empty for a raw file"]
}
```

Deleting an item's derived outputs leaves its raw artefact. The raw
`raw_file` block in §3.5 points at an artefact.

### 3.13 Provenance of composite tiles 🔶 PROPOSED

One rendered tile can blend several sources. Prototype 01's land and sea
tiles blend GEBCO, EMODnet Bathymetry, NASA Blue Marble, Sentinel-2
cloudless 2016 (EOX) and OpenStreetMap land polygons. A composite tile has
one artefact record (§3.12) of kind `rendered`, whose `derived_from` is
not enough on its own. It also carries a list of its input datasets
(dataset records, §3.2), each with its credit line and conditions:

- the OpenStreetMap polygons are ODbL: the credit "© OpenStreetMap
  contributors" shows, only rasterized tiles are served, and the polygons
  or any vector derivative are not published (BA-03 §1.14);
- the Sentinel-2 cloudless 2016 imagery by EOX is CC BY 4.0, with its own
  credit line. EOX asks that the raw tiles are not redistributed as a
  standalone dataset, and composites only are served. EOX is asked
  before production use (BA-03 §1.13);
- the other inputs carry their own credit lines (BA-03 §1.1, §1.12,
  §1.13).

The composite is shown only with the credits of every input. Where one
input's terms limit what may be shown (BA-03 §0.1), the composite carries
the strictest input's conditions, or is not shown (§4.2).

## 4. The Licensing Decision Matrix

### 4.1 Images and display (unchanged from v0.2)

| License | Attribution | Commercial use | Modifications | Share-alike | Bathys verdict |
|---------|------------|----------------|---------------|-------------|----------------|
| **Owner** | Yes — credit line in caption and metadata; no watermark. All rights reserved by the photographer, shown with the photographer's permission, for Bathys only (D202) | Yes | Yes | No | ✅ Admitted |
| **CC0** | No (recommended) | Yes | Yes | No | ✅ Admitted freely |
| **Public domain** | No (recommended) | Yes | Yes | No | ✅ Admitted freely |
| **CC-BY** | Yes | Yes | Yes | No | ✅ Admitted |
| **CC-BY-SA** | Yes | Yes | Yes | Yes | ⚠️ Admitted — display without modification. Colour-register grading not permitted on these images. |
| **CC-BY-NC** | Yes | No | Yes | No | ✅ Admitted — Bathys is non-commercial; marked on the credit line and recorded for removal in one pass (D16) |
| **CC-BY-ND** | Yes | Yes | No | No | ⚠️ Admitted — no modifications. Resize and WebP conversion acceptable, no colour grading. |
| **CC-BY-NC-SA** | Yes | No | Yes | Yes | ✅ Admitted — non-commercial |
| **Institutional educational** | Yes — per terms | No | Per terms | Per terms | ⚠️ Only after written confirmation |
| **TBD** | — | — | — | — | ❌ Not admitted until resolved |

**CC-BY-SA special note (decided, owner, 2026-12-23, OQ-53):** CC-BY-SA photos are shown unmodified, never colour-graded. Displaying one in Bathys does not make Bathys CC-BY-SA; the share-alike obligation applies to derivative works. Colour-register grading (tinting to the depth colours) would make a derivative that must also be CC-BY-SA, so it is not applied. The depth tint applies only to Bathys's own and public-domain images (and CC-BY images, whose terms allow it).

### 4.2 Showing and crediting (changed 2026-12-23)

Bathys is not an API hub (owner, 2026-12-23). It redistributes no
provider data: no dataset releases, no downloads, no public data API.
The `redistribution` field on the dataset record (§3.2) keeps its
name and now says what Bathys may SHOW (on a page, a chart or the
globe) and the credit it must give.

| `redistribution` | Meaning | Showing |
|------------------|---------|---------|
| **yes** | The provider's terms were read and permit showing; the clause and the credit are in `redistribution_basis` | May be shown, with the credit the terms require |
| **conditional** | The terms permit showing under conditions (non-commercial, share-alike, per dataset, per image), recorded in `redistribution_basis` | Shown only while every condition holds; otherwise not shown |
| **no** | The terms forbid showing, or the source is kept for analysis only | Not shown. A link to the provider may still be given |
| **to-verify** | Terms not yet read | Not shown, same as **no**, until resolved |

- "Open access", "free to download" and "publicly available" do not make
  a source `yes`.
- A derived value (a regional anomaly series) takes the most restrictive
  `redistribution` of the datasets it derives from.
- Share-alike and non-commercial terms are recorded in
  `redistribution_basis`; where Bathys cannot honour them, it does not
  show the source.
- The Sources and credits page lists each source with its licence, its
  credit and a link to the provider's own download. It serves no data.
- Protected-area shapes (WDPA) are shown on the globe only; Schmidt
  Ocean Institute material is link only (owner, 2026-12-23; BA-03
  §2.1, §4.4.2).

---

## 5. The Cousteau Society Licensing Tracker

| Item | Status | Notes |
|------|--------|-------|
| Calypso deck and interior photography | TBD | Enquiry not yet sent |
| Conshelf II photographs — Sha'ab Rumi | TBD | Enquiry not yet sent |
| SP-350 Denise operational imagery | TBD | Enquiry not yet sent |
| Film stills from The Silent World | Separate rights | Les Requins Associés — different pathway |
| Film stills from World Without Sun | Separate rights | Different pathway |
| Cousteau portrait photography | TBD | Enquiry not yet sent |

**Action plan:**

Decided (owner, 2026-12-23, OQ-03): public-domain and openly licensed
Cousteau material first; the formal request goes to the Cousteau Society
once Bathys can be shown; no film stills until rights are granted.

1. Build the Cousteau story collection (Stories surface) with public domain fallback content first
2. Draft formal request: educational, non-commercial, full attribution
3. Send to cousteau.org and Ocean Futures Society in parallel, once Bathys can be shown
4. If approved: replace fallback images, update photography records
5. If declined: document decision, maintain fallback permanently

**Fallback content if licensing fails:**

- Wikimedia Commons historical Cousteau photographs (CC-BY or public domain)
- NOAA archival Conshelf II photographs (public domain)
- Own illustrations (Calypso cutaway, SP-350 profile) are original work — fully clear
- Published book cover imagery: NOT usable without separate rights

---

## 6. The Content Audit Checklists

### For every image

```text
□ Source URL documented and reachable
□ Photographer name confirmed (not "unknown")
□ License confirmed directly from source, not inferred
□ License URL documented
□ Attribution text composed and stored in credit_line
□ License implications understood per Section 4.1 matrix
□ share_alike_required correctly set
□ commercial_use_permitted correctly set (Bathys = non-commercial)
□ modifications_permitted correctly set
□ If modifications not permitted, image used unmodified
□ If owner photography: credit line in caption and metadata, linking to the website; no watermark
□ surfaces_used populated with every surface where image appears
□ Image processed through build pipeline (resized, WebP converted)
□ Image ID unique in photography.json
```

### For every dataset

```text
□ Dataset name and provider confirmed
□ Access URL working and documented
□ License confirmed from provider's own documentation
□ Attribution text confirmed from provider's requirements
□ Refresh cadence and ingest mode confirmed
□ Redistribution read from the provider's terms, clause recorded in
  redistribution_basis, or left as to-verify
□ Bathys usage description accurate
□ Registration/API key requirements documented in project secrets
□ Version or date of the product recorded
```

### For every algorithm

```text
□ Primary source paper cited with DOI
□ Coefficient tables cited to specific pages in source
□ Implementation file exists in /src/deco/
□ Unit tests exist in /src/deco/__tests__/
□ Unit tests validate against at least one published dive profile
□ Test validation source documented in algorithm record
```

### For every curated text entry

```text
□ Every specific claim traceable to a source
□ Source cited inline or in a notes field
□ Text is original writing — not copied from Wikipedia
□ If fact from Wikipedia, verified against a primary source
□ No image used without a corresponding photography record
```

### For every observation evidence record

```text
□ Dataset record exists and is approved
□ Product version taken from the provider, not assumed
□ Variable name and unit match the provider's metadata
□ Time range and area stated; area is a region id or geometry, not a place name
□ Climatology named for every anomaly, with its reference period
□ Processing version recorded and matches the deployed code
□ Raw file stored immutably; sha256 recomputed and equal to the record
□ For a derived value: derived_from lists every input record
□ The value can be rebuilt from the raw file by the recorded processing version
```

### For every source document

Removed in v0.4.

### For every 3D model

```text
□ Subject is an Atlas object id
□ Licence confirmed from the source, not inferred
□ If modifications not permitted, no optimisation beyond lossless
□ Reference material listed for built models
□ Capture details recorded for photogrammetry
□ accuracy_note says what is approximated
□ Both LODs inside the BA-04 §19.2 budget
□ credit_line composed; model shows it in its viewer
```

### For every data story and Pulse chart

```text
□ Method record (§3.10) complete: all seven parts present
□ Every threshold stated as a number, marked provider or bathys
□ "What it's not" names at least one claim the chart does not make
□ Robustness rows written and reviewed by a person
□ Every source names product, version and date range or issue date
□ Reuse kit offers a citation, the chart image and a link, never data
□ No error-report link in V1 (D9)
```

### For every event

```text
□ Detected: method and method version recorded, and derived_from lists
  every observation evidence record used
□ Confirmed: a record evidence names the provider, record id, retrieval
  time and raw-file checksum
□ Area and time span stated; area is a region id or geometry
□ verification_status set; confirmed names the authoritative provider
□ Corrections and retractions appended to correction_history and shown
```

---

## 7. The Build and Pipeline Specification

Two gate sets run: the build-time gate in the web repo (as in v0.2,
extended) and pipeline gates in the platform and the `ocean` extension.

### 7.1 Build-time gate (web repo)

Provenance validation CI gate runs before the build. Assets with
`audit_status: pending` or `audit_status: rejected` are excluded.

```text
scripts/pipeline/
  ├── images.ts         — image processing pipeline
  ├── validate.ts       — provenance validation (CI gate)
  ├── credits.ts        — credits page generation from JSON and platform export
  └── audit-report.ts   — full audit report output
```

#### Image processing steps

For each image with `audit_status: approved`:

1. **Validate** — confirm source file exists, record complete
2. **Resize** — four responsive variants: 400px, 800px, 1200px, 2400px
3. **Convert** — WebP and AVIF, JPEG fallback
4. **Compress** — quality 85 WebP, 80 JPEG
5. **Credit** — write the credit line into the caption data and the
   image metadata. No watermark on any image (owner, 2026-12-23);
   owner photography links to the owner's website in the UI.
6. **Hash** — content-addressed filename: `{id}-{size}-{hash}.webp`
7. **Write metadata** — update record with processed filenames
8. **Output** — write to the CDN output directory; Cloudflare serves it (BA-04 §4.3)

#### Provenance validation checks

```bash
# No images with audit_status pending
jq '[.[] | select(.audit_status == "pending")] | length' src/data/credits/photography.json
# (should return 0)

# No images without credit_line
jq '[.[] | select(.credit_line == "" or .credit_line == null)] | length' src/data/credits/photography.json
# (should return 0)

# No images without surfaces_used
jq '[.[] | select((.surfaces_used // []) | length == 0)] | length' src/data/credits/photography.json
# (should return 0)

# No datasets pending
jq '[.[] | select(.audit_status == "pending")] | length' src/data/credits/datasets.json
# (should return 0)

# No algorithms without unit test file
jq '[.[] | select(.unit_test_file == null)] | length' src/data/credits/algorithms.json
# (should return 0)
```

### 7.2 Pipeline and publication gates (platform and the `ocean` extension)

These gates run in the ingestion and enrichment jobs and again in the
stack tests (`stack/`) before a release. Each is a hard failure, not a
warning.

| Gate | Fails when | Runs |
|------|------------|------|
| **No event without evidence** | An event shown on any surface or returned by the app API has neither observation evidence nor record evidence; or is *detected* without a method version; or is *confirmed* without a record evidence naming the provider | Before publish; in API read path; stack test |
| **Evidence resolves** | An event or chart points at a missing observation evidence record, or at a file whose recomputed sha256 differs | Nightly and before release |
| **No source shown against its rights** | A page, chart or layer shows a dataset record whose `redistribution` is `no` or `to-verify`, or a derived series from one | Build-time gate |
| **Event status is set** | An event shown on Pulse has no `verification_status`, or *confirmed* without an authoritative provider named | Before publish |
| **Corrections are visible** | A record's `correction_history` has an entry the UI does not render | Stack test |
| **Method block complete** | A published data story or Pulse chart has no method record, or one missing a part, an unmarked threshold or an unversioned source | Build-time gate |
| **Rights fields present** | A dataset record lacks `redistribution` | Ingestion |

---

## 8. Folder Structure

```text
docs/provenance/
  ├── README.md              — summary + quick-start
  ├── AUDIT-LOG.md           — running log of audit decisions
  ├── COUSTEAU-TRACKER.md    — Cousteau Society licensing log
  ├── LICENSE-DECISIONS.md   — non-obvious license decisions
  ├── REDISTRIBUTION.md      — per-source show-and-credit decisions and the clause read
  └── SOURCES.md             — master list of all content sources

src/data/credits/            (web repo, hand-curated)
  ├── photography.json
  ├── algorithms.json
  ├── institutions.json
  ├── papers.json
  └── people.json

src/data/credits/generated/  (web repo, exported from the platform at build time; not edited by hand)
  └── datasets.json

src/data/library/
  ├── books.json
  ├── documentaries.json
  ├── institutions.json
  └── journals.json

scripts/pipeline/
  ├── images.ts
  ├── validate.ts
  ├── credits.ts
  └── audit-report.ts
```

Platform-held records (§3.2, §3.5, §3.11 event records) are database tables in
the `ocean` extension, not files. Their location and export format are decided
in the extension's first ADRs.

---

## 9. Credits and Evidence Page Generation

The Credits page (in the Data surface) renders entirely from the
credit JSON in `/src/data/credits/` and the platform export. No credits
content is hand-written in Svelte components. Adding an asset and
updating its record is the only step.

**Sections generated:**

- **Institutions** — cards sorted by country then name
- **Photography** — searchable/filterable gallery by license type
- **Datasets** — table with provider, license, refresh cadence, credit, product version
- **Algorithms** — citation with DOI, link to implementation file
- **Academic papers** — full bibliography with DOIs, grouped by surface
- **Researchers & Explorers** — formal acknowledgment of people documented
- **Corrections** — a log of corrections and retractions, newest first (from `correction_history`)

The **evidence drawer** (BA-02 §6, cross-cutting) renders an event's
or chart's evidence from the platform API: the observation evidence
(dataset, product version, variable, time, area, processing version),
the method version, verification status and any corrections.

---

## 10. Library Page Generation

**Book record schema (key fields):**

```json
{
  "id": "string",
  "title": "string",
  "authors": ["array"],
  "year": "number",
  "description": "string — why this book for Bathys readers",
  "bathys_surfaces": ["array of surface IDs"],
  "purchase_url": "string | null — Bookshop.org preferred",
  "open_access_url": "string | null"
}
```

**Documentary record schema (key fields):**

```json
{
  "id": "string",
  "title": "string",
  "director": "string",
  "year": "number",
  "description": "string",
  "bathys_surfaces": ["array of surface IDs"],
  "streaming_url": "string | null",
  "notes": "string | null"
}
```

---

## 11. Open Provenance Questions

Every open provenance question is listed in BA-04 §21 with its
context, priority and decider. One line each:

- Cousteau Society licensing, all §5 items, and the film stills of *The Silent World* and *World Without Sun*: decided 2026-12-23 (public-domain first, ask once Bathys can be shown); the open items stay tracked in §5. OQ-03.
- The platform RFC on non-text content types, then an ADR for observation evidence, with the `ocean` extension tables as the bridge: OQ-49.
- Redistribution terms for each MVP source and for the six new structured sources (high priority, before the first source is shown): OQ-47. A first rights check ran on 2026-12-23; results are in `docs/research/2026-12-23-rights-check.md` and BA-03, and unread sources stay "to verify".
- Where event verification status and correction history live (§3.11): OQ-50.
- JAMSTEC and IFREMER image library terms: OQ-52, read in the 2026-12-23 rights check (IFREMER per image; JAMSTEC image terms not yet opened). Only images whose terms allow it are used, each credited.
- Decided 2026-12-23 (BA-04 §21.4): `datasets.json` is generated from the platform (OQ-51); one climatology baseline, OISST `anom` 1971–2000 (OQ-10); CC-BY-SA photos shown unmodified (OQ-53); no watermark, credit line instead (OQ-54).

---

*Bathys — BA-06 Provenance & Content Pipeline · v0.5 · December 2026*
