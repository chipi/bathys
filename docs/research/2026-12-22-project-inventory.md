# Project inventory before the refocus

> Research note · 2026-12-22 · Inventory
> Read: `git ls-files`, `git log`, each document's headings and version
> line, and BA-00 §1–5. The other documents were not read in full.

---

The repo held only documents: the Bathys concept package for an
interactive ocean learning lab. No code, build setup, CI, tests or docs
site config. 8 tracked files (~3,240 lines), 11 commits on `main` from
2026-05-10 to 2026-05-15, clean working tree, empty `worktrees` folder.

| File | Version | Contents |
|---|---|---|
| `LICENSE` | – | MIT |
| `docs/concept/BA-00-introduction.md` | v0.2 | Package entry point: scope, reading order, document status, Phase 2 handoff, glossary |
| `docs/concept/BA-01-vision.md` | v0.1 | Why Bathys exists, audiences, design soul, success |
| `docs/concept/BA-02-project-concept.md` | v0.2 | Six tabs (Ocean Globe, Expeditions, Cousteau, Science, Dive Lab, Flora & Fauna), cross-cutting systems, user journeys |
| `docs/concept/BA-03-data-catalog.md` | v0.2 | Map and ocean data, species data, photography, decompression algorithms, curated content, open data questions, literature |
| `docs/concept/BA-04-technical-architecture.md` | v0.2 | Static frontend, globe, data at build time, decompression engine, theming, deployment, i18n, browser support |
| `docs/concept/BA-05-design-system.md` | v0.2 | Colour, type, motion, illustration, components, mobile-first layout, accessibility |
| `docs/concept/BA-06-provenance.md` | v0.1 | Provenance records, licensing matrix, Cousteau licensing tracker, audit checklists, build pipeline |

History: initial commit 05-10; BA-00 to BA-05 on 05-13; BA-06 and five
documents to v0.2 on 05-15.

Found then: BA-00's status table listed BA-02 and BA-03 as v0.1 while
their headers said v0.2. The v0.3 rewrite (2026-12-22) replaced the
table.

Planned next step at the time (BA-00 §5): Phase 2 PRDs per surface,
ADRs for locked decisions, UXS per surface, credits JSON; none existed.
