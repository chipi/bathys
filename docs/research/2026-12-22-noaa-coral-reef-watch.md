# NOAA Coral Reef Watch: products, terms, citation and literature

> Research note · 2026-12-22 · Data source
> Read: the 5 km product page, the 5 km methodology page, the Four-Month
> Outlook page and the citation page (through a summarising fetch tool);
> the 2011 citation recommendations PDF (10 pages) and the related
> publications list PDF (9 pages), both read in full; the NOAA/NESDIS STAR
> product disclaimer. Summary in BA-03 §1.11.

---

## 1. Products

**Daily global 5 km heat stress, Version 3.1** (released 2018-08-01).
Record from 1 January 1985.

- SST (CoralTemp), SST anomaly, Coral Bleaching HotSpot, Degree Heating
  Week (DHW), single-day Bleaching Alert Area, 7-day maximum Bleaching
  Alert Area, 7-day SST trend.
- Also: 365-day maximum alert area, 365-day bleaching stress extent,
  year-to-date record DHW and SST.
- The page says DHW, alert area and other products start "since 25 Mar,
  31 Mar, & 1 Jan 1985, respectively"; which product starts when is
  ambiguous.

**CoralTemp SST input**, from three satellite SST datasets: UK Met Office
OSTIA reanalysis (Jan 1985–Nov 2002), NOAA Geo-Polar Blended reanalysis
(Nov 2002–Oct 2016), NOAA near-real-time Geo-Polar Blended (Oct 2016 on).

**Climatology:** 1985–2012 data, re-centred to a baseline of 1985–1990
plus 1993. The Maximum Monthly Mean (MMM) is the warmest of the twelve
monthly means per pixel. Not comparable with OISST's `anom` (1971–2000).

**Four-Month Coral Bleaching Heat Stress Outlook, Version 5** (released
2018-03-27; first available 2017-11-21). Experimental.

- 0.5° grid, from NCEP CFSv2 daily SST forecasts (16 runs a day).
- Ensemble: 112 members for weeks 1–5, 49 for weeks 6–12, 28 for weeks
  13–36.
- Published as 90% and 60% "chance" maps (the level predicted by that
  share of members) and probability maps for Alert Level 2, Alert
  Levels 1–2, Warning and higher, Watch and higher.
- Forecasts only up to Alert Level 2.
- Updated weekly, usually early Tuesday afternoon US Eastern. CRW advises
  caution for lead times beyond 20 weeks.

## 2. Thresholds (methodology page, table updated December 2023)

- DHW over 4 °C-weeks "have been shown to cause significant coral
  bleaching".
- DHW over 8 °C-weeks "have caused severe bleaching and significant
  mortality".

| Level | Definition | CRW's wording |
|---|---|---|
| No Stress | HotSpot ≤ 0 | – |
| Bleaching Watch | 0 < HotSpot < 1 | – |
| Bleaching Warning | HotSpot ≥ 1 and 0 < DHW < 4 | Risk of Possible Bleaching |
| Alert Level 1 | HotSpot ≥ 1 and 4 ≤ DHW < 8 | Risk of Reef-Wide Bleaching |
| Alert Level 2 | HotSpot ≥ 1 and 8 ≤ DHW < 12 | Risk of Reef-Wide Bleaching with Mortality of Heat-Sensitive Corals |
| Alert Level 3 | HotSpot ≥ 1 and 12 ≤ DHW < 16 | Risk of Multi-Species Mortality |
| Alert Level 4 | HotSpot ≥ 1 and 16 ≤ DHW < 20 | Risk of Severe, Multi-Species Mortality (> 50% of corals) |
| Alert Level 5 | HotSpot ≥ 1 and DHW ≥ 20 | Risk of Near Complete Mortality (> 80% of corals) |

## 3. Access

- 5 km daily NetCDF4: `https://www.star.nesdis.noaa.gov/pub/socd/mecb/crw/data/5km/v3.1_op/nc/v1.0/daily/`
  (also FTP at the same path on `ftp.star.nesdis.noaa.gov`).
- Outlook NetCDF4: `https://www.star.nesdis.noaa.gov/pub/socd/mecb/crw/data/outlook/v5/nc/v1/outlook`;
  plain images under `.../outlook/v5/image_plain`.
- NCEI data portal (HTTP, FTP, THREDDS):
  `https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.nodc:CRW-5km-HeatStressProducts`.
- ERDDAP: CoastWatch West Coast `NOAA_DHW`; PacIOOS `dhw_5km` (also on
  PacIOOS THREDDS).
- Daily alert statistics as TXT and CSV, e.g.
  `5km-v3.1_stats-alert01_baa5_dailyupdate.csv`.
- CRW's note on third-party platforms: "NOAA and Coral Reef Watch do not
  endorse any of these platforms or other datasets contained within them."

None of these URLs was downloaded from; file sizes are not measured.

## 4. Terms

