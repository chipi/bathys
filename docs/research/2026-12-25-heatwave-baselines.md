# Marine heatwave baselines: what the definitions and services use

> A research note for the owner's choice of baseline for heatwave detection
> and anomaly maps, dated 25 December 2026. **[read]** means the page or PDF
> was opened and the words seen; **abstract** means only the abstract was
> read; **[snippet]** means a search result only, and is not settled;
> **[single]** means one source supports the fact.

In short: the anomaly field in NOAA's daily OISST files is measured against
1971–2000, so that label on the maps is correct. No heatwave service read
here detects heatwaves against 1971–2000, and OISST alone cannot do it.

## Source keys

| Key | Source |
|---|---|
| H16 | Hobday et al. 2016, Progress in Oceanography 141, accepted manuscript, <https://pure.aber.ac.uk/ws/files/6834954/hierarchical.pdf> |
| H18 | Hobday et al. 2018, Oceanography 31(2), <https://tos.org/oceanography/assets/docs/31-2_hobday.pdf> |
| MHT | Marine Heatwave Tracker application, <https://tracker.marineheatwaves.org/MHW/> |
| PSL | NOAA Physical Sciences Laboratory, marine heatwaves, <https://psl.noaa.gov/marine-heatwaves/> |
| CRW-HW | Coral Reef Watch, Marine Heatwave Watch duration page with its methodology, <https://coralreefwatch.noaa.gov/product/marine_heatwave/index_duration-cat01-gap02d.php> |
| CRW-M | Coral Reef Watch, 5 km methodology, <https://coralreefwatch.noaa.gov/product/5km/methodology.php> |
| CRW-A | Coral Reef Watch, SST anomaly on a 1991–2020 baseline, <https://coralreefwatch.noaa.gov/product/5km/index_5km_ssta_clim19912020.php> |
| MOI | Mercator Ocean International, Ocean Temperature Bulletin, June 2026, <https://www.mercator-ocean.eu/bulletin/ocean-temperature-bulletin-june-2026/> |
| C3S | Copernicus Climate Change Service, European State of the Climate 2025, ocean, <https://climate.copernicus.eu/esotc/2025/ocean> |
| IMOS | IMOS AusTemp Marine Heatwave Data Product v1.0, March 2026, <https://content.aodn.org.au/Documents/IMOS/Data_product/AusTemp-Heatwave_v1.0.pdf> |
| NCEI | NCEI OISST product page and its questions, <https://www.ncei.noaa.gov/products/optimum-interpolation-sst> |
| ATBD | NOAA CDR algorithm description for OISST (revision dated 2013), <https://www.ncei.noaa.gov/pub/data/sds/cdr/CDRs/Sea_Surface_Temperature_Optimum_Interpolation/AlgorithmDescription_01B-09.pdf> |
| ERD | NCEI ERDDAP metadata for the daily OISST v2.1 dataset, <https://www.ncei.noaa.gov/erddap/griddap/ncdc_oisst_v2_avhrr_by_time_zlev_lat_lon.das> |
| B16 | Banzon et al. 2016, Earth System Science Data 8, <https://essd.copernicus.org/articles/8/165/2016/essd-8-165-2016.pdf> |
| B14 | Banzon et al. 2014, Journal of Climate 27, <https://doi.org/10.1175/JCLI-D-14-00293.1> |
| A23 | Amaya et al. 2023, Nature 616, comment, <https://www.mjacox.com/wp-content/uploads/2023/04/Amaya_Nature_2023.pdf> |
| O21 | Oliver et al. 2021, Annual Review of Marine Science 13, <http://passage.phys.ocean.dal.ca/~olivere/docs/Oliver_2021_ARMS_MarineHeatwaves.pdf> |
| J19 | Jacox 2019, Nature 571, <https://www.nature.com/articles/d41586-019-02196-1> |
| WMO | WMO page on climatological normals, <https://community.wmo.int/site/knowledge-hub/programmes-and-initiatives/climate-services/wmo-climatological-normals> |
| WMO-1203 | WMO Guidelines on the Calculation of Climate Normals, 2017, <https://www.ncei.noaa.gov/data/normals-old/WMO/Guidelines%20for%20the%20Calculation%20of%20Climate%20Normals.WMO%20No1203_en.pdf> |

## 1. The definition

- A marine heatwave is defined against a baseline climatology and a threshold
  for the time of year. H16 recommends the 90th percentile. [read] H16
- Duration: at least five days. [read] H16
- Gap rule: a gap of two days or less, followed by another spell of five days
  or more, is one event. Five hot, two cool and six hot days are one 13-day
  event; a four-day gap makes two events. [read] H16
