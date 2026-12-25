# ADR-019 — Content is files in two families, and a release is a stricter build of the same files

> **Status** · Accepted  
> **Date** · 2026-12-26  
> **Decider** · the owner  
> **TA anchor** · TA §contracts/curated-files · TA §components/web-app · TA §constraints/every-fact-has-a-source  
> **Related RFC** · RFC-004 (the content model), RFC-015 (the web application), RFC-016 (development and operations)  
> **Supersedes** · [ADR-011](ADR-011-v1-scope.md), in one part: a missing source fails the release build, not every
> build

## Context

[ADR-004](ADR-004-curated-content-as-files.md) puts curated content in files in the web repository. It leaves open how
those files are laid out, when the mock-up stops being their source, and what a build does with a fact that has no
source yet. The owner has settled each: the files are the only home of what has moved (D84); sourced means per fact in
the catalogue and per piece in writing (D83); while building, pages show unsourced entries and a release refuses them
(D99); the shared shape splits into two families (D100, D101); an entry may say that an end year or a position is not
known, and why (D107, D108); and a drawing's labels need no position (D113). D-numbers are rows of the
[owner's decisions](../wip/2026-12-24-owner-decisions.md).

## Decision

Content is JSON files under `content/`, and `content/_schema/kinds.json` divides the folder kinds into two families.
**Catalogue entries** (mission, asset, place, organization, species) share `entry.schema.json`: each fact names its
sources, and their keys are imported into the extension's tables. **Written pieces** (science section, science article,
story, feature article) share `written.schema.json`: a piece carries one source list and a recorded review, a feature
article taking its sources from its place; none is imported. Six single files stand beside them, each with a schema:
the glossary, the picture records, the graphics records, the reading order, the Lens words and the data views. A folder
that `kinds.json` does not list fails the content check, the web build and the import. A release is the same files
under a stricter rule: `make release-check` runs the content check with its source check on, and `make release-build`
runs that check and then the web build with `BATHYS_RELEASE=1`.

## Rationale

A written piece has no facts to source one by one, and a catalogue entry has no chapters, so one shared shape fits
neither. Failing the release, and not every build, lets pages be built and read while the sources are still being
read, with nothing at a public address until they are (D99). A statement of what is not known keeps a gap distinct
from a forgotten value: the first passes a release with its reason, the second fails it.

## Alternatives considered

- The mock-up stays the master and a converter writes the files: two homes for one record. The converter is removed
  and the files are the only home (D84, D101).
- One shared shape for every kind: a place has no `type`, `status` or `years`, and a written piece has no facts. The
  shape is split (D100, D101).
- A release hides what is unsourced and builds the rest: the release check fails instead (D99), and nothing added to
  the mock-up is dropped to pass it (D11; the 25 facts of D104 apart).
- Every build fails on a missing source, as ADR-011 has it: no page can be read until the last source is found
  (D99).

## Consequences

Positive:

- One set of files gives the pages, the search index, the generated Sources pages and the imported keys.
- The release rule is a command with a count, not a reading of the pages.

Negative:

- Two rules for one folder: a page that builds is not a page that releases.
- The content check (Python) and the web build (TypeScript) read the same schemas with two validators.
- No workflow runs the release check, and CI runs the content check with the source check off, so a commit can add an
  unsourced fact and stay green.
- The release check reads each feature article's review mark, so `release-build` stops while one is missing.

## Not decided here

- The relation vocabulary, the import's verification, the id authority and how a kind is added (RFC-004).
- Whether each kind gets a descriptor file (RFC-004).
- The review of the drafted prose of catalogue entries: no field records it (ADR-018).

## Implementation notes

`content/_schema/`, `scripts/content_check.py` (`release_faults`, `sources_faults`), the `Makefile`
(`content-check`, `release-check`, `release-build`), `web/src/lib/server/files.ts`, `schema.ts` and `release.ts`, and
`ocean/bathys_ocean/curated.py`. The shapes are written once, in TA §contracts/curated-files. A release build keeps
titles still to be written off the pages, and gives a written piece with no recorded review no page, link or search
record.
