# Decisions (ADRs)

An architecture decision record captures one significant decision: its
context, the decision, the rationale, the alternatives set aside and
what follows from it. An ADR is short and append-only. Once accepted it
is never edited; if circumstances change, a new ADR supersedes it and
the old one stays in the record, marked Superseded with a forward link.
An ADR whose alternatives are still in play is an RFC, not an ADR.

[BA_TA](BA_TA.md) is the technical reference: components, contracts,
constraints, stack and the state board of RFCs and ADRs.
[ADR_TEMPLATE](ADR_TEMPLATE.md) is the skeleton. Open questions that are
not yet decided live in
[BA-04 §21](../concept/BA-04-technical-architecture.md). This index
mirrors the ADR table in the `map` section of BA_TA.

Decisions are numbered D1 onward in the project's register, which is kept
with the private content; a public document states what is decided in its
own words and cites the number only as a label.

| ADR | Decision | Status |
|---|---|---|
| [ADR-001](ADR-001-globe-engine-cesiumjs.md) | CesiumJS renders the globe and the seafloor and water explorer | Accepted, 2026-12-23 |
| [ADR-002](ADR-002-machine-translation-and-drafted-text.md) | Machine translation and AI-drafted text are allowed and disclosed; claims about the ocean still come from data | Accepted, 2026-12-24; the owner's review superseded by ADR-018; where disclosure stands superseded by ADR-032 |
| [ADR-003](ADR-003-prerendered-pages-own-origin-no-accounts.md) | Pages are prerendered from authored files; the browser calls its own origin only; there are no accounts | Superseded by ADR-013, 2026-12-25 |
| [ADR-004](ADR-004-curated-content-as-files.md) | Curated content is written as files in the web repository and reviewed by commit | Accepted, 2026-12-24; where the files sit amended by ADR-020 |
| [ADR-005](ADR-005-extension-owned-tables.md) | Data lives in tables the `ocean` extension owns, shaped to the platform's accepted design for non-text content | Superseded by ADR-014, 2026-12-25 |
| [ADR-006](ADR-006-one-card-and-panel-pattern.md) | One card-and-panel pattern for every Atlas kind; the feature article is the only exception | Accepted, 2026-12-24 |
| [ADR-007](ADR-007-how-a-picture-is-chosen.md) | A picture is chosen from scored candidates: a hero aims at 4 of 5, and a real photograph at 3 stays | Accepted, 2026-12-24 |
| [ADR-008](ADR-008-house-illustration-styles.md) | Bathys draws in fixed house styles, and says "generated" once, on the Colophon | Accepted, 2026-12-24; D200 lets a science article open on a photograph, the drawn styles unchanged |
| [ADR-009](ADR-009-feature-article-length-and-review.md) | A feature article runs about 2,000 words and passes an independent scientific review before it is published | Accepted, 2026-12-24 |
| [ADR-010](ADR-010-static-tiles-on-own-origin.md) | Tiles are static files beside the site, on the same origin, behind a delivery network | Superseded by ADR-016, 2026-12-25 |
| [ADR-011](ADR-011-v1-scope.md) | V1 is everything the mock-up shows, built in one pass, and shows only sourced entries | Accepted, 2026-12-24; the number of stories superseded by ADR-017, the build's source rule by ADR-019; amended for craft model views by ADR-024; its scope extended by ADR-027 |
| [ADR-012](ADR-012-fourteen-languages.md) | Fourteen languages, translated at build time by the owner's own service | Accepted, 2026-12-24 |
| [ADR-013](ADR-013-prerendered-pages-own-origin-and-event-share-picture.md) | Pages are prerendered from authored files, the browser calls its own origin only, there are no accounts, and an event's share picture is the extension's | Accepted, 2026-12-25 |
| [ADR-014](ADR-014-extension-owned-tables-nothing-scheduled.md) | Data lives in tables the `ocean` extension owns, and nothing is scheduled until the platform's data jobs land | Superseded by ADR-033, 2027-01-01 |
| [ADR-015](ADR-015-bathys-builds-on-the-seams-the-spike-ran.md) | Bathys builds on the platform's extension seams as the spike ran them | Accepted, 2026-12-25 |
| [ADR-016](ADR-016-day-file-and-static-ground-tiles.md) | A day's map is one data file coloured in the browser; the ground stays static tiles on our origin | Accepted, 2026-12-25 |
| [ADR-017](ADR-017-twelve-stories-cousteau-as-feature-articles.md) | V1 needs twelve stories, and Cousteau's material is told as feature articles | Accepted, 2026-12-25 |
| [ADR-018](ADR-018-independent-review-is-the-release-gate.md) | The independent scientific review is the release gate for machine-drafted text | Accepted, 2026-12-25 |
| [ADR-019](ADR-019-content-is-files-in-two-families.md) | Content is files in two families, and a release is a stricter build of the same files | Accepted, 2026-12-26; its consequence that no workflow runs the release check overtaken by D142; where the files sit amended by ADR-020 |
| [ADR-020](ADR-020-content-lives-in-private-repositories.md) | The public repository holds code; content, pictures and masters live in private repositories | Accepted, 2026-12-27 |
| [ADR-021](ADR-021-error-reports-and-visit-counts.md) | Fault reports and visit counts go through the own address; the opt-out flag is the one storage exception | Superseded by ADR-023, 2026-12-28 |
| [ADR-023](ADR-023-one-choice-stops-visit-counts-and-fault-reports.md) | Fault reports and visit counts go through the own address, and one choice stops both | Accepted, 2026-12-28 |
| [ADR-024](ADR-024-craft-models-are-a-view-on-the-atlas-asset.md) | Craft models are a view on the Atlas asset, drawn with Three.js, and are part of V1 | Accepted, 2026-12-29; the number of craft models changed by ADR-029 |
| [ADR-026](ADR-026-a-map-is-its-own-field-and-is-shown-whole.md) | A map is its own field of an entry and is shown whole | Accepted, 2026-12-29 |
| [ADR-027](ADR-027-v1-holds-map-plates-interactive-figures-and-craft-models.md) | V1 holds the map plates, four interactive figures and three craft models | Accepted, 2026-12-29; the number of craft models changed by ADR-029 |
| [ADR-028](ADR-028-a-map-may-hold-a-narrow-file-for-phones.md) | A map may hold a narrow file for phones | Accepted, 2026-12-29 |
| [ADR-029](ADR-029-alvin-is-the-fourth-craft-model.md) | Alvin is the fourth craft model of V1 | Accepted, 2026-12-30 |
| [ADR-030](ADR-030-shinkai-6500-is-the-fifth-craft-model.md) | Shinkai 6500 is the fifth craft model, in version 1.1 | Accepted, 2026-12-30 |
| [ADR-031](ADR-031-ai-made-is-disclosed-once-on-the-colophon.md) | That Bathys is made with AI is said once, on the Colophon | Superseded by ADR-032 |
| [ADR-032](ADR-032-no-page-says-how-or-when-a-text-was-drafted-or-checked.md) | No page says how or when a text was drafted, reviewed or checked | Accepted, 2026-12-31 |
| [ADR-033](ADR-033-each-source-is-a-feed-with-its-own-tables-and-shared-content-types.md) | Each source is a feed, with its own tables and content types shared by sources of a kind | Accepted, 2027-01-01 |
