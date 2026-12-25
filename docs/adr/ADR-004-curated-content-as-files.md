# ADR-004 — Curated content is written as files in the web repository and reviewed by commit

> **Status** · Accepted  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §contracts/curated-json  
> **Related RFC** · RFC-004 (the content model)

## Context

TA §contracts/curated-json and BA-04 §9 already lock curated content as
structured JSON in the web repository. The owner was asked whether curated
content is written as files there and reviewed by commit, and answered yes
on 2026-12-24.

## Decision

Curated content is written as files in the web repository, and a change to
it is reviewed by commit. The files are the source of truth for that
content: where a curated entry and a platform record conflict, the curated
entry wins.

## Rationale

A file has a history and a review before it reaches the site, and the site
builds from it without a running platform. One place to write means one
record to correct.

## Alternatives considered

- Curated records written and edited in the platform's database: a second
  place to write the same record, and pages that need the platform to build.
- An editing tool outside the repository: edits made outside the repository
  are a recorded reason to revisit this design, not a need of V1.

## Consequences

Positive:

- Every change to a fact, a credit or a picture record is visible in the
  history.
- Links between curated entries resolve by id at build time, with no table.

Negative:

- Writing content needs the repository; there is no editing screen.
- Records that also need rows in the platform exist twice, and the import
  has to keep them the same ([ADR-014](ADR-014-extension-owned-tables-nothing-scheduled.md), RFC-004).

## Not decided here

- The folders, the file shapes and their schemas (TA §contracts, RFC-004).
- Who reviews a commit and what the review checks, beyond the feature
  article (ADR-009).
- Which fields of a record are imported into the platform, and how
  (RFC-004).

## Implementation notes

The mock-up holds its records as script files under `web/mockup/`. Its
article texts and catalogue records become the first schema-checked content
files of the build.

Our own drawings, finished renders and the owner's photographs are committed
beside these files once their rights are checked; other people's pictures are
fetched by a command and checked against a stored checksum, and tile sets and
data grids are never committed (D24, D56).

## Changelog

- 2026-12-25 · Corrected in place before sign-off (D21): the reference to the
  superseded ADR-005 now names ADR-014.
- 2026-12-25 · Corrected in place (D21): what is committed beside the files
  (D24, D56).

- 2026-12-24 · Checked against D1 to D22 (D21); nothing in the decision
  changes.
