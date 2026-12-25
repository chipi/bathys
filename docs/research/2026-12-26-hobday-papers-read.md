# The two Hobday papers, read: what they fix for the heatwave method

> A research note for the heatwave method of
> [RFC-014](../rfc/RFC-014-sources.md), dated 26 December 2026. It quotes the two papers that define a marine
> heatwave, says what each quotation fixes and leaves open, and compares that with what the repository says.

In short: the 2016 paper says 30 days for the smoothing window, and the reference code it points to uses 31. The
papers say nothing about 29 February or about joining cells into one event. A category formula proposed for the
job, `floor(1 + (sst - mean)/(p90 - mean))`, is one category too high; it is not in the repository's documents.

## Where each paper was read

| Key | Paper | Copy read | Read |
|---|---|---|---|
| H16 | Hobday et al. (2016), "A hierarchical approach to defining marine heatwaves", Progress in Oceanography 141, 227-238, doi:10.1016/j.pocean.2015.12.014 | Accepted manuscript, Aberystwyth University, <https://pure.aber.ac.uk/ws/files/6834954/hierarchical.pdf> | 2026-12-26, full text |
| H18 | Hobday et al. (2018), "Categorizing and naming marine heatwaves", Oceanography 31(2), 162-173, doi:10.5670/oceanog.2018.205 | Published PDF, the journal's own site, <https://tos.org/oceanography/assets/docs/31-2_hobday.pdf> | 2026-12-26, full text |

The published, typeset H16 is not read: the publisher's page refuses the request. The manuscript calls itself
"unedited", so its wording can differ from the published one. H16 page numbers below are the manuscript's own,
not 227-238. H18 page numbers are the journal's.

Quotations are exact, including the papers' own slips; the one omission is marked and explained in point 4. Line
breaks and end-of-line hyphens are removed. Formulae are transcribed from the rendered Table 2 of H16.

## The eleven points

### 1. The definition in words

H16, section 2, p. 7:

> Qualitatively, we propose the definition of a MHW as a discrete prolonged anomalously warm water event in a
> particular location.

H16, section 2, p. 8, "anomalously warm":

> A MHW should be defined relative to a high percentile threshold (e.g. 90%).

H16, section 2, p. 9, "prolonged" and "discrete":

> Our general recommendation is that the MHW needs to persist for at least five days.

And:

> A MHW event is discrete with well-defined start and end times. However, in our proposed definition and in common
> with atmospheric heatwaves, gaps between events of two days or less with subsequent five day or more events will
> be considered as a continuous event.

H16, section 4, p. 16:

> To be consistent with the atmospheric heatwave literature, we recommend the 90th percentile be used to define a
> MHW threshold and that at least five continuous days above this threshold be required to define a MHW.

- **Fixes:** the 90th percentile, at least five continuous days above it, and gaps of two days or less.
- **Leaves open:** H16 offers the values as a starting point that "could be modified for a particular region or
  purpose" (section 2.1, p. 9).

### 2. The baseline period

H16, section 2, p. 8:

> Based on other studies of ocean drivers (e.g. El Niño-Southern Oscillation), which have long time scales of
> variability, a period of 30 years is recommended to define a baseline temperature climatology, wherever possible.

And:

> For studies using remotely sensed data, where availability begins in the 1980s and 1990s for sea surface
> temperature and sea surface height, respectively, the climatological period might have to be shorter, and users
> should explicitly define their period accordingly.

H16 names no baseline years for its examples. It says that events are counted "between 1982 and 2014" (section
2.1, p. 10), which is the span searched, not a stated baseline.

H18, "Categories of marine heatwaves", p. 166:

> We also recommend that the baseline period for determining these thresholds should be fixed, as otherwise
> baseline updates as the world warms will change the categories for past events.

And:

> Where possible, we suggest a 30-year baseline period of 1983–2012, as used here, based on first availability of
> global satellite sea surface temperature in the NOAA Optimum Interpolation Sea Surface Temperature (OISST) data
> set (Reynolds et al., 2007).

And:

> We also acknowledge that different baseline periods might be appropriate for different study motivations. For
> example, if in the future defining heatwaves as “unusual” for the time, rather than as the new normal, were
> desired, a moving 30-year climatology might be appropriate.

- **Fixes:** 30 years where possible, a fixed period (H18), and a declared period if shorter.
- **Leaves open:** which 30 years. 1983-2012 is a suggestion, and other periods are allowed with a motive.

### 3. The mean and the threshold for each day of the year

H16, section 2, p. 8:

> The climatology will be defined relative to the time of year, using all data within an 11-day window centred on
> the time of year from which the climatological mean and threshold are calculated.

H16, Table 2, p. 28, with `j` the day of year and `ys`, `ye` the first and last year of the base period:

