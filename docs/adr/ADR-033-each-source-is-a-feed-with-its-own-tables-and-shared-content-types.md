# ADR-033 — Each source is a feed, with its own tables and content types shared by sources of a kind

> **Status** · Accepted  
> **Date** · 2027-01-01  
> **Decider** · the owner  
> **TA anchor** · TA §components/ocean-extension · TA §contracts/scheduled-jobs · TA §contracts/data-dictionary  
> **Related RFC** · RFC-001 (jobs and the run record), RFC-023 (data products)  
> **Supersedes** · [ADR-014](ADR-014-extension-owned-tables-nothing-scheduled.md)

## Context

[ADR-014](ADR-014-extension-owned-tables-nothing-scheduled.md) kept Bathys's data in tables of the `ocean`
extension and scheduled nothing until the platform's data jobs landed. They are at the pinned commit
(`6963412a0a0a`), with a seam for an extension's content types and transports. The platform's RFC-141 is not built in
full: its data items without text (phases 1b to 1d) are not there. Version 1.2 is the restructuring of the data, with
no visual change.

## Decision

Each source is a **feed**: one data job of the platform's jobs worker, run on the schedule in
`ocean/bathys_ocean/feeds.yaml`, so that nobody starts a daily command by hand. Bathys keeps its data in tables that
the `ocean` extension owns, shaped to the columns of the platform's RFC-141: numbers by period in
`ocean_series_value`, temperature in the tables that hold it already, and grids, maps and raw files as files. For each
new period or event of a source that has records, code computes a sentence from the numbers held (`ocean_record`), and a
second job, `ocean.items`, has the platform's own ingest store it as an item of one of two content types that sources
of a kind share: `ocean_measurement` or `ocean_event`. Neither type runs a stage, so no model reads or writes a word.
The sources are in audience `review`, which no reader sees.
A third kind of job, `ocean.report`, fails each day when a feed is late or a source is quiet.

## Rationale

The platform's worker gives each attempt a row, retries it and marks a killed one stale, so Bathys writes no
scheduler. A feed calls the extension's own commands, so a scheduled run and a run by hand share one code path, lock
and run record; a feed that finds a step's lock held elsewhere fails and is tried again. A provider's answer that holds more than three
periods fewer than before replaces nothing and fails, until the same shorter answer has come on seven days. The items
come in the way news does, through the platform's ingest, so the platform knows each record without a change to the
platform. Fetching and storing items are separate jobs because they fail for different
reasons, and trying the second again asks no provider for anything.

## Alternatives considered

- **Wait for the platform's data items without text.** Every series would wait on work with no recorded date.
- **A content type for each source.** Types that differ in nothing but the source's name; the source is a field of
  the item.
- **The full series as platform items.** The platform has no items without text, and a series is not a document.
- **One job for everything.** One failing provider stops the rest.
- **One job for each command, on staggered crons.** Nothing holds the order; a feed does, within itself.
- **One job that fetches and stores the items.** A retry of the ingest would ask the providers again.
- **A process of Bathys's own that triggers the jobs.** It stands on platform internals that are public nowhere
  (RFC-001).

## Consequences

Positive:

- The values are as new as the last scheduled run of their feed, and a feed that fails is named in its row.
- The platform holds each record as an item: its sentence, its period with its first and last day, and its figures.
- A feed that stops, or a provider that publishes nothing while its feed runs well, fails `ocean.report` by name.

Negative:

- The full series stay in the extension's tables, where the platform does not see them.
- The items job follows the feeds by the clock alone: a record written after it waits for its next run.
- A record is written once. A provider's later correction changes the numbers and not the sentence already told;
  `sources-report` counts the measurements told with figures since corrected.
- An item's publication date is the day Bathys wrote the sentence, not the day its provider released the number. Where a
  record is ever shown, its period leads, and the date reads as the day it was written.
- A feed whose hour passes while the worker is down runs at its next slot and fetches what is missing then. The upper
  ocean holds only the newest month it is run for, so a month missed for weeks is not told.
- The first run on a source tells its newest period only; marine heatwaves that are going on are told too.
- Bathys carries its own table definitions and migrations until a move to the platform's data items.
- The feeds alone do not fill a brand-new server. It needs once, by hand: `db upgrade`, `curated-import`,
  `dataset-show` for each dataset, the baseline fetch with `heatwave-climatology`, and `comparison-record`, which
  takes the files from 1982 and January 2020. A server that runs version 1.1 needs only the migration and the worker.

## Not decided here

- When a value is current, late or unavailable, what Bathys records beside the platform's run record, and the
  evidence still wanted from a running worker:
  [RFC-001](../rfc/RFC-001-scheduled-jobs-and-run-record.md).
- One data job for each data product, chained with the platform's `after`:
  [RFC-023](../rfc/RFC-023-data-products.md).
- Showing a record to a reader, and any page that reads one.
- A move onto the platform's data items without text.

## Implementation notes

- `ocean/bathys_ocean/feeds.py` and `feeds.yaml`: the feeds, the items job, the report job and the schedule, in UTC
  unless the deployment says otherwise. A feed has 3 attempts 1800 s apart, `ocean.items` 3 attempts 600 s apart.
- `items_store.py`: the command `items-store`, the platform's ingest through its service entry, in a process of its
  own, so that a server needs no audio tool.
- `sources_report.py`: what `sources-report` prints and `ocean.report` reads.
- `values.py`, `records.py`, `records.yaml`, `record_forms.py`: the numbers and the sentences.
- `item_types.py`: the two content types and the transport `ocean_records`.
- Migration `ocean_0016_series_and_records`; commands `records-write --source`, `slow-records --only`,
  `items-store` and `sources-report`. The trigger of the spike, `worker.py` with its command `jobs-run`, is deleted.
- The data job `argo.index` stays declared and is not in the schedule; `feed.floats` runs `argo-index`.
- How to run the worker and add a source: `ocean/README.md`, "Jobs".
- The API's addresses and answers are unchanged.
