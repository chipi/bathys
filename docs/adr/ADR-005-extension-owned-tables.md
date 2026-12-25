# ADR-005 — Data lives in tables the `ocean` extension owns, shaped to the platform's accepted design for non-text content

> **Status** · Superseded by [ADR-014](ADR-014-extension-owned-tables-and-platform-run-jobs.md)  
> **Date** · 2026-12-24  
> **Decider** · the owner  
> **TA anchor** · TA §components/ocean-extension  
> **Related RFC** · RFC-004 (the content model and the import)

## Context

The platform's RFC-141 (non-text content types) is accepted (2026-12-23) and
not built. Bathys [reviewed its design](../research/2026-12-23-rfc-141-review.md).
Prototype 02 ran an extension-owned table on the platform. The owner was
asked whether extension tables come first, without waiting for the platform,
and answered yes; asked which mechanism the import uses, the answer was both.

## Decision

Bathys keeps its data in tables that the `ocean` extension owns, shaped to
the columns of the platform's RFC-141, and does not wait for that RFC to be
built. Both mechanisms are used: extension tables now, and platform content
types where each fits once they exist.

## Rationale

Extension tables work on the platform today. A table already shaped to the
accepted design moves onto it as a column mapping, and no part of V1 waits
on work in another repository.

## Alternatives considered

- Wait for RFC-141 to be built: V1 would depend on platform work with no
  recorded date.
- Platform content types only: by two readings of the platform's code, its
  corpus writer accepts only its two existing types, so a new type needs a
  platform change.
- Extension tables only, for good: gives up the platform's content types
  where they fit once they exist.

## Consequences

Positive:

- Prototype 02's table is the start of the extension.
- The later move changes no identifier (BA-04 §13.4).

Negative:

- Bathys carries its own table definitions and migrations until the move.
- The shape follows a design that no code implements yet, and the built
  form can differ from the text.
- The platform's search does not index an extension's own tables; by the
  same readings it needs a platform change. V1 does not depend on it: it
  searches a static index, and platform search follows (D7).

The statements about the platform's code are readings, not runs, and no
file and line is cited for them here: they are not verified.

## Not decided here

- Which record goes into an extension table and which into a platform
  content type, and when a table moves.
- The import's mechanism and rules (RFC-004).
- The tables and their columns (TA §contracts).

## Implementation notes

The `ocean/` package declares its tables through the platform's extension
database seam. RFC-017 (the spike) is where the readings become facts.

The jobs that fill these tables are the platform's job definitions and write
its run records; until the platform schedules them in its public mode, a small
process of ours triggers them (D54).

## Changelog

- 2026-12-25 · Corrected in place (D21): how the jobs that fill the tables run
  (D54).
- 2026-12-24 · Checked against D1 to D22 (D21): the platform search
  consequence now says it is after V1 (D7). The decision is unchanged.
