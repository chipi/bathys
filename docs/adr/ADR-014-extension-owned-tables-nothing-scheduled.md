# ADR-014 — Data lives in tables the `ocean` extension owns, and nothing is scheduled until the platform's data jobs land

> **Status** · Superseded by [ADR-033](ADR-033-each-source-is-a-feed-with-its-own-tables-and-shared-content-types.md)  
> **Date** · 2026-12-25  
> **Decider** · the owner  
> **TA anchor** · TA §components/ocean-extension · TA §contracts/scheduled-jobs  
> **Related RFC** · RFC-001 (jobs and the run record), RFC-004 (the content model and the import)  
> **Supersedes** · [ADR-005](ADR-005-extension-owned-tables.md)

## Context

The platform's RFC-141 (non-text content types) is accepted (2026-12-23) and not built at the pinned commit. Bathys
[reviewed its design](../research/2026-12-23-rfc-141-review.md). ADR-005 decided that Bathys keeps its data in
tables of its own, and noted that a process of ours triggers the jobs until the platform schedules them (D54). The
platform's design for extension data jobs is not on the branch Bathys is pinned to (D72), and the owner has decided
that until it lands Bathys schedules nothing (D80). The decision on tables stands and is restated here.

## Decision

Bathys keeps its data in tables that the `ocean` extension owns, shaped to the columns of the platform's RFC-141,
and does not wait for that RFC to be built. Both mechanisms are used: extension tables now, and platform content
types where each fits once they exist. The jobs that fill the tables are the platform's job definitions and write its
run records (D54). **Until the platform's data jobs land, nothing is scheduled**: after an initial load the jobs are
run by hand with the one-shot commands when needed (D80).

## Rationale

Extension tables work on the platform today (run, steps 5 and 12 of
[RFC-017](../rfc/RFC-017-the-spike.md)). A table already shaped to the
accepted design moves onto it as a column mapping, and no table of V1 waits on
work in another repository. A schedule is different: a public deployment of
the pinned platform runs no job of an extension (run, step 7).

## Alternatives considered

- Wait for RFC-141 to be built before storing anything: V1 would depend on
  platform work with no recorded date.
- Platform content types only: by two readings of the platform's code, its
  corpus writer accepts only its two existing types, so a new type needs a
  platform change.
- Extension tables only, for good: gives up the platform's content types where
  they fit once they exist.
- A process of ours that triggers the jobs until the platform does, as the
  spike ran it: set aside by D80. It also stands on platform internals that
  are public nowhere (RFC-001).

The statements about the platform's code in this list are readings, not runs,
and no file and line is cited for them here: they are not verified.

## Consequences

Positive:

- The spike's tables are the start of the extension.
- The later move changes no identifier (BA-04 §13.4).

Negative:

- Bathys carries its own table definitions and migrations until the move.
- The shape follows a design that no code implements yet, and the built form
  can differ from the text.
- The platform's search does not index an extension's own tables. V1 does not
  depend on it: it searches a static index, and platform search follows (D7).
- Until the platform's data jobs land, values are as new as the last run by
  hand, and no date for that landing is recorded here.

## Not decided here

- **What runs the jobs on a schedule.** The owner's direction is the
  platform's own worker, built by the platform (D77). Whether it does what
  Bathys needs is
  [RFC-001](../rfc/RFC-001-scheduled-jobs-and-run-record.md)'s to close, on
  step 7 of the spike run again on that worker. That run does not exist, and
  the platform has no seam for an extension's data jobs at the pinned commit.
- **How a run made by hand reaches the platform's run record** once Bathys's
  wrapper is deleted, though D54 asks for that record, and what replaces the
  wrapper's lock between a run by hand and a worker. Open in RFC-001.
- Which columns of `ocean_run` stay when the job moves.
- Which record goes into an extension table and which into a platform content
  type, and when a table moves.
- The tables and their columns (TA §contracts); the import's rules (RFC-004).

## Implementation notes

`ocean/` declares its tables through the platform's extension database seam.
Work on scheduling is on hold (D72): the trigger (`worker.py`) and the wrapper's scheduling (`runs.py`) get no
further work. The load of the days from 2020 (D93), run by hand, is not held and still needs what
[RFC-001](../rfc/RFC-001-scheduled-jobs-and-run-record.md) §5 lists: a run over a range, in bounded batches, under
the job's lock, which the wrapper takes. None of the range or the batches is built.

## Changelog

- 2026-12-25 · Corrected before sign-off (D21): the hand-run load is the days from 2020 (D93); D92 confirms D80.
- 2026-12-25 · Consolidation: tightened before sign-off (D21); no decision, consequence or alternative changes.
- 2026-12-25 · Corrected the day it was written, after an independent read,
  before sign-off (D21): the title and the Decision no longer say that the
  platform's worker runs the jobs, which is RFC-001's to close; the file was
  renamed with the title; what is on hold and what the load still needs are
  said; the link to the review of RFC-141 and the not-verified marking of
  ADR-005 are restored.
