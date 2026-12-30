# RFC-003 — Observation uncertainty: stored and shown

> **Status** · Draft v0.8  
> **TA anchor** · TA §contracts/data-dictionary · TA §contracts/route-table · TA §contracts/evidence-record · TA §constraints/every-number-has-evidence · TA §constraints/raw-files-immutable  
> **Related** · [RFC-002](RFC-002-pages-api-conventions.md), [RFC-007](RFC-007-provenance-manifests-and-credits.md), [RFC-017](RFC-017-the-spike.md), RFC-014 (sources), PRD-002 (Pulse), UXS-005 (Pulse and an event's page)  
> **Closes into** · ADR (pending), the observation ADR  
> **Closing slice** · Part 2, the data side  
> **Why this is an RFC** · A provider's error field can be dropped, stored or printed beside a figure, the error of an average over cells has no single obvious formula, and a heatwave detected on a short record can be stated in more than one honest way.

## The question

Bathys shows numbers that are estimates: a sea surface temperature analysed
from satellite and in situ readings, averaged over a cell or a region, and an
event detected from those averages. BA-04 §21 asks whether a provider's own
uncertainty is stored and shown, and how (OQ-40). V1 loads data from 2020 only
(D93) and keeps marine heatwaves (D94), so this RFC also holds what a detection
on that record can and cannot state (section 4).

The question has two halves. What the tables keep decides what can ever be
said. What a page says decides whether a reader takes a figure for more
certain than it is, or drowns in a number they cannot read.

The display is decided (D36): the provider's
error estimate is stored from the first day and shown in the evidence panel
only; the main figure stays clean. What is left is how the field is read,
aggregated and worded.

## What the sources publish

Of the products in BA-03, the documents record an error field for few. A
"not recorded" below means the documents say nothing, not that the provider
publishes none. No provider file or manual was opened for this RFC.

| Product (BA-03) | What is recorded about uncertainty |
|---|---|
| OISST (§1.3) | The daily file carries `err` beside `sst`, `anom` and `ice` (BA-04 §14.3.1). The variable's definition and units are not recorded |
| GHRSST (§1.6, a candidate) | OQ-40 names uncertainty fields. Not checked per product |
| GEBCO (§1.1) | The TID grid records per cell whether a depth is measured or interpolated. It is a kind of origin, not a number |
| Copernicus Marine (§1.2) | Not recorded. The product is an analysis and forecast of a model |
| Coral Reef Watch (§1.11), Argo (§1.5), NSIDC sea ice (§1.9), the other observation sources | Not recorded |

The prototype's job reads `sst` and `anom` and not `err`
(`prototypes/02-platform-data/ocean_proto/oisst.py:114-115`).

## What the mock-up shows

- `pulse.html`: no figure carries a range. The method block holds a
  robustness table, and its row "Uncertainty stated" reads "MODERATE,
  Provider error field not yet shown".
- `event.html`: the peak anomaly is one number with an evidence button. The
  confidence is in words: a "detected" badge, "Detected by Bathys, not yet
  confirmed", a verification timeline, and "Not a forecast, and not yet
  confirmed by an independent source".

## Use cases

- A student quotes the global anomaly and needs to know how firm it is.
- A reader compares a week's change with the error of the value that changed.
- A detected heatwave sits barely above its threshold.
- A preliminary map day is replaced by the final one and a figure moves.

## Goals

1. A reader can tell how far to trust a value without learning statistics.
2. No uncertainty is printed that a provider did not publish or that Bathys
   cannot derive with a stated method.
3. An absent error never reads as a small one.
4. Nothing decided now has to be undone to show more later.

## Constraints

- A value without evidence is not served
  (TA §constraints/every-number-has-evidence).
- Raw files are kept unchanged (TA §constraints/raw-files-immutable), so a
  field not loaded today can be loaded later from the same files.
- Numbers come from data by code; no model writes a confidence
  (TA §constraints/no-machine-made-text).

## Proposed approach

### 1. Store the provider's field from the first load

Where a product publishes an error field, the job loads it with the value it
belongs to, from the first day (D36), the load of the days from 2020
included (D93). For OISST that is `err`, from the file already fetched; the day
file carries it too (D95, D96; [RFC-011](RFC-011-tiles.md) §4). The field
is nullable: null means none was published or loaded, and is never zero.

The tables are those of TA §contracts/data-dictionary: the daily cells, the
region series and the event days need the field. TA carries the column,
`err_mean`, on the three tables `ocean_observation`, `ocean_region_value` and
`ocean_event_day`; the column name is this RFC's proposal. A route returns it
beside the value, as `err`, not inside the evidence record, since one record
serves every value of a file (TA §contracts/evidence-record). The value under
the cursor reads it from the day's file, beside the value
([RFC-011](RFC-011-tiles.md) §4).

### 2. Aggregate by the mean of the errors, and name it

For a cell or a region, the stored figure is the mean of the errors of the
points averaged, with the same weights as the value. Under any correlation
between the points, the error of the mean is no larger than that figure,
provided the published field is a standard error. It is therefore stated as an
upper bound, never as the error of the mean.

Combining errors as if the points were independent gives a much smaller
number. The product is an analysis that fills between observations, so
independence is not assumed.

The anomaly's error is the temperature's error only. The uncertainty of the
climatology is not in it, and the method text says so.

### 3. Say it in words on the page, give the number with the evidence

| Where | What a reader sees |
|---|---|
| Beside a figure | The figure, its date and source, and "preliminary" when the product state says so. No plus-or-minus (D36) |
| The evidence panel | The provider's error estimate for that value and what it is, or "no error published" (D36). For a mean over a region, the bound of section 2, named as one |
| An event | Its status (detected, confirmed, retracted) in words, and the data's product state |
| The method block | The robustness table, written by a person (BA-05 §8), with the "Uncertainty stated" row saying what is shown |

A status is never turned into a percentage. A detection rule does not change
because of the error field: the method stays the published definition, and a
marginal detection is described by its values and threshold, which the event
page draws.

The evidence panel is the only place the number appears (D36).

### 4. Heatwaves on a record from 2020

Marine heatwaves stay in V1 (D94, "Lets keep heatwaves in, get what we need to
get calculations done"). The definition compares each day with thresholds from
thirty years, and V1 holds days from 2020 (D93).

**The reading used here.** The coordinating session reads D94 as follows, and
the owner confirmed that reading (D94): the thirty baseline years,
1982 to 2011, and 1991 to 2020 for the second baseline of D37 and D59, are
fetched once and reduced to the thresholds the definition needs. On 30 December
2026 it was decided that the server keeps the raw daily files from 1 January
2016, and that a comparison record of 1982 to 2019 is kept
([RFC-023](RFC-023-data-products.md)). V1 stores and shows days from 2020, and events are
detected and shown from 2020. The method itself is
[RFC-014](RFC-014-sources.md)'s.

What follows from that reading:

- **An event already running on the first day held** has no true start in V1:
  its start date and day count say when the record begins, not when the event
  did. A page has to say so for such an event; how it words it is not decided.
- **"How unusual is this"** can be stated against the baseline's thresholds, by
  anomaly, category and threshold. No rank against all past events is possible:
  "the longest" or "the strongest" is true only of the days from 2020, and says
  so.
- **The baseline fetch is one large run.** The two baselines together are 1982
  to 2020, 14,245 days. Measured on 26 December 2026 on the development machine,
  the download took about 3.5 hours and holds 23.9 GB
  ([findings](../research/findings/2026-12-26-real-load.md)).
- **What is kept of the baseline years** is the thresholds, the comparison
  record and, on the server, the raw files from 2016. The server does not need
  the files of 1982 to 2015; rebuilding the thresholds or the record does. What
  becomes of them, against the rule that raw files are kept unchanged
  (TA §constraints/raw-files-immutable), and what the thresholds' evidence names
  are open (O104).

## Alternatives considered

- **Ignore the field until a page needs it.** Cheapest, and recoverable from
  the raw files. Set aside because the file is already read, and a later load
  means recomputing every aggregate over every day held.
- **No heatwaves until the long record is loaded.** No baseline fetch. Set
  aside by D94.
- **A detection on the provider's daily difference from normal,** which needs
  no old data. Set aside: it is not the published definition, which compares
  with a 90th percentile for the place and day of year.
- **A plus-or-minus beside every figure.** Set aside because the region figure
  is a bound and not an interval, most other figures have no published error,
  and a mix of marked and unmarked numbers reads as if the unmarked were exact.
- **Bathys's own uncertainty model,** combining errors with an assumed
  correlation length. Set aside: Bathys has no basis for the length, and the
  result would be a claim of its own.
- **Only the hand-written robustness rating.** Set aside because it cannot say
  anything about one value on one day, which the data can.

## Trade-offs

- A column per error in three tables, and their storage, for a number few
  readers open.
- An upper bound overstates the error of a large region. It may look as if the
  global figure is much less certain than it is.
- Products with and without an error field are treated differently on the same
  page.

## Open questions

1. What a detected event's evidence shows beside its peak: the estimate of
   the peak day, or of each day of its line.
2. What `err` is exactly, its units and its behaviour over sea ice: to be read
   from the file and the provider's documentation before anything is printed.
3. Whether the global and large-region figures show the bound at all, or only
   cells and events.
4. Which other sources publish an error or a quality flag, per source review
   (RFC-014), and whether a flag such as GEBCO's measured or interpolated is
   shown the same way.
5. What a threshold's evidence names where the baseline files are not at hand
   (open: O104).
6. How a page words an event that was already running on the first day held.

## Closing evidence

At the gate of part 2, the data side, for the jobs: the attributes of `err`
quoted from a fetched file; the field stored for one year of days with its
null count; a rebuild from raw files giving the same values; and the measured
size of the bound beside the figures for a global, a regional and a cell
value, so that question 3 is answered on numbers. For section 4: the measured
time and size of the baseline fetch, and the events running on 1 January 2020
counted.

At the same gate, for Pulse and the event page: the evidence panel with and
without an error, checked against the stored row by a test.

## How this closes

- ADR: what is stored for an observation's uncertainty, how it is aggregated
  and how a page states it (OQ-40).

## Links

- [TA §contracts](../adr/BA_TA.md)
- [BA-03 §1](../concept/BA-03-data-catalog.md),
  [BA-04 §14.3.1 and §21](../concept/BA-04-technical-architecture.md),
  [BA-05 §8](../concept/BA-05-design-system.md)

## Changelog

- v0.8 · 2026-12-30 · §4: the server keeps the raw files from 2016 and a comparison record of 1982 to 2019 is kept
  (decided). O104 stays open for the files of 1982 to 2015.
- v0.7 · 2026-12-26 · How a detected heatwave is stated in V1 (D163, D175; section 4): the share of the ocean is
  dated a week back and its evidence says it can change once; the strong areas say that moderate heatwaves are not
  listed; a place's line comes from its own cell on the newest day, preliminary where the data is.
- v0.6 · 2026-12-26 · §4 gives the measured time and size of the baseline download in place of arithmetic.
- v0.5 · 2026-12-25 · The owner confirmed the reading of D94 (the baseline years read once); whether the raw files are
  discarded stays open (O104). The day file is built and carries the error estimate (D96).
- v0.4 · 2026-12-25 · V1 loads from 2020 (D93), and heatwaves stay (D94), with the coordinating session's
  unconfirmed reading that the baseline years are read once for thresholds: its consequences in section 4. The day's
  map file carries the error estimate (D95, D36). Open: O104.
- v0.3 · 2026-12-25 · The question of display is closed by D36: stored from
  the first day, shown in the evidence panel only; routes return `err` beside
  the value.
- v0.2 · 2026-12-24 · Closing slice named: part 2, the data side (D20). The columns are cited from TA; showing the number is marked open (O34).
- v0.1 · 2026-12-24 · First draft, in the definition pass.
