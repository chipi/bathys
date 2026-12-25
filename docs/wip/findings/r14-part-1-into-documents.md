# Revision 14: Part 1 as built, and D106 to D118, into the documents

**Date:** 2026-12-26. The documents brought to Part 1 as built at commit `102ef95` and to the
[register](../2026-12-24-owner-decisions.md) up to D118. Order of authority: a D row, then the code and what ran, then
[TA](../../adr/BA_TA.md). Only `docs/` and `mkdocs.yml` were changed by this pass. The Science Lens was committed
(`102ef95`) while the pass ran; the documents say it is built, and not that Part 1 is done.

## New decision record

[ADR-019](../../adr/ADR-019-content-is-files-in-two-families.md): content is files in two families, and a release is a
stricter build of the same files. It supersedes one sentence of ADR-011 (a missing source fails the build; D99).
RFC-004 is not closed: relations, the import, the id authority, correction history, the descriptor and the way a kind
is added stay open.

## Per document

| Document | Version | Change |
|---|---|---|
| TA | 0.19 | Web app as built; search as built; curated files with today's counts; `size`, labels, `reference`; the release check and what a source means; years and names in the files; `map`, open points |
| RFC-004 | 0.11 | What ADR-019 settles; years, `end_year_unknown`, `no_position`; sourced facts |
| RFC-007 | 0.10 | What Part 1 builds of Library, Credits and Colophon; 572 of 841 sources with no kind |
| RFC-012 | 0.8 | The index as built, one build's sizes, each piece of closing evidence; not closed |
| RFC-015 | 0.11 | What is built, the Lens among it; closing evidence; not closed |
| RFC-016 | 0.11 | `release-check`, `release-build`; Part 1 against the definition of done |
| UXS-001, 003, 006, 007, 009, 010 | 0.4, 0.6, 0.6, 0.6, 0.5, 0.5 | "As built". Visual fidelity unchanged |
| BA-00 | 0.11 | Eight glossary wordings (D116); what Bathys passes on (D95); versions in §4 |
| BA-01, BA-02, BA-03, PRD-007 | 0.6, 0.12, 0.7, 0.5 | What Bathys passes on (D95, ADR-016) |
| Catalogue recipe | none | The sourcing method; a release build fails, not every build |
| House graphics, picking pictures recipes | none | Records in `content/`; correction from an existing drawing (D117); no label position (D113) |
| Feature, science and story recipes | none | Files and built pages in place of mock-up pages |
| After the pilot | none | Part 1 by slice, the release list, the open list after D118 |
| ADR index, RFC index, PRD index, ADR-011 status line, `mkdocs.yml` | | Mirror the headers |

## Contradictions found and resolved

| Found | Resolution |
|---|---|
| TA: no written piece has a file; no scientific name has a source; no file carries a year | The files and the release check say otherwise; corrected |
| TA, RFC-016: no target runs the release check and no release build exists | `make release-check` and `make release-build` exist; corrected |
| TA: the web build has no release mode | `BATHYS_RELEASE`; corrected |
| TA: 53 graphics records, 25 pictures with no licence address | 55 records; the release check finds no licence field missing |
| TA open points: the register lists O102 as open | It is not among the open rows; removed |
| BA-00: eight definitions differ from `content/glossary.json` | The content file's wording (D116) |
| BA-00 to BA-03, PRD-007: "redistributes no provider data" | What D95 and ADR-016 allow |
| The brief for this pass: 446 of 705 library sources have no kind | A build of `42c6b58` gives 572 of 841; that is what RFC-007 states |
| The brief for this pass: the Lens is in progress | Committed during the pass; described as built, D43 not met |
| TA: the build reads a mock-up file for the route maps | Moved into the web app in `102ef95` |
| The brief for this pass: UXS documents say "Drafted from textual descriptions" | They say "Verified against prototype" (the mock-up); left, and "As built" says the built pages are not verified |

## Not resolved

| What | Why it stands |
|---|---|
| The built site writes `sessionStorage` (the framework's router) against TA §constraints/no-browser-storage | Code |
| The Sources page's line says Bathys "never redistributes" (`web/src/lib/strings/data.ts`), against D95 | Code, an interface string |
| The folder the site reads pictures from holds no tracked file, our drawings among them, and no fetch command exists (D24, D56) | Code and the owner |
| A note on every page (D43): 32 pages have none and 21 only behind the panel | The owner's, or content |
| D11 admits a source of any kind, Wikipedia included (RFC-007), and the sourcing runs cite no wiki | The owner's |
| BA-00 §7's baseline, climatology and marine heatwave entries carry clauses and D numbers that `glossary.json` does not | Not among D116's eight; BA-00 kept |
| The glossary's review record predates eight of its definitions | The owner's |
| Two of the five corrected drawings fail their independent check | Drawings; the owner's |
| `content-check` and `release-check` check that a fact names a source, not that the page says it | By design: the review does that |
| `ocean_curated_record`'s year columns: no import of the files with years is recorded | Not run here |

## Not covered

- Read in full or in the parts changed: TA, the RFCs and UXS documents listed above. RFC-001 to 003, 006, 008 to 011,
  013, 014, 017, 018, IA, PA, PRD-001 to 006, UXS-002, 004, 005, 008 and BA-04 to BA-06 were not re-read.
- Run: `make release-check`, `make content-check`, the two search test files (43 tests), the three Lens test files
  (33 tests), `make docs-check`. `make ci`, `web-check`, `ocean-check` and `stack-test` were not run.
- The "As built" lists come from commit messages and a reading of parts of the code; no built page was opened in a
  browser.
- The sizes of the search index are of one build found on disk, of commit `42c6b58`.
- The recipes' new verification steps were not run.
- No independent reviewer has read these changes.
