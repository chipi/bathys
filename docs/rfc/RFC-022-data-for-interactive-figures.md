# RFC-022 — Data for interactive figures

> **Status** · Draft v0.1  
> **TA anchor** · TA §contracts/route-table · TA §constraints/every-number-has-evidence ·
> TA §constraints/no-provider-data-in-repo · TA §constraints/hermetic-build  
> **Related** · PRD-008, ADR-027, RFC-002, RFC-014  
> **Closes into** · ADR (pending)  
> **Closing slice** · The time map's gate, after the year chart's  
> **Why this is an RFC** · Two figures show daily sea temperature over years, and where that data is made, held and
> served from has more than one defensible answer.

## The question

The sea year by year and El Niño week by week are drawn from the daily temperature files. A figure made from authored
files cannot hold them: a grid of numbers is provider-derived data, which does not belong in a repository, and a number
on the page needs an evidence record. The other two figures, the depth column and the dive section, hold only words and
pictures and need none of this.

## Use cases

A reader opens the year chart and drags through more than forty years. A reader watches the eastern Pacific warm week by
week, then switches to 1997 and 1998.

## Goals

- Every number on a figure traces to the files it came from.
- The build stays hermetic: it fetches nothing and holds no data.
- A figure on a phone loads what it shows, not the whole record.
- The page says the last date held.

## Constraints

No provider data in any repository; no number without evidence; a build that fetches nothing; nothing scheduled.

## Proposed approach

The `ocean` extension builds a bundle per figure, as it builds day files.

- A command, run by hand after the days are loaded, reads the raw files already held and writes
  `interactive/{id}/{rev}/` under the data directory, with a pointer to the current revision. It fetches nothing.
- The bundle holds the series, a flag for preliminary days and one manifest record as evidence, the pattern used for
  monthly region values. For the time map it holds one frame per week as a grid of classes, one byte a cell, gzipped,
  one file per year; the browser paints them with a palette, as it paints a day file.
- Two routes of the extension serve them: the figure's description and series, and a year of frames by revision.
- Claims the figure's words make, such as which years were warmest, stand as data in the content file, and the build of
  the bundle recomputes each and fails on a difference.
- Tests use made-up grids. No raw data reaches CI.

## What the built base holds

The frame, the card, the release filter and the budget check serve any figure; the content schema, the rule, the loader
and the controls are the depth column's (UXS-012 lists them). A figure with data adds its `type`, its own stage and its
fetched files, which the budget then counts per edition.

## Alternatives considered

- A snapshot of each figure in the private content or pictures store: simpler and needing no server, but with no
  evidence record, a data grid in a repository and data as old as the last release. It is the fallback if the server is
  not to hold the raw files.
- Computing at web build: the build is hermetic and CI holds no raw files.
- Whole-globe day files painted in the browser: about two hundred files of nearly a megabyte each.
- The series route of the pages' API: windows longer than a year are monthly, and region values are loaded from 2020
  only.

## Trade-offs

A server must hold the raw files back to 1982 for these two figures, and two routes and a command are added. Without the
server the two pages show a dated still and their sentences.

## Open questions

1. How large is a year of frames as class grids? The prototype's pictures are about a megabyte in all; the grids are not
   measured.
2. Does a page load the latest year first and older ones on demand, or all at once within the data limit?
3. How does a reader see that the data is older than usual: the date alone, or the state mark of the pages' blocks?
4. Where do the time map's relief pictures, drawn once, live, and who redraws them?
5. Does `make refresh` run the builder, or is it its own target?
6. Which days count as preliminary, and how are they drawn?
7. Is the 1982 to 2019 record used for these figures alone, or does it change what other pages may say?

## Closing evidence

A run on the real files that builds both bundles, their measured sizes against the figure limits, frame values checked
against the raw files at sample points, and both pages working on a phone. Available at the time map's gate.

## How this closes

One ADR: how figure data is built, stored, served and refreshed.

## Links

[PRD-008](../prd/PRD-008-figures-a-reader-can-move.md), [BA_TA](../adr/BA_TA.md).
