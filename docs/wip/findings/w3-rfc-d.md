# Findings, wave 3, writer "RFC d": RFC-003, 006, 013, 016, 018

**Date:** 2026-12-24. Platform readings are at commit `d518d9317`; readings of the sister product's player
are of a private repository and carry no file, line or commit here. Nothing was run except the lint and the document checklist.

## RFC-003, observation uncertainty

### RFC-003 gaps

- **G1.** TA §contracts/data-dictionary has no column for an error, and no route of TA §contracts/route-table returns
  one.
- **G2.** BA-03 records no error field or quality flag for any product except by implication of OQ-40; BA-04 §14.3.1
  alone says the OISST file holds `err`. The source review (RFC-014) should record it per source.
- **G3.** RFC-017 does not read `err`, so the spike produces no evidence for this RFC.

### RFC-003 drift

- **D1.** `pulse.html` states "Provider error field not yet shown". V1 is what the mock-up shows; OQ-40 asks whether
  it is shown. The row must be rewritten either way if the number is shown.

### RFC-003 challenges

- **C1.** A region or global figure can only carry an upper bound without a correlation model. The bound may mislead
  as much as silence; it is measured before it is shown (RFC-003, question 3).

## RFC-006, MCP

### RFC-006 gaps

- **G1.** TA §map gives RFC-006 a closing slice, "the part that builds it", while MCP is outside V1.

### RFC-006 drift

- **D1.** TA §map, external dependencies: "The platform's MCP server and tools in the public platform: Not verified".
  Read now: the platform's `docs/rfc/RFC-140-mcp-server-in-the-platform.md:3` has status Draft and says the server
  code is not in the platform. `make serve-mcp` exists (`Makefile:816-817`).

### RFC-006 challenges

None.

## RFC-013, translation

### RFC-013 gaps

- **G1.** No curated shape says which fields are text to translate, and article blocks have no ids.
- **G2.** Rows hold English prose that pages show: `ocean_correction.field`, `old`, `new`, `reason`;
  `ocean_region.name`; event `region_name`. TA §components/translation-step bars translated prose from the database
  and names no other home for their translations.
- **G3.** No record shape exists for a translated unit (source hash, term version, how made, reviewed). ADR-002 places
  authorship in RFC-007's records; those were not checked for a per-unit, per-language form.
- **G4.** Fonts for Arabic, Devanagari and Chinese, Japanese and Korean are open (IA §shared-tokens).

### RFC-013 drift

- **D1.** TA §constraints/rtl-from-day-one still says "Open: whether V1 goes public in English only first"; D1 and
  ADR-012 decided it.
- **D2.** The mock-up keeps the language in `localStorage`, which TA §constraints/no-browser-storage rules out
  (already in IA §state-persistence).
- **D3.** `web/mockup/base.css` uses physical left and right properties and no logical ones, so the mock-up does not
  demonstrate mirroring.

### RFC-013 challenges

- **C1.** "Translated at build time" (ADR-012, TA) is better read as "before the build, committed": a public CI cannot
  reach the owner's service.
- **C2.** "Names are never translated" does not hold for seas and many animals, which have their own names in other
  languages.
- **C3.** Thirteen machine-translated scientific texts with no reader of the language are a weak point of the promise
  "science you can check".

## RFC-016, development and operations

### RFC-016 gaps

- **G1.** `scripts/mockup_provenance.py` has no make target and no CI step, so the served provenance files can fall
  behind the pages.
- **G2.** TA §contracts/dataset-snapshot says CI needs no running platform but does not say the export is committed.
- **G3.** No record approves the development tools of TA §stack ("Tooling": Proposed).

### RFC-016 drift

- **D1.** The owner's rule bases local development on a branch of the player (path to build §7.2), while TA
  §constraints/public-only and BA-04 §13.2 allow no dependency on a private repository. The RFC reads the rule as
  practice carried over, not a dependency. BA-04 §8 and TA do not mention the player at all.

### RFC-016 challenges

