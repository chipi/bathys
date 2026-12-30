# Research notes

Findings gathered while refocusing the concept package on the platform
(December 2026). Each note records what was read, how, and what was not
checked. The concept documents (`docs/concept/`) hold the decisions;
these notes hold the evidence behind them. The refocus brief, the v0.3 decision record, is
a working note kept with the content. The source packs and reviews of
content pieces are kept with the content, which is not in this repository.

| Note | What it covers | Used in |
|---|---|---|
| [2026-12-22-project-inventory.md](2026-12-22-project-inventory.md) | What this repo held before the refocus | BA-00 |
| [2026-12-22-orrery.md](2026-12-22-orrery.md) | Orrery: what it became, its storytelling mechanics, what is reusable | BA-02, BA-04, BA-05 |
| [2026-12-22-close-listening.md](2026-12-22-close-listening.md) | The platform: how it is extended, its evolution, data model, what Bathys reuses | BA-04, brief |
| [2026-12-22-finance-concept-ruled-out.md](2026-12-22-finance-concept-ruled-out.md) | A private finance concept package is not the platform | Context only: ruled out as the platform |
| [2026-12-22-oceancanvas-and-dive-app.md](2026-12-22-oceancanvas-and-dive-app.md) | OceanCanvas (ingestion source) and a private dive app (ideas only) | BA-03, BA-04 |
| [2026-12-22-advisor-review-v0.3.md](2026-12-22-advisor-review-v0.3.md) | Fable advisor review of v0.3 and the first slice | brief §13–14 |
| [2026-12-22-advisor-review-session.md](2026-12-22-advisor-review-session.md) | Second Fable review: all work of the session | brief §17 |
| [2026-12-22-oisst-storage.md](2026-12-22-oisst-storage.md) | Measured OISST file sizes behind the storage calculation | BA-04 §14.3.1 |
| [2026-12-22-ocean-data-bank.md](2026-12-22-ocean-data-bank.md) | Oceanographic x Kanaloa's Ocean Data Bank as inspiration | BA-02, BA-05, BA-06 |
| [2026-12-22-noaa-coral-reef-watch.md](2026-12-22-noaa-coral-reef-watch.md) | Coral Reef Watch products, thresholds, terms, citation form, literature | BA-03 §1.11, BA-06 §3.10 |
| [2026-12-23-cesium-best-practices.md](2026-12-23-cesium-best-practices.md) | CesiumJS 1.148 practice for Bathys: bundle, mobile, context loss, camera below the sea, test matrix | BA-04 §10, §19A; ADR-001 |
| [2026-12-23-ocean-incident-sources.md](2026-12-23-ocean-incident-sources.md) | Structured, authoritative feeds of ocean incidents (spills, pollution, closures, bloom alerts), ranked, with licences; no source covers the world cleanly | BA-03 §4.2; BA-04 §21.4 (OQ-27) |
| [2026-12-23-rights-check.md](2026-12-23-rights-check.md) | What each provider's terms say for the sources and image libraries marked "to verify" in BA-03; flags non-commercial, share-alike and unclear terms | BA-03 §0.2 and per-source entries; BA-04 §21.2 (OQ-47, OQ-52) |
| [2026-12-23-why-other-globes-look-better.md](2026-12-23-why-other-globes-look-better.md) | Why other globes look better than prototype 01, techniques ranked by gain over cost, and the visual experiments to run | Prototype 01 follow-up; BA-04 §3.1, §19A |
| [2026-12-24-atlas-catalogue-registries.md](2026-12-24-atlas-catalogue-registries.md) | Public registries for research assets, missions and organizations: endpoints, measured counts, licences as read, how they link | Mockup completion plan P3; BA-02 §6 (pending the owner) |
| [2026-12-24-noaa-ocean-exploration.md](2026-12-24-noaa-ocean-exploration.md) | NOAA Ocean Exploration's 15 photogrammetry wreck models (Cesium 3D Tiles), its open REST API and other resources, with licence notes | RFC-010 model tier, Missions, Science |
| [2026-12-24-3d-models-of-places.md](2026-12-24-3d-models-of-places.md) | Survey-based 3D models of wrecks, reefs and vents that exist, with licence, format and position for each, and a shortlist of ten | RFC-010 model tier |
| [2026-12-24-advisor-review-definition-set.md](2026-12-24-advisor-review-definition-set.md) | The independent review of the whole definition set: twelve serious findings, six platform claims checked against code, an order of repair | The revision of the definition set |
| [2026-12-25-heatwave-baselines.md](2026-12-25-heatwave-baselines.md) | What the marine heatwave definition and ten services use as their baseline, and what the temperature record can support; options, no recommendation | The owner's D37; RFC-014 |
| [2026-12-31-reading-and-watch-lists-review.md](2026-12-31-reading-and-watch-lists-review.md) | The review of the reading list and the watch list of Science, the one check after it, and what stays open | PRD-005, UXS-007 |
| [findings/day-file.md](findings/day-file.md) | One file of values a day, coloured in the browser: format, exit test and timings | ADR-016, RFC-002, RFC-011 |
| [findings/2026-12-26-real-load.md](findings/2026-12-26-real-load.md) | The data side run end to end on real data: time and size of each step | RFC-001, RFC-011, RFC-014 |
| [findings/2026-12-26-web-performance.md](findings/2026-12-26-web-performance.md) | Weight and speed of the built pages and the server, with budgets | Visual contracts, RFC-015 |
| [findings/2026-12-26-heatwave-measurement-1982-2011.md](findings/2026-12-26-heatwave-measurement-1982-2011.md) | What each rule of heatwave event detection yields, baseline 1982-2011 | Heatwave events |
| [findings/2026-12-26-heatwave-measurement-1991-2020.md](findings/2026-12-26-heatwave-measurement-1991-2020.md) | The same, baseline 1991-2020 | Heatwave events |
| [findings/2026-12-23-platform-data-types-requirements.md](findings/2026-12-23-platform-data-types-requirements.md) | What Bathys needs of the platform for content types that are not text | BA-04, BA-06, TA |
| [findings/toolchain.md](findings/toolchain.md) | The build's make targets and checks as first run | RFC-016 |
| [findings/toolchain-2.md](findings/toolchain-2.md) | Python format and lint and the secret scan, added to the toolchain | RFC-016 |
| [findings/spike-step-2.md](findings/spike-step-2.md) | Spike step 2: the content files and their check | RFC-004, RFC-017 |
| [findings/spike-step-3-4.md](findings/spike-step-3-4.md) | Spike steps 3 and 4: prerendered pages and build time | RFC-017 |
| [findings/spike-step-5.md](findings/spike-step-5.md) | Spike step 5: the import | RFC-004, RFC-017 |
| [findings/spike-step-6.md](findings/spike-step-6.md) | Spike step 6: a route and the page that calls it | RFC-004 |
| [findings/spike-step-7.md](findings/spike-step-7.md) | Spike step 7: a scheduled job and its run record | RFC-001 |
| [findings/spike-step-8-13-14.md](findings/spike-step-8-13-14.md) | Spike steps 8, 13 and 14: the public posture, the event page and its share picture | RFC-015, RFC-017 |
| [findings/spike-step-9.md](findings/spike-step-9.md) | Spike step 9: the data slice and picture tiles | RFC-002, RFC-011 |
| [findings/spike-step-11-12.md](findings/spike-step-11-12.md) | Spike steps 11 and 12: a point lookup and the database plane | RFC-017 |