- Citation page: "NOAA Coral Reef Watch (CRW) data posted on the internet
  are freely available to the public." "All content on this website is
  considered to be in the public domain and may be distributed freely."
  "We rely on the ethics and integrity of the user to ensure that the
  source of data and products is appropriately cited and credited."
- Credit line: "NOAA Coral Reef Watch".
- NOAA/NESDIS STAR disclaimer: users "are free to use the images or
  information hosted on this site as they wish, as long as credit is
  given to the NOAA / NESDIS Center for Satellite Applications and
  Research." STAR sites "are not managed to meet operational data
  standards of uptime or redundant operations" and "may therefore be
  interrupted, changed, or canceled at any time without notice."

For Bathys: redistribution yes; record both quotes and the access date in
the dataset record; plan for the source going away (keep raw files).

## 5. Citation

**CRW citation page sample (Version 3.1 DHW, written in 2020; its FTP path is older than the access path in §3):**

> NOAA Coral Reef Watch. 2018, updated daily. *NOAA Coral Reef Watch
> Version 3.1 Daily Global 5km Satellite Coral Bleaching Degree Heating
> Week Product*, Jun. 3, 2013-Jun. 2, 2014. College Park, Maryland, USA:
> NOAA Coral Reef Watch. Data set accessed 2020-09-01 at
> ftp://ftp.star.nesdis.noaa.gov/pub/sod/mecb/crw/data/5km/v3.1/nc/v1.0/daily/dhw/.

A second sample covers the Regional Virtual Station time series
(Southeast Florida). No data-citation sample is given for the Outlook;
CRW names two papers instead (§6).

**2011 recommendations PDF** ("Recommendations for Coral Reef Watch Data
and Product Citation", 12 April 2011), based on the International Polar
Year data citation guidelines, which NSIDC developed:

- In a publication, acknowledging a data set in the text or the
  acknowledgements is "insufficient"; cite it like a book.
- Elements, in order: author(s), publication date, title, dates used,
  editor/compiler, place of publication, publisher, distribution medium
  or location, access date.
- Publication date: year of release for a complete set; "first year,
  updated YYYY" for irregular updates; "first year, updated
  {frequency}" for ongoing series.
- Updates vs versions: an ongoing update is not a new version; a version
  change (protocol, algorithm, QC) goes in the title, and a discontinued
  version gives its final update.
- Dates used are distinct from the publication date.
- Prefer a persistent identifier (DOI) where one exists; always give the
  access date for online data.
- Data inside a larger work is cited like a chapter; a data supplement is
  cited through its parent paper.

Bathys adopts this form for every method-block source (BA-03 §1.11,
BA-06 §3.10).

## 6. Method papers CRW lists

- Liu, G. et al. 2014. *Remote Sensing* 6(11): 11579 (5 km products).
- Skirving, W. et al. 2020. *Remote Sensing*, doi:10.3390/rs12233856
  (CoralTemp and the v3.1 suite).
- Heron, S.F. et al. 2015. NOAA Technical Report NESDIS 145,
  doi:10.7289/V59C6VBS (climatology).
- Liu, G. et al. 2018. Predicting Heat Stress to Inform Reef Management:
  NOAA Coral Reef Watch's 4-Month Coral Bleaching Outlook. *Front. Mar.
  Sci.* 5:57, doi:10.3389/fmars.2018.00057 (free).
- Liu, G. et al. 2017. NOAA Coral Reef Watch's 5km Satellite Coral
  Bleaching Heat Stress Monitoring Product Suite Version 3 and Four-Month
  Outlook Version 4. *Reef Encounter* 45, 32(1): 39–45 (free).

## 7. The related-publications list

"Related Publications using NOAA Coral Reef Watch Data, Products, and
Research", 9 pages, 2005 to 2023 (newest entry 2023; nothing newer
listed). About 100 papers. Read in full; the ones useful to Bathys,
grouped by use:

**Validating the product (Science chapter, Data robustness rows)**

- Binni, Yu & Zuo 2023. Bleaching alert capability of the CRW and CoRTAD
  products in China's coral reefs. *Mar. Environ. Res.* 186: 105939,
  doi:10.1016/j.marenvres.2023.105939.
- Gomez et al. 2020. Satellite SST vs in-situ observations around reefs
  in La Parguera, Puerto Rico. *J. Mar. Sci. Eng.* 8: 453,
  doi:10.3390/jmse8060453.
- Van Wynsberge et al. 2017. Are satellite SST measurements reliable
  proxies of lagoon temperature in the South Pacific? *Estuar. Coast.
  Shelf Sci.* 199: 117–124.
- Eladawy et al. 2022. Appraisal of coral bleaching thresholds for the
  northern Red Sea refugia. *Front. Mar. Sci.* 9: 938454,
  doi:10.3389/fmars.2022.938454.
- Manzello, Berkelmans & Hendee 2007. Coral bleaching indices and
  thresholds for the Florida Reef Tract, Bahamas and St. Croix. *Mar.
  Pollut. Bull.* 54(12): 1923–1931, doi:10.1016/j.marpolbul.2007.08.009.