- **C1.** The player brings more toolchain than a site with no accounts and no mobile app needs (device tiers,
  self-hosted runners, a shared package Bathys cannot use). Copying a part of it at the moment it is needed is safer than
  starting from the whole.

## RFC-018, the Lab's engines

### RFC-018 gaps

- **G1.** No source is named for the colour depths or the pressure rule (also PRD-006, open threads).
- **G2.** No shape holds constants and their citations for the Lab and Science to share; TA lists the Lab as having no
  files or routes.

### RFC-018 drift

- **D1.** `science.html` says "by 100 m only blue and some green are left" and its figure ends green at about 50 m and
  blue "past 100 m"; `lab.html` removes green below 50 m and blue below 110 m. The sentence and the two figures
  disagree.
- **D2.** TA §map lists OQ-13 as an open question of RFC-018; BA-04 §21.4 records it as decided.
- **D3.** BA-04 §5.1 places the modules in `/src/deco/`; TA §components/decompression-engine puts them in the web app.
- **D4.** BA-04 §5.2: the comment on `compartmentCeiling` says "minimum safe depth"; the expression returns a
  pressure.
- **D5.** PRD-006 "Open threads" still says a phone has no way to the Lab; decision D10 answered it. Not edited.

### RFC-018 challenges

- **C1.** "Validated against published profiles" (TA §components/decompression-engine) may not be possible for every
  model named: whether VPM-B and RGBM have published outputs to test against has not been checked.

## Proposed changes to TA §contracts

1. §contracts/data-dictionary: nullable `err_mean` (float) on `ocean_observation`, `ocean_region_value` and
   `ocean_event_day`; the job's `variables` in evidence then names `err` (RFC-003).
2. §contracts/route-table: the same value, nullable, beside the value it belongs to in routes 2, 3, 5 and 7, and in
   route 1's `figures[]`; only if the owner wants it shown (RFC-003).
3. §contracts/curated-files: state which fields of each kind are translatable text; give article and chapter blocks a
   stable id (RFC-013).
4. A new contract for a translated unit: locale, unit key, source hash, term-file version, authorship, tool, reviewed
   (RFC-013).
5. §contracts/dataset-snapshot: say that `datasets.json` is committed (RFC-016).
6. A short contract for sourced constants shared by the Lab and Science (RFC-018).

Outside §contracts: §components/translation-step and ADR-012's wording "at build time" (C1 of RFC-013);
§constraints/rtl-from-day-one's open sentence; §map's OQ-13 and the MCP dependency row.

## Questions for the owner

1. The player is not public and Bathys is. May its make targets, workflows and configuration be copied into Bathys's
   repository, or are they rewritten? And is "Bathys's own branch of the player" for reading and local work only?
2. Is the provider's error estimate shown in V1 (in the evidence panel), though the mock-up does not draw it?
3. Are the names of seas and the common names of animals translated?
4. May a language go public when no person who reads it has checked its scientific text, with a notice on the page?
5. Do the other thirteen languages get their own addresses (`/{locale}/...`)?
6. Does V1, in English only, show the language picker?
7. What does "stable" mean, the condition for the thirteen?
8. May the platform pin name a commit that is not yet on the platform's main branch during development?
9. Which development dependencies are approved for the first scaffold?

## Not read or checked

- No provider file, manual or licence page. The definition of OISST's `err`, the GHRSST fields, the pressure formula
  and any source of light depths are unread.
- The owner's translation service: not called; whether it takes fixed terms is not verified.
- The platform: its CI workflows, Dockerfiles and `db` commands were sampled by line, not read whole; its `AGENTS.md`
  was not read.
- The player: the top of its `AGENTS.md`, its two make files in part, its test workflow and image files in part; its
  deploy files were not read. Nothing was run in either repository.
- The sister project was not asked for its experience.
- BA-00 to BA-02, BA-05 and BA-06 were searched, not read. RFC-007, RFC-008, RFC-012 and RFC-017 were read in part;
  RFC-001, RFC-009 and RFC-010 were not read. RFC-011, RFC-014 and RFC-015 did not exist.
- The mock-up was read as source, not opened in a browser.
- The strict site build was not part of the task's checks unless reported.