Repo analyses were made by subagents reading code and docs; none of the
repos was built or run. Their reports are kept as written, so they
predate later decisions; where they and the concept documents differ,
the concept documents win. All notes dated 2026-12-22 predate scope v0.4: where such a note and scope v0.4
differ, scope v0.4 wins (no news, no text corpus, no private
dependencies, one public repo). The CesiumJS note (2026-12-23) was
written after scope v0.4 and after the engine decision (ADR-001).

The target is all devices (owner, 2026-12-23). The CesiumJS note's
line 6 says "target phone iPhone 15 Pro"; that note is kept as written,
and the device plan in BA-04 §10.2 wins: a gating mid-range Android
phone plus a test matrix of phones and browsers.

The platform analysis (`2026-12-22-close-listening.md`) was trimmed
for publication on 2026-12-22: private repo internals, paths and
production numbers removed. `bathys` has been public since 2026-12-22,
so a new note is checked for private internals, paths and production
numbers before it is committed (BA-04 §10.3).

- [Rights check, 2026-12-23](2026-12-23-rights-check.md): the terms of every source marked "to verify", with quotes, verdicts and the list flagged for the owner.
- [RFC-141 review, 2026-12-23](2026-12-23-rfc-141-review.md): Bathys's review of the platform RFC on non-text content types; accept with changes, 14 change requests.
- [Design language study, 2026-12-23](2026-12-23-design-language-study.md): reference traits from data-dense pro tools, sci-fi interfaces, ocean conservation and research-vessel sites, and three fresh directions for Bathys. The screenshots stay private (they belong to other sites).
- [The Globe's still picture and base map, 2026-12-27](2026-12-27-globe-still-and-providers-terms.md): what each provider's terms allow for renders of the Globe, the credits they require, and the wording changes that follow.
- [What we watch: an independent review, 2026-12-30](2026-12-30-what-we-watch-review.md): the seven pages and their overview, their numbers worked out again from the providers' files, and what was still open.
- [Shinkai 6500's dive scene: review of the words, 2026-12-30](2026-12-30-shinkai-dive-scene-review.md): the dive page's sentences against the cruise report and studies of the field, and what was changed.
- [Shinkai 6500's dive scene: review of the living things, 2026-12-30](2026-12-30-shinkai-life-review.md): which animals are drawn, where they sit and how they move.
- [Shinkai 6500's dive scene: review of water and physics, 2026-12-30](2026-12-30-shinkai-water-review.md): the light, the particles, the hot water, the smoke and the window.