- Climatology window: all data within an 11-day window centred on the day of
  year give the mean and the threshold. [read] H16
- Smoothing: H16 says that sensitivity testing suggests a 30-day moving window
  for smoothing the daily climatology and threshold. [read] H16 [single].
  Implementations are reported to use 31 days. [snippet]
- Baseline: 30 years is recommended "wherever possible", and a shorter record
  must be declared. No calendar years are named in the passages read. [read]
  H16
- H18 recommends that the baseline for the thresholds be fixed, because
  updating it "will change the categories for past events". [read] H18
- H18 suggests, where possible, 1983–2012, the period it uses, with NOAA OISST
  V2. It adds that a moving 30-year climatology might be appropriate if
  heatwaves are meant as unusual for their time rather than as departures
  from an older normal. [read] H18
- Categories are multiples of the local difference between the climatological
  mean and the 90th percentile: I moderate (1–2 times), II strong (2–3 times),
  III severe (3–4 times), IV extreme (more than 4 times). [read] H18

## 2. What each service uses

### The OISST `anom` field

This is the field the site's maps show.

- The anomaly in the daily files is measured against the 1971–2000 base
  period. NCEI says the climatology comes from NCEP, is interpolated to the
  quarter-degree daily grid from a 1-degree monthly file, and is described in
  Xue et al. 2003. [read] NCEI
- The current ERDDAP metadata says "Climatology is based on 1971-2000 OI.v2
  SST". [read] ERD
- It is built from two parts: weekly OISST v2 for 1982–2000 and an in situ
  climatology for 1971–2000. [read] ATBD. The in situ part covers 1971–1981,
  before the satellite record. [read] B16
- B16 says a climatology from daily OISST (1982–2011) "is now available and is
  more suitable to use with this data set", and that it "will be used in the
  next version". [read] B16. The 2026 pages above still say 1971–2000.
  [read] NCEI, ERD
- The 1982–2011 daily climatology is reported to differ from the 1-degree one
  by more than 0.6 °C where gradients are strong. [snippet] B14

### Heatwave services

- **Marine Heatwave Tracker.** The application offers two baselines, 1982–2011
  (selected by default) and 1991–2020, and dates from 1 January 1982. [read]
  MHT [single]. That it runs on OISST v2.1 with the Hobday method is reported
  by search results only. [snippet] MHT
- **NOAA PSL.** Data: daily OISSTv2, regridded to 1 degree. Climatology and
  linear trend: 1991–2020. The page offers the trend kept or removed. It says
  that with fixed thresholds, occurrence increases "two to threefold" over the
  period if the warming trend is not accounted for. [read] PSL. Its method is
  not Hobday's: it takes 30-day mean anomalies, a 90-day window and the 90th
  percentile. [read] PSL
- **Coral Reef Watch, Marine Heatwave Watch.** Data: CoralTemp, 5 km.
  Climatology: the daily average and 90th percentile of 1985–2012, 28 years,
  in an 11-day window. Categories after Hobday 2018; events need five days,
  with gaps of up to two days. [read] CRW-HW [single]. The page applies no
  re-centring and gives no reason for stopping at 2012. CoralTemp begins in
  1985. [read] CRW-A
- **Coral Reef Watch, bleaching suite SST anomaly.** This is where the baseline
  is not a plain mean. Monthly means from 1985–2012 are re-centred by a linear
  regression to 1988.286, the centre of the years 1985–1990 plus 1993. CRW's
  reason: enough years to capture variability, while keeping the baseline of
  its earlier 50 km product, set when satellite data covered only 1985–1993.
  [read] CRW-M
- **Coral Reef Watch, second SST anomaly.** A parallel product on 1991–2020,
  released 1 June 2026. [read] CRW-A [single]. One sentence on that page says
  the values run to "December 31, 2000" and the next says 1991–2020; the first
  reads as a typing error.
- **Mercator Ocean (Copernicus Marine).** Climatology 1993–2022 from the
  GLORYS12 reanalysis, current values from the GLO12 analysis; 90th percentile,
  five consecutive days, categories adapted from Hobday 2018. [read] MOI. A
  November 2024 bulletin used 1993–2016. [snippet]
- **Copernicus Climate Change Service.** "Marine heatwaves are defined relative
  to the 1991–2020 reference period", with the C3S SST dataset v1.0. The page
  read states no percentile or duration. [read] C3S
- **IMOS AusTemp (Australia).** Data: IMOS L3S night-time SST. Climatology and
  90th percentile: SSTAARS daily. Categories after Hobday 2018; the document
  states no duration rule. [read] IMOS. SSTAARS is reported to cover
  1992–2016. [snippet]