- McClanahan et al. 2007. Predictability of coral bleaching from synoptic
  satellite and in situ temperature observations. *Coral Reefs* 26(3):
  695–701.
- Zhu et al. 2014. Diurnal warming in shallow coastal seas. *Cont. Shelf
  Res.* 82: 85–98, doi:10.1016/j.csr.2014.03.002.

**Forecasting (past-and-forecast stories)**

- Spillman 2011. Advances in forecasting coral bleaching conditions for
  reef management. *BAMS* 92(12): 1586, doi:10.1175/BAMS-D-11-00065.1.
- Spillman, Alves & Hudson 2011. Seasonal prediction of thermal stress
  accumulation for coral bleaching. *Mon. Weather Rev.* 139(2): 317–331,
  doi:10.1175/2010MWR3526.1.
- Donner 2011. Effect of recent temperature variability on the prediction
  of bleaching events. *Ecol. Appl.* 21(5): 1718–1730,
  doi:10.1890/10-0107.1.

**Marine heatwaves (Pulse heatwave events)**

- Hobday et al. 2016. A hierarchical approach to defining marine
  heatwaves. *Prog. Oceanogr.* 141: 227–238,
  doi:10.1016/j.pocean.2015.12.014. (Already named in BA-03 §4.3.)

**Story material (Stories, Atlas reef places)**

- Lachs et al. 2023. Emergent increase in coral thermal tolerance reduces
  mass bleaching under climate change. *Nat. Commun.* 14: 4939,
  doi:10.1038/s41467-023-40601-6.
- Mason, Bozec & Mumby 2023. Demographic resilience may sustain coral
  populations in a 2 °C-warmer world. *Glob. Change Biol.*,
  doi:10.1111/gcb.16741.
- Moriarty et al. 2023. Bleaching, mortality and lengthy recovery on Lord
  Howe Island after the 2019 heatwave. *PLOS Clim.* 2(4): e0000080,
  doi:10.1371/journal.pclm.0000080.
- De Clippele et al. 2023. Annual severe bleaching risk for MPAs across
  Indonesia. *Mar. Policy* 148: 105428,
  doi:10.1016/j.marpol.2022.105428.
- Kamenos & Hennige 2018. Reconstructing four centuries of
  temperature-induced bleaching on the Great Barrier Reef. *Front. Mar.
  Sci.* 5: 283, doi:10.3389/fmars.2018.00283.
- Claar et al. 2018. Global patterns and impacts of El Niño events on
  coral reefs: a meta-analysis. *PLOS ONE* 13(2): e0190957,
  doi:10.1371/journal.pone.0190957.
- Gilmour et al. 2013. Recovery of an isolated coral reef system
  following severe disturbance. *Science* 340(6128): 69–71.
- Moore et al. 2012. Unprecedented mass bleaching and loss of coral
  across 12° of latitude in Western Australia, 2010–11. *PLOS ONE* 7(12):
  e51807, doi:10.1371/journal.pone.0051807.
- Manzello et al. 2007. Hurricanes benefit bleached corals. *PNAS*
  104(29): 12035–12039, doi:10.1073/pnas.0701194104.
- Carrigan & Puotinen 2014. Tropical cyclone cooling combats region-wide
  coral bleaching. *Glob. Change Biol.* 20(5): 1604–1613,
  doi:10.1111/gcb.12541.
- Donner, Knutson & Oppenheimer 2007. Role of human-induced climate
  change in the 2005 Caribbean bleaching event. *PNAS* 104(13): 5483–5488.
- Chollett & Mumby 2013. Reefs of last resort: thermal refugia in the
  wider Caribbean. *Biol. Conserv.* 167: 179–186,
  doi:10.1016/j.biocon.2013.08.010.

**Reference works (Science, Library)**

- Marshall & Schuttenberg 2006. *A reef manager's guide to coral
  bleaching*. Great Barrier Reef Marine Park Authority.
- van Oppen & Lough (eds.) 2008. *Coral bleaching: patterns, processes,
  causes and consequences*. Springer.
- Baker, Glynn & Riegl 2008. Climate change and coral reef bleaching:
  long-term impacts, recovery trends and future outlook. *Estuar. Coast.
  Shelf Sci.* 80(4): 435–471, doi:10.1016/j.ecss.2008.09.003.

The rest of the list (regional bleaching surveys, coral physiology,
monitoring systems, remote-sensing reviews) is not carried here; the PDF
is the source. None of these papers was read; titles and citations are
as the list gives them, and the groupings are Bathys's own.

## 8. Open

- Storage for CRW layers is not calculated (BA-04 §14.3.1).
- Reef grouping mask: Allen Coral Atlas or CRW's own reef pixel mask.
- CoRTAD (named in Binni et al. 2023) is an alternative heat-stress
  product; not assessed.