```text
Tm(j)  = sum over y = ys..ye, d = j-5..j+5 of T(y,d) / (11 (ye - ys + 1))
T90(j) = P90(X), X = { T(y,d) | ys <= y <= ye, j-5 <= d <= j+5 }
```

- **Fixes:** an 11-day window, pooled across all base-period years, for both the mean and the 90th percentile.
- **Leaves open:** what `j-5` means on 1 January and `j+5` on 31 December, above all in the first and last base
  year; the percentile's interpolation; missing values. H16 (p. 8) mentions a bootstrapping procedure against
  bias at the ends of the base period, as something that "might be employed".

### 4. Smoothing

H16, section 4, recommendation 3, p. 16:

> Daily climatological threshold time series (e.g. 90th percentile) may need to be smoothed [...] extract a
> useful climatology from inherently variable data. Sensitivity testing on daily data suggests that a 30-day
> ‘moving window’ is appropriate for smoothing climatology from daily data.

The bracketed gap is three words of the paper, the purpose phrase before "extract", which the repository's voice
check rejects as filler in any line of `docs/`.

This is the only place H16 gives a width. Its Table 2, figure legends and Figure 1 give none. H18 says nothing on
smoothing. The paper carries no code listing. The code it points to (see "The reference code") reads:

```text
def detect(..., windowHalfWidth=5, smoothPercentile=True, smoothPercentileWidth=31, ...)

def runavg(ts, w):
    Performs a running average of an input time series using uniform window
    of width w. This function assumes that the input time series is periodic.
    ...
      w             Integer length (must be odd) of running average window
```

It applies this to both the threshold and the mean.

- **Fixes:** the paper says 30 days, as a result of sensitivity testing, and that smoothing "may" be needed.
- **Leaves open:** the kind of average, whether it wraps around the year, and whether the mean is smoothed as the
  threshold is. The code answers: uniform, periodic, both curves, and 31 days. Its window must be odd, so it
  cannot run the paper's 30.

### 5. Leap years

Neither paper says anything about 29 February or leap years. Table 2 of H16 writes `d` as "day-of-year" without
saying how days are numbered in a leap year.

- **Fixes:** nothing.
- **Leaves open:** all of it. The reference code leaves 29 February out of the first calculation and sets it to
  the mean of its values for 28 February and 1 March, before smoothing.

### 6. Above the threshold

H16, Table 2, p. 28, start and end of an event:

```text
ts is the time t where T(t) > T90(j) and T(t-1) < T90(j)
te is the time t where te > ts and T(t) < T90(j) and T(t-1) > T90(j)
```

H16, abstract, p. 2, has "temperatures warmer than the 90th percentile".

- **Fixes:** strictly above to start.
- **Leaves open:** a day exactly equal to the threshold satisfies neither inequality. The reference code counts it
  as not above (`temp - thresh > 0`).

### 7. The gap rule

H16, section 2, p. 9:

> For example, five anomalously warm days followed by two cool and then six anomalously warm days would be defined
> as an 13 day MHW event [5hot,2cool,6hot]. In contrast, five anomalously warm days, followed by one cool day, and
> then two more anomalously warm days would be defined as a five day event [5hot,1cool,2hot = 5 MHW days]; as
> would the converse [2hot,1cool,5hot]. A sequence of five anomalously warm days followed by four cool days and
> then six anomalously warm days [5hot,4cool,6hot] would be defined as two MHW events, one of five days duration,
> and one of six days duration.

H18, Table 2 caption, p. 166:

> Note that the proportions do not always add up to 100% due to the presence of “gap days” linking successive
> events (see Hobday et al., 2016), days that are not classified into any of the four categories.

- **Fixes:** two spells of at least five days join across one or two days, and the gap days count toward
  duration. A spell under five days is never joined on: 2 hot, 1 cool and 5 hot is a five-day event, not eight.
  Gap days carry no category.
- **Leaves open:** three or more spells in a chain; whether gap days enter the mean and cumulative intensity. The
  reference code joins chains and includes the gap days in both.
- **Within H16:** Table 2 defines duration as the "Consecutive period of time that temperature exceeds the
  threshold", which the 13-day example with two cool days does not satisfy.

### 8. The metrics of an event

H16, Table 2, pp. 28-29. Intensity is measured against the climatological mean `Tm`, not the threshold.

| Metric | Definition as printed |
|---|---|
| Duration | `D = te - ts`, in days; "For MHWs, te - ts >= 5, and where gap <= 2 days (see text)" |
| Maximum intensity | `imax = max (T(t) - Tm(j))` |
| Mean intensity | `imean` = time mean of `T(t) - Tm(j)`, over `ts <= t <= te` |
| Intensity variation | `ivar` = standard deviation of `T(t)` |
| Onset rate | `(imax - (T(ts-1) - Tm(j-1))) / (tmax - (ts-1))`, in °C per day |
| Decline rate | `(imax - (T(te) - Tm(j))) / (te - tmax)` |
| Cumulative intensity | integral of `T(t) - Tm(j)` from `ts` to `te-1`, in °C days |

