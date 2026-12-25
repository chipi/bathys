# Scientific review: the science article "Argo floats"

This is an independent review of the draft science article, written by an agent
working from the science article recipe and dated 25 December 2026. Its verdict
is "Not publishable as it is", publishable once the listed fixes are made, with
counts over 82 statements of S 69, O 12, U 0 and W 1. Every replacement it gives
was then applied to the article.

> Independent review of `web/mockup/science-articles/argo.js`, statement by statement, against its [source pack](2026-12-25-science-article-argo.md) and pages opened for the purpose. 25 December 2026. Verdict: not publishable as it is; publishable once the listed fixes are made.

Verdict key: S supported, O overstated, U unsupported, W wrong.

## 1. Everything that is not SUPPORTED

| ID | Sentence | Mark | Why, and the words that settle it | Replacement |
|---|---|---|---|---|
| F1 | "In one test, a British forecasting system did without Argo for a month, and its errors in upper-ocean temperature and saltiness grew by more than 5 percent." | O | The original experiment is Lea, Martin and Oke 2014 (abstract): "Withholding Argo data for 1 month leads to a 5% increase in the temperature and salinity innovations". An innovation is the gap between the forecast and new measurements. It is "5%", not "more than", and the abstract does not say "upper-ocean". Johnson 2022 words it as the article does but cites Lea et al. 2015, a coupled-assimilation paper whose abstract describes no such test. Add Lea 2014 to `sources`. | "In one test, a British forecasting system did without Argo for a month, and the gap between its temperature and saltiness forecasts and later measurements grew by 5 percent." |
| P1 | "A float is a metal tube about 1.3 metres long, weighing about 40 kilograms." | O | The FAQ describes an aluminium case of that size. Deep SOLO and Deep APEX floats, which the article names later, are glass spheres (seen through search results only). | "A standard float is a metal tube about 1.3 metres long, weighing about 40 kilograms." |
| P2 | "After around four or five years the battery is too weak, and the float is usually never recovered." | O | The Argo "How" page says 4 to 5 years and the FAQ 3 to 5, both undated. The US national report (April 2025) has 80% of US core floats deployed in 2018 still operational as of April 2025 (196 of 243), and 81% of those from 2019. | "A float often works for five years or more. When its battery is too weak to lift it, it is rarely recovered." |
| T1 | Row "The winter sea": "About half of float profiles were from winter months, against a fifth of ship profiles" | O | The Polar page defines "winter profiles (April to September)": six months, half the year. A child reads "winter" as three months. | "About half of float profiles were taken April to September, against a fifth of ship profiles" |
| T2 | Row "Deep currents": "Bands of current flowing alternately east and west" | O | Reads as currents that reverse in turn. They are side by side: "alternating westward and eastward zonal jets" (Cravatte 2017, abstract). | "Narrow bands of current side by side, one flowing east, the next west" |
| T3 | Row "Rain and evaporation": "Salty regions saltier, fresher regions fresher, as expected with a warming air" | O | Hosoda 2009: the contrast grew in all areas except the subpolar North Atlantic (abstract fragments from search). | "Mostly, salty regions grew saltier and fresh ones fresher, as warmer air would cause" |
| T4 | Row "Heat below a heatwave": "North-east Pacific, 2013 to 2020" | O | Two episodes, 2013 to 2016 and 2019 to 2020, not one span. | "North-east Pacific, 2013 to 2016 and 2019 to 2020" |
| T5 | Same row: "Warmth from summer marine heatwaves later found deeper down" | O | Johnson speaks of "summer SST warming", but the study of the events (Scannell 2020, full text) calls 2013 to 2016 "winter-intensified" and follows anomalies from the winter mixed layer downward. | "Heat from marine heatwaves at the surface later found stored deeper down" |
| T6 | Same row: "Float profiles at one spot" | W | The figures are monthly maps built from many floats (Roemmich-Gilson), read at a point and over a box; Scannell used 19,697 profiles across 35.5–51.5°N, 135.5–154.5°W. | "Maps built from many floats' profiles" |
| C1 | "Gaps matter too. Floats drift, so some areas get crowded while others thin out." | O | The status page says some areas "are over-populated while others have gaps"; it gives no cause. Drift is one (Wong 2020, for older floats); where floats are launched and how long they last are others. | "Gaps matter too. Some areas are crowded with floats while others have too few." |
| N1 | See it now note: "Argo's own pages speak of close to 4,000 active floats." | O | Another Argo page ("Status of Argo float deployments", about late 2023) says "The current array number stands at roughly 3,600 floats", and "in net decline". The note gives one of two figures. | "A count depends on what is counted and when. Argo's own pages have given figures from about 3,600 to 4,000." |
| K1 | Short version: "About every ten days each one goes down deep..." | O | Not every float keeps ten days or the same depths (the pack's own "must not say"; in 2026 many biogeochemical floats go to 2,000 m only every second or third cycle). | "About every ten days a float usually goes down deep, ..." |
| K2 | `blind` caption: "Where most floats do not look." with "Under sea ice" as one place | O | Floats do measure under ice, store the profiles and send them later, as the article itself says. | "Where floats see little, or report late. The floats are drawn far too large and the sea far too narrow." |

## 2. Statement by statement

| ID | Statement (start) | Mark | Checked against |
|---|---|---|---|
| L | Line: robot floats that dive... | S | About, How |
| S1 | Argo floats are robots that drift... | S | About |
| K1 | About every ten days each one... | O | section 1 |
| S3 | Thousands watch the open ocean, most see only top two km | S | Johnson |
| A1 | Float alt text | S | How, FAQ (picture not made) |
| A2 | Key: antenna | S | How |
| A3 | Key: sensors | S | How |
| A4 | Key: batteries | S | How: "main limitation" |
| A5 | Key: pump and oil | S | How |
| A6 | Key: bladder | S | How |
| A7 | Float caption: models differ | S | How |
| B1 | Blind alt text | S | picture not made |
| B2 | Key: shallow shelf seas | S | Roemmich 2019: "the target of Argo is the open ocean" |
| B3 | Key: under sea ice | S | Polar |
| B4 | Key: between floats | S | Johnson: ~300 km design |
| B5 | Key: below 2,000 m | S | Johnson |
| K2 | Blind caption | O | section 1 |
| H1 | Heading: Ten days, over and over | S | How |
| P1 | A float is a metal tube... | O | section 1 |
| P3 | A standard one spends most of its life out of sight | S | About |
| P4 | Sinks to 1,000 m, drifts about nine days, drops to 2,000 m, rises | S | How |
| P5 | Surface: position, satellite, orders | S | How (orders need two-way link: "any" covers it) |
| P6 | Most are up for less than an hour; sink again | S | How: 15 minutes to 1 hour (Data FAQ: to 2 hours for Iridium) |
| P2 | After four or five years... | O | section 1 |
| H2 | Heading: how it rises | S | |
| P7 | No propeller; pumps oil; less dense; sinks | S | How, FAQ |
| P8 | Records temperature, pressure, conductivity | S | How |
| P9 | Accurate to 0.002 °C and a few metres | S | FAQ, Data FAQ, Wong 2020 ("0.002°C ... 2.4 dbar ... after delayed-mode adjustments"). The How page's 0.001 °C and 0.1 dbar are not the field accuracy; 0.002 is right to print |
| P10 | Salt sensors drift; checked and corrected | S | FAQ, Data FAQ |
| H3 | Heading: no single owner | S | About |
| P11 | Began 1999; one float every 300 km, ice-free ocean | S | Johnson p. 381 (the status page says 2000) |
| P12 | Today about 4,000 are at work | S | status page "close to 4000". See section 5 on the count |
| P13 | About 30 countries, each paying; US about half | S | About; FAQ (28 countries, US half) |
| P14 | Free to anyone | S | About, FAQ |
| P15 | Most within 12 hours; ocean and weather forecasts | S | status (90%); Johnson 6 |
| F1 | British forecasting test | O | section 1 |
| H4 | Heading: what ships could not show | S | |
| P16 | Ships measure the deep well but are few and costly | S | Johnson |
| P17 | Floats report all year, storms, places few ships visit | S | Polar, Johnson 3.3 |
| Q1 | "While ship-based surveys over the past century..." | S | Word for word in the published Annual Reviews PDF (open copy on HAL, insu-03869063), p. 381. Extraction loses spaces; every word matches |
| Q2 | Gregory Johnson and co-authors, 2022 | S | same |
| P18 | Steady record matters because the ocean warms | S | About (aims) |
| P19 | Virtually certain ... 700 m ... people main cause | S | AR6 SPM A.1.6, matches |
| P20 | That judgement rests on much more than Argo | S | record from the 1970s predates Argo |
| P21 | With satellites, splits sea-level rise | S | Johnson 5.2 |
| TH | Table head | S | |
| T7 | Winter row, place: far Southern Ocean | S | Polar; recomputed from the Argo index: south of 60°S to 2015, 47% of 34,391 profiles April to September |
| T1 | Winter row, finding | O | section 1 |
| T8 | Winter row: floats to 2015, ships 1900 to 2013 | S | Polar |
| T9 | Earth's heat gain, global 2005 to 2015 | S | Johnson, Lyman and Loeb 2016: 2005.5 to 2015.5 |
| T10 | About 0.7 W/m², mostly in the sea | S | same: 0.71±0.10; 0.61 upper 1,800 m, 0.07 deeper |
| T11 | Argo with other data | S | same |
| T12 | Deep currents: tropical Pacific, near 1,000 m | S | Cravatte 2017 (abstract); Johnson fig. 2 |
| T2 | Currents, finding | O | section 1 |
| T13 | Where floats drifted | S | Cravatte: Argo drifts (with ship current profilers) |
| T14 | Salinity: surface, 1960–1989 against 2003–2007 | S | Hosoda 2009 |
| T3 | Salinity, finding | O | section 1 |
| T15 | Older records against Argo | S | Hosoda |
| T4 | Heatwave row, place and years | O | section 1 |
| T5 | Heatwave row, finding | O | section 1 |
| T6 | Heatwave row, rests on | W | section 1 |
| TN | Findings of different kinds... | S | |
| H5 | Heading: what it cannot see | S | |
| P22 | Most stop at 2,000 m; about half the water below | S | Johnson: core Argo observes "the upper half of the ocean volume" |
| P23 | Deep Argo to 4,000 or 6,000 m, tried in a few regions | S | Deep page |
| P24 | Biogeochemical Argo sensors | S | BGC page |
| P25 | Sea ice; floats store profiles, positions estimated | S | Polar |
| P26 | Shelf seas largely outside the plan | S | Roemmich 2019 |
| C1 | Floats drift, so areas crowd | O | section 1 |
| P27 | Swirls 50–300 km can pass between | S | Johnson 3.4 and spacing; a plain reading |
| P28 | Best at large patterns over months and years | S | Johnson 4 |
| P29 | Top few metres often missed; pump off | S | Wong 2020: "normally switched off at around 5 dbar" |
| H6 | Heading: what is not settled | S | |
| U1 | Deep readings; sensors not yet at goals | S | Deep page; US report 2025 |
| U2 | Salty sensors; about a year | S | Data FAQ |
| U3 | Fuller array; four to five times the investment | S | OneArgo page |
| N0 | See it now heading | S | |
| N2 | 4,421 floats, 30 days to 25 December 2026; sample | S | Recounted from the index updated 25 December 2026 10:24 UTC: 4,421 floats, 14,489 profiles |
| N3 | Link: floats layer on the Globe | S | not opened |
| N1 | Note on close to 4,000 | O | section 1 |
| X1 | Atlas: the Argo partners | S | not opened |
| X2 | Atlas: float 3902586, off the Azores | S | index: 37.0°N 28.9°W, December 2026 |

## 3. Pictures and the diagram

No picture exists yet; no `hero` entry is in the article, and the main diagram is only a brief.

- **Diagram, the ten-day cycle.** (a) The points put the float at the surface from day 9.75 to 10, six hours; the article says under an hour for most. The caption excuses only sinking and rising. This breaks the brief's own "wrong if: a long stay at the surface". Draw the surface stay short and add "surface" to "not to scale". (b) "(9.5 to 9.75, rising) to (9.75, 0)" is garbled; give it as (9.25, 2,000) → (9.75, 0). (c) Say it is a standard core float.
- **Opening picture.** The caption handles spacing and size. A "thin glowing trace" can be read as the float giving light: add "The glowing line is drawn to show its path; a float gives no light." The article has no `hero` field, so the caption does not reach the page.
- **Explainer `float`.** Nothing false. It shows a standard float only; add to the caption "Deep floats that dive furthest are often glass balls."
- **Explainer `blind`.** Say that the float under the ice hangs well below the ice, not touching it. Dark water below the floats must not read as "never measured": the key's "most" and Deep Argo carry that. The caption needs the change in section 1 (K2).

## 4. Omissions and framing

Must have, and lacks:

1. **What Argo itself showed about warming.** The one finding a reader expects is missing: the text quotes the IPCC on 0 to 700 m and never says what the floats see. Suggested: "The floats find the sea warming most near the surface, and warming all the way down to 2,000 metres." (Johnson 2022, 5.1.)
2. **The array is at risk.** An Argo page reports a net decline since deployments fell from 2016 (about 3,600 floats, around late 2023). The US project GO-BGC ended in 2026 with "no continuing funding identified" (Bif and Jones, Eos, 24 November 2026); its planners call the situation "extreme funding" (GO-BGC notice, 28 August 2026), and US floats are 83% of the operating five and six sensor array. Eos (13 July 2026) reports that US cuts have slowed deployments. The article's only money sentence is about building a bigger array. Suggested third list item or replacement: "Whether the fleet keeps its size. In 2026 money is short, and a large United States project for the chemistry floats has ended." Note that the index count in section 5 does not itself show a fall.
3. **What happens to dead floats.** A child's first question, and an environmental one: they are left in the sea, sink in the end and corrode (FAQ, About). One sentence.
4. Smaller: how floats are put in (from ships or aircraft); Deep Argo has 219 operational floats as of February 2025 (US report), which fills the pack's "no current count"; the sea-level split is about 40% warming and 60% added water for 1993 to about 2016 (Johnson).

Framing:

- The energy imbalance row is dated, which is right, but the figure has since risen: AR6 gives 0.79 W/m² for 2006 to 2018, and Loeb et al. 2021 (abstract) report a marked increase from mid-2005 to mid-2019. Add to the table note: "The heat gain has grown since 2015."
- "Watts per square metre" (of Earth's surface) is hard for a child and has no explanation.
- Science article against Atlas: kept. It explains how floats work and what they show; organisation is one short part and single floats are only linked. No part needs moving.
- Overlap: none that needs cutting; the heatwave row could link to "Marine heatwaves".

## 5. The count: 4,421 against "about 4,000"

Both can stand only if the reader is told they count different things. 4,421 is floats with at least one profile in the global index between 25 November and 25 December 2026, including Deep and biogeochemical floats. The same count on the same index gives 3,939 (2020), 3,984 (2021), 3,955 (2023), 4,126 (2024), 4,339 (2025), measured today, so late-arriving files are included for past years. "About 4,000" is an undated page's figure and reads as contradicted by 4,421 beside it.

Recommended: in the text, "Today some 4,000 floats or more are at work." In the row, "Argo floats that sent at least one profile between 25 November and 25 December 2026, all kinds, worldwide". That definition (distinct float numbers with a dated profile in the window) is the right one for a live figure.

## 6. Sources opened

| Source | How read |
|---|---|
| Argo pages: How floats work, About, Status, FAQ, Data FAQ, Polar, Deep, BGC, OneArgo, "Status of Argo float deployments" (`argo.ucsd.edu/?p=6104`) | page text |
| Johnson et al. 2022 | published PDF (HAL open copy), sections 1 to 6 and summary |
| Wong et al. 2020; Roemmich et al. 2019 | full-text XML, searched |
| Scannell et al. 2020 | full-text PDF (NOAA repository 29039), passages |
| Johnson, Lyman and Loeb 2016 | PDF (NOAA repository 16117), passages |
| Lea, Martin and Oke 2014; Lea et al. 2015; Cravatte et al. 2017; Wong et al. 2023; Loeb et al. 2021 | abstract (OpenAlex) |
| Hosoda et al. 2009 | search-result fragments of the abstract and a JAMSTEC Japanese page through a summarising tool |
| IPCC AR6 SPM A.1.6, A.4.2 | PDF text |
| US Argo National Report, AST26 (2025) | PDF text, passages |
| GO-BGC mission-change notice (28 August 2026) | PDF text, whole |
| Eos, 13 July 2026 | page text |
| Eos opinion, Bif and Jones, 24 November 2026 | summarising tool |
| Argo global profile index, updated 25 December 2026 | downloaded and counted |

## 7. Not checked

- The full texts of Hosoda 2009, Lea 2014 and Cravatte 2017.
- A current OceanOPS count of operational floats, core or Deep; nothing newer than February 2025 for Deep. NOAA AOML's 2026 metrics refused the fetch.
- Glass hulls of deep floats beyond search results.
- "Each float costs" and the BGC design figures: not printed in the article.
- The second source of the winter comparison for ships (the 20% of ship profiles rests on the Polar page alone; only the float half was recomputed).
- The page was not rendered: marks, links, the Globe layer, the Atlas entries, glossary terms and word count were not checked on screen.

## Verdict

**Not publishable as it is.** Counts over 82 statements: **S 69, O 12, U 0, W 1.** Publishable after: the forecasting test is restated; the heatwave row is corrected; the other overstatements are replaced; Lea 2014, Hosoda 2009, Scannell 2020, Cravatte 2017 and Johnson, Lyman and Loeb 2016 are added to `sources`; and the article says what the floats show about warming and that the array's funding is under threat.
