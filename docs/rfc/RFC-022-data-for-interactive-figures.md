# RFC-022 — Data for interactive figures

> **Status** · Draft v0.7  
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

No provider data in any repository; no number without evidence; a build that fetches nothing.

## Proposed approach

The `ocean` extension builds a bundle per figure, as it builds day files.

- A command, a step of the temperature feed (ADR-033) or run by hand after the days are loaded, reads the raw files already held and writes
  `interactive/{id}/{rev}/` under the data directory, with a pointer to the current revision. It fetches nothing.
- The bundle holds the series, a flag for preliminary days and one manifest record as evidence, the pattern used for
  monthly region values. For the time map it holds one frame per week as a grid of classes, one byte a cell, gzipped,
  one file per year; the browser paints them with a palette, as it paints a day file.
- Two routes of the extension serve them: the figure's description and series, and a year of frames by revision.
- Claims the figure's words make, such as which years were warmest, stand as data in the content file, and the build of
  the bundle recomputes each and fails on a difference.
- Tests use made-up grids. No raw data reaches CI.

## What is built

The command `interactive-build` and routes 28 and 29 (TA §contracts/route-table), with `interactive_build.py` as the one
home of the areas, the classes of a frame and the claims a figure may make.

- Before 2020 both figures take their values from the comparison record, and Pulse does
  ([RFC-023](RFC-023-data-products.md)).
- The year chart takes every day held, from 2020 as the product `ocean-temperature` holds it
  ([RFC-023](RFC-023-data-products.md)); the time map one day in seven, as its prototype does, and from 2020 as the product
  `el-nino` holds it.
- A bundle's evidence is its manifest, every input file with its SHA-256, recorded as a monthly region value's is.
- The revision is the manifest's digest. The manifest names every input file, the areas and the method version, and
  a test holds the bytes of a made-up record's bundles to that version
  ([RFC-023](RFC-023-data-products.md)).
- `make refresh` runs the builder after the days are loaded, with the claims of each figure's content file.
- A claim of a figure's words is named to the command with `--claims`, recomputed, and a claim that does not hold stops
  the build.

A first run on the held files, 1982 to 25 December 2026, without the database record: the time map's bundle of 2,348
days took under half a minute and its six years of frames, drawn at two cells to a source cell, are under 1 MB gzipped, the larger edition about 0.6 MB; the year chart's, of 16,430 days, took a
little over three minutes and its series are 0.55 MB before compression. Both are within the 3 MB of a figure.

A figure keeps its current revision and the seven before it; a run removes the older ones once the pointer names the
new one, and never the caches. A manifest names every input file and is about 3 MB, so a revision a day would add
about a gigabyte a year. The rule is the same for every figure. An evidence record keeps the SHA-256 of a manifest
that has been removed; the file itself can then be made again only from the same inputs under the same method.

The Pulse bundle is written only where it agrees with what the site publishes: its day is the day of the open
heatwaves and of the published share, and its share is that share. Where detection has not run, or has failed, since
the newest days were loaded, the run fails with a line that says so and the bundle before it stands.

**The sentences of the sea year by year** speak of whole years, a year being whole when every day of it is held, 31
December included. The warmest years and the years level at the head are ranked among whole years alone. A sentence
about one year takes the running one once it holds 30 days, and the newest whole one before. The build names these
years in the bundle and the page writes them into the sentence; the check works them out again from the series,
apart from the code that names them, and refuses a difference. So a year joins the warmest, or changes what is level,
with the day of its 31 December, and no sentence compares a part year with whole ones.

A figure that is not built, a refused claim among the reasons, keeps its last bundle. `make refresh` goes on through
the heatwaves and the Pulse bundle and fails at its end, naming the figure.

The same command builds one more bundle, `pulse`, served by the same two routes: every number the Pulse page says
down to its heatwaves' drawings, and the day's categories as one grid of the cells, which the page smooths and paints.
Heatwaves are found by the site's own method against 1982 to 2011 and the listed areas are read from the database;
"warmer than usual" is the daily files' anomaly against 1971 to 2000, and the Equator across the Pacific is against
1982 to 2011. The daily share of each year since 1982 and the ocean's daily temperature take about half an hour to find
the first time and are then kept in the data directory, each year beside a digest of the files it was found from; a
later run finds again only the years that can still change or whose files have changed, and takes under a minute. The
Pulse manifest also names the threshold set, the kept years, the evidence of the detection it shows and the events. On the files held to 25 December 2026 the bundle is 142 KB of numbers before compression and
a 36 KB grid.

In the Pulse bundle no series is cut at the calendar year of the newest day:

- The five seas, the Equator across the Pacific and the areas of each heatwave run through the twelve months to the
  newest day. The first two take one day in four of a fixed grid, so their samples stay as the months move.
- An El Niño under way begins on the first day of the unbroken run, taken week by week back from the newest day, on
  which the mean of the thirteen weeks to it is at NOAA's threshold. Its year is the one compared with 1997 and the
  one from which the first day above 2 °C is sought. This is simpler than the count of five overlapping seasons: it
  answers to the same rule by which the page says one is under way.
- A new year has a stripe and a share once it holds 30 days.
- The frames are of the shown day's year, which the page asks for, also where the temperature is in the next one.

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

1. How a reader sees that the data is older than usual: the date alone, or the state mark of the pages' blocks.
2. Where the time map's relief pictures, drawn once, live, and who redraws them.
3. How preliminary days are drawn.
4. Whether the 1982 to 2019 record is used for these figures alone, or changes what other pages may say.
5. Whether a page loads the latest year of frames first and older ones on demand, or all at once.

## Closing evidence

A run on the real files that builds both bundles, their measured sizes against the figure limits, frame values checked
against the raw files at sample points, and both pages working on a phone. Available at the time map's gate.

## How this closes

One ADR: how figure data is built, stored, served and refreshed.

## Links

[PRD-008](../prd/PRD-008-figures-a-reader-can-move.md), [BA_TA](../adr/BA_TA.md).

## Changelog

- v0.7 · 2027-01-01 · The figures are built by the temperature feed (ADR-033); "nothing scheduled" is no constraint.
- v0.6 · 2026-12-30 · The manifests name everything read; the kept years are keyed by their files; the year chart
  and Pulse take the days from 2020 from `ocean-temperature`.
- v0.5 · 2026-12-30 · The Pulse bundle across a new year; the sentences of the sea year by year name
  whole years; a figure that is not built no longer stops the refresh.