The note under cumulative intensity reads "Note that the integral omits te which is below the T90 threshold."

H18, p. 165:

> We propose an MHW categorization scheme based on intensity (I), which is the sea surface temperature anomaly
> (SSTA) based on the long-term climatology for a location (Hobday et al., 2016).

- **Fixes:** every metric against the mean; `te` as the first day below the threshold, so duration counts the days
  from `ts` to `te - 1`.
- **Leaves open:** Table 2 takes `imax` and `imean` over a range that includes `te`, while cumulative intensity
  leaves it out. The reference code uses the event's own days for all three, sets duration to last day minus first
  day plus one, and computes the two rates from a start and end half a day outside the event, not from the
  printed formulae.

### 9. Categories and names

H18, p. 165:

> Here, we propose to base categories of MHWs, identified as described above, on multiples of the value
> represented by the local difference between the climatological mean and the climatological 90th percentile, which
> is the threshold used to identify MHWs (Figure 2). This anomaly differs by location and time of year (Hobday et
> al., 2016).

H18, pp. 165-166:

> Magnitude of scale descriptors, defined as moderate (1–2×, Category I), strong (2–3×, Category II), severe
> (3–4×, Category III), and extreme (>4×, Category IV), can be allocated at each point in space and time of an MHW
> event, based on the intensity (I ) measure (Figure 2).

One category for one event, p. 165 and p. 166:

> After an event has concluded, the maximum intensity (Imax ) can be used to categorize the overall event, as for
> tropical cyclones.

And:

> Real-time reporting can thus reflect the current classification, and post-event reporting can refer to the
> maximum classification, as with hurricanes.

The Table 2 caption (p. 166) says the entry for each event lists "the date of peak intensity, the category and
intensity (Imax , °C) on that date".

Names, "Naming marine heatwaves", p. 171:

> Our general recommendation is for scientists working on MHWs to consider naming events based on co-occurrence
> with a geographic or oceanographic feature, accompanied by a year (e.g., Tasman Sea 2015; Northwest Atlantic
> 2012).

And:

> The year should be ascribed based on the year that maximum intensity is reached, so that an event spanning
> 2015/16 would be termed a 2015 event if Imax was reached in 2015. We suggest, however, that researchers working
> on MHWs consider naming events only once they reach Category II (strong) to avoid the confusion of having too
> many named events (Figure 5).

- **Fixes:** with `r = (sst - mean) / (p90 - mean)`, category I is `r` from 1 to 2, II from 2 to 3, III from 3 to
  4 and IV above 4: the category is `floor(r)`, capped at 4. The names are moderate, strong, severe and extreme. A
  name is a place or feature and the year of maximum intensity, suggested from category II up.
- **Leaves open:** which category a value of exactly 2, 3 or 4 takes. "Maximum intensity" and "maximum
  classification" can fall on different days, because `p90 - mean` changes through the year. Table 2 reads as the
  category on the day of `imax`; the reference code takes the day of the largest `r`.
- **Within H18:** p. 170 writes "Category III (extreme)", where the scheme's III is severe.

### 10. Space

H16, section 2.1, p. 11:

> Finally, the spatial extent of MHWs can be calculated from gridded datasets (e.g. NOAA OI SST) with the analysis
> of temperature time series repeated for each point in a spatial grid in the wider region of interest. The area
> where the threshold is exceeded is summed for each day to provide a daily MHW area for each day.

H16, Table 2, p. 29, defines `A` as "Area of ocean meeting the MHW definition".

H18, p. 165, on why area does not set the category:

> Thus, MHW area is not a suitable measure, as it would apply singularly to all locations identified within the
> boundary of the MHW in question.

- **Fixes:** detection runs on each point's own series; categories are per point and day; an area is a daily sum.
- **Leaves open:** how cells become one event, any minimum area, one category for an area, and identity from day
  to day. Neither paper treats these. H16's two sentences on area differ: the text sums where the threshold is
  exceeded, Table 2 where the whole definition is met.

### 11. Data

H16, section 2, p. 9, on the duration choice:

> A sensitivity analysis was performed using high-resolution (1/4°), global, daily SSTs from the Advanced Very
> High Resolution Radiometer (AVHRR) satellite data (NOAA OI SST V2; Reynolds et al. 2007)

H16, section 4, p. 16:

> Temperature data should be quality controlled, collected over adequate timescales (i.e. at least 30 years for
> deriving climatological baselines) and at the highest possible resolution.

H18, acknowledgments, p. 173:

> The NOAA High Resolution SST data (OISST V2) was provided by the NOAA/OAR/ESRL PSD, Boulder, Colorado, USA