- **Bureau of Meteorology (Australia).** It publishes marine heatwave forecasts
  from its ACCESS-S2 system. [snippet] Its baseline was not found.

## Comparison

| Service | Data | Baseline period | Fixed or shifting | Detection rule | Source key and mark |
|---|---|---|---|---|---|
| Hobday 2016 and 2018 (definition) | Any; OISST V2 in H18 | 30 years; H18 suggests 1983–2012 | Fixed recommended (H18) | 90th percentile, 5 days, 2-day gap, 11-day window | H16, H18 [read] |
| OISST `anom` field | OISST v2.1 | 1971–2000 | Fixed | None; anomaly only | NCEI, ERD, ATBD [read] |
| Marine Heatwave Tracker | OISST v2.1 [snippet] | 1982–2011 (default) or 1991–2020 | Fixed | Hobday [snippet] | MHT [read] for baselines |
| NOAA PSL | OISSTv2 at 1 degree | 1991–2020 | Fixed years; optional trend removal | 30-day mean anomaly above 90th percentile, 90-day window | PSL [read] |
| CRW Marine Heatwave Watch | CoralTemp 5 km | 1985–2012 | Fixed | Hobday: 90th percentile, 5 days, 2-day gap | CRW-HW [read] |
| CRW bleaching SST anomaly | CoralTemp 5 km | 1985–2012 re-centred to 1985–1990 plus 1993 | Fixed | None; anomaly only | CRW-M [read] |
| CRW second SST anomaly | CoralTemp 5 km | 1991–2020 | Fixed | None; anomaly only | CRW-A [read] |
| Mercator Ocean bulletin | GLO12 against GLORYS12 | 1993–2022 | Fixed within an edition; has changed | 90th percentile, 5 days | MOI [read] |
| C3S climate report 2025 | C3S SST v1.0 | 1991–2020 | Fixed | Not stated on the page | C3S [read] |
| IMOS AusTemp | IMOS L3S | SSTAARS (1992–2016 [snippet]) | Fixed | 90th percentile; no duration rule stated | IMOS [read] |

## 3. Fixed against shifting baselines

**Fixed.** Heat is measured against one past period, so long-term warming
counts towards heatwaves. This suits organisms with fixed temperature limits
or slow adaptation, such as corals, and it keeps past events' categories
stable. [read] A23, O21, H18

**Shifting or detrended.** "Normal" follows the recent climate, so a heatwave
stays a rare, temporary event and warming is reported separately. A23, written
by members of a NOAA task force, argues that only this should be called a
marine heatwave, that the fixed kind should be called "total heat exposure",
and that constant alarm may desensitise the public. It warns that under a
fixed baseline the ocean tends towards a permanent heatwave state. [read] A23.
J19 is cited as recommending a moving baseline. [read] O21, citing J19

O21 treats the two as complementary, chosen by the question asked. [read] O21.
The debate is not closed.

For "area of the ocean in a heatwave today":

- With a fixed baseline the figure includes warming since the baseline. It
  tends to rise over the years, and the older the baseline, the larger it is
  expected to be. It answers "how much of the sea is unusually warm compared
  with that period". [read] A23, PSL
- With a shifting or detrended baseline the figure answers "how much is
  unusually warm for today's climate". It is smaller in a warming sea and does
  not show the warming itself. [read] A23
- Either way the figure cannot be compared with another site's unless the
  dataset, the baseline and the duration rule match.

## 4. What OISST v2.1 alone allows

- The record starts on 1 September 1981. [read] NCEI. The first complete year
  is 1982, and the last complete year today is 2025.
- A complete 30-year baseline from the daily record can be any from 1982–2011
  to 1996–2025. That includes 1983–2012 and 1991–2020. This is arithmetic on
  the dates above.
- 1971–2000 percentiles cannot be computed from it: the years before September
  1981 are absent.
- A "1971–2000" anomaly map is possible only because NOAA supplies the
  climatology, from OI.v2 weekly analyses and in situ data (section 2).
  [read] ATBD. It gives a mean for the anomaly, not a daily distribution from
  which to take a 90th percentile; a 1971–2000 threshold would need a
  different, longer daily dataset.

## 5. Climate normals

The current WMO climatological standard normal is 1991–2020: the most recent
30-year period ending in a year that ends in 0. The period 1961–1990 is kept
as the standard reference for long-term climate change assessment. [read] WMO,
WMO-1203

## What the site's documents say today

- Anomaly maps are labelled "against 1971-2000".
- An event page says "1982-2011".
- A current climate normal is 1991-2020.