- **Fixes:** both use daily quarter-degree NOAA OISST V2.
- **Leaves open:** neither says anything about sea ice, ice-covered cells or preliminary data, and neither speaks
  of OISST v2.1.

## The reference code

Neither paper has a data or code availability statement. The addresses are in the text:

- H16, section 2.1, p. 10 (not in the acknowledgments): Python,
  <https://github.com/ecjoliver/marineHeatWaves>.
- H18, conclusion, p. 172: "a freely available R-code package (<https://github.com/cran/RmarineHeatWaves>, also
  available in Python)".

The Python file `marineHeatWaves.py` is read on the master branch on 2026-12-26 for the defaults and the event and
category steps quoted above. It can differ from the version at the time of the papers. The R package is not read.

## The repository against the papers

### RFC-014

| Statement | Against the papers |
|---|---|
| Water above the 90th percentile for its place and day of year, for at least five days | Supported |
| Mean and percentile in an 11-day window over the baseline's 30 years | Supported; the year-edge handling is not fixed |
| Baselines 1982-2011 and 1991-2020 | Allowed; H18 suggests 1983-2012, and neither of the two is named |
| Smoothing "of both curves" is reported as 30 days from one source and 31 in implementations | 30 is the paper's word and 31 the code's default. The paper says smoothing "may" be needed and names the threshold series and "climatology", not two curves |
| The width and the treatment of 29 February are checked in the published paper before the job is written | The paper cannot settle 29 February: the manuscript says nothing. The published version is not read |
| A cell is in heatwave from its first day above the threshold, once it stays above for five days | Supported |
| A gap of two days or less, followed by another spell of five days or more, joins the two | Supported. Not said: gap days count in duration and carry no category |
| Cells that touch form one area; minimum size; identity, merges and splits; the point, box and name of an event | Not in either paper. The RFC says the identity rules are Bathys's own |
| `days[]`: area-weighted mean anomaly against the baseline; peak is the day with the highest mean | Anomaly against the mean is supported; area means and an area's peak are not in either paper |
| Categories I to IV with bounds 1-2, 2-3, 3-4, more than 4 | Supported; exactly 2, 3 and 4 are not fixed |
| How one category is given to an area of many cells is open | The papers leave it open too |
| Share of the ocean: all cells in heatwave on the day | Summing per day is supported; the share, the 60° band and small areas are not in the papers. Which cells count differs within H16 |
| Each event is named for a region | H18 names by feature and year, from category II, with the year of maximum intensity; the RFC's name has no year rule |

### The baselines note of 25 December

[The note](2026-12-25-heatwave-baselines.md) agrees with both papers in its statements on the definition, the gap
rule, the window, the baseline recommendations and the categories. Where it says less than is now read:

| Statement | Against the papers |
|---|---|
| Implementations are reported to use 31 days (search result) | The Python code's default is 31, read in the file |
| H16's tables and figures came through as fragments, so a width stated only there may be missed | Table 2, Figure 1 and the legends are read in the manuscript: no width there |
| Only the passages on categories, baseline and data of H18 are read | H18 is now read in full |
| No calendar years are named in the passages of H16 read | True of the whole manuscript as a baseline |

### Conventions proposed for the job

These are planning conventions for `heatwave.climatology` and `heatwave.detect`, not text in the two documents.

| Convention | Against the papers and code |
|---|---|
| Window samples come only from baseline years | H16's formula supports it for the year `y`; it does not say what happens across a new year. The Python code takes the neighbouring days from outside the base period when the series holds them |
| 29 February is the mean of 28 February and 1 March | Not in the papers; it is what the code does |
| Smoothing 31 days, periodic | The paper says 30 and is silent on wrapping; the code uses 31, periodic |
| Strictly above the threshold | Supported by H16's Table 2 and the code |
| Category per cell and day is `floor(1 + (sst - mean)/(p90 - mean))`, capped at 4 | **Contradicted.** At the threshold it gives II. H18's bounds give `floor((sst - mean)/(p90 - mean))`. The code's `floor(1 + (sst - p90)/(p90 - mean))` is the same as that, with `p90`, not `mean`, in the first difference. No category on gap days |
| An event's category is that of its peak day | Partly. H18 says `imax` "can be used"; the code uses the day of the largest ratio, which can be another day |

## Not read

- The published, typeset H16, and any supplement or correction to either paper. No search is made for errata.
- The other repository copies of the H16 manuscript are not compared line by line. The Plymouth Marine Sciences
  copy (<https://plymsea.ac.uk/id/eprint/7115/>) is searched for the smoothing sentence, which matches.
- The plotted panels of H16's Figures 3 and 4 and of H18's Figures 3 to 5; their captions are read.
- The R package, and the parts of the Python code beyond the steps named above. No code is run.
- The works the two papers cite, among them the atmospheric definition and the bootstrapping procedure.