## Options for the site

No option is recommended here.

| Option | Numbers comparable to | Cost | What the page must label |
|---|---|---|---|
| A. Detect against 1982–2011; maps keep the provider's 1971–2000 anomaly | Heatwaves: the Tracker's default. Maps: NOAA's OISST anomaly | Two baselines; the same water shows two anomalies. Needs the 1982–2011 daily files | Both periods, each beside its figure; the event page says its anomaly is not the map's |
| B. 1991–2020 for detection and maps | The Tracker's second setting; C3S and PSL in period, though their data or method differ; WMO's normal | The site computes its own anomaly instead of showing `anom`. Recent warm years are in the baseline, so anomalies and heatwave area are expected to be smaller than under A | "1991–2020, computed by this site from NOAA OISST v2.1" |
| C. 1982–2011 for detection and maps | The Tracker's default; close to H18's 1983–2012 | The site computes its own anomaly; the period is not the WMO normal | "1982–2011, computed by this site from NOAA OISST v2.1" |
| D. Show Coral Reef Watch's heatwave product as published | CRW Marine Heatwave Watch exactly | No detection of the site's own; a second dataset and grid beside OISST; a 1985–2012 baseline; its terms for this use need checking | CRW's credit, 1985–2012, CoralTemp; and that the anomaly map is a different product |

A detrended or moving-baseline figure can be added to A, B or C as a second
number, as PSL does. It costs a second method to explain.

Facts that would tip the choice:

- What the headline is meant to say: unusual against a fixed past (A, B, C, D),
  or unusual for now (a detrended figure as the headline).
- Which outside figure readers are likely to check it against: the Tracker
  points to A or C, C3S to B, Coral Reef Watch to D. Mercator's 1993–2022 and
  reanalysis are matched by none of these options.
- Whether the maps must show the provider's field untouched: that keeps
  1971–2000 and leads to A or D.
- Whether one baseline on every page matters more: that leads to B or C.
- Whether past events' categories must stay stable: H18 asks for a fixed
  baseline, and a later move to a new normal reclassifies the archive.

## Wrong or doubtful in the site's current labels

- "Against 1971-2000" on an anomaly map drawn from OISST `anom` is **correct**.
  [read] NCEI, ERD, ATBD, B16
- It is doubtful only in what a reader may assume. It is not a mean of the
  daily OISST data for those years, which do not exist before September 1981,
  and NOAA's own authors call a 1982–2011 climatology more suitable. [read]
  B16
- "1971-2000" for **heatwaves**, wherever a document says so, is wrong for a
  detection computed from OISST: the threshold cannot be computed for that
  period.
- "1982-2011" on an event page is possible and matches the Tracker's default.
  It holds only if the page's threshold, anomaly and daily line all use those
  years, and not the `anom` field.
- A figure on 1991–2020 cannot come from `anom`. It needs its own computation
  or a source that publishes on that period, and the page says which.

## Not covered

- H16 was read as the accepted manuscript, not the published version. Its
  tables and figures came through as fragments, so a smoothing width stated
  only there may have been missed. The 31-day figure is unverified.
- H18's text was extracted from a two-column PDF; only the passages on
  categories, baseline and data were read.
- J19 was not opened (the publisher's page returned an error); its position is
  taken from O21.
- B14 was not opened.
- Other parts of the fixed-baseline literature, including replies to A23 and a
  2024 review of baselines in Progress in Oceanography (the publisher refused
  the request), were not read.
- The Marine Heatwave Tracker's documentation pages were not read: its data
  set, smoothing and event rules rest on search results. The application page
  shows the two baselines and the default, nothing about the method.
- Copernicus Marine's own product manuals and any global marine heatwave
  indicator in its catalogue were not opened. The Mercator figures come from
  one monthly bulletin; a weekly heatwave bulletin read here states no
  baseline.
- The Bureau of Meteorology's forecast page refused automated reading. Its
  baseline and percentile are unknown.
- The period of SSTAARS was not read from its authors.
- One daily OISST file was downloaded, but its attributes could not be decoded
  in full. The 1971–2000 statement rests on NCEI's page, the ERDDAP metadata,
  the algorithm description and B16, not on the file itself.
- Xue et al. 2003 and NCEP's climatology explanation were not opened.
- No search was made for a daily dataset reaching back to 1971 from which a
  1971–2000 threshold could be computed.
- Services of Japan, Canada, China, India and regional trackers were not
  searched. PSL's forecasts were not read beyond its main page.
- No heatwave area was computed under any baseline, so how far the options
  differ today is unmeasured.
- Coral Reef Watch's terms of use were not re-read for option D.
