# Science article source pack: sea surface temperature

> The sourced facts for the science article "Sea surface temperature and the
> anomaly" (id `sst`), in the science section "Temperature", dated 25 December
> 2026. It is not the article. **[read, full text]** means the paper's or
> report's text was opened and the words seen; **[read, abstract]** only the
> abstract; **[read]** a web page was opened; **[searched]** the text was
> searched for the passage and only the passage read; **[summary]** a page seen
> only through a summarising fetch tool; **[snippet]** a search result only, not
> settled; **[single]** one source; **[computed]** worked out here, with how.

Marine heatwaves have their own [source pack](2026-12-25-science-article-marine-heatwaves.md)
and are not repeated here.

## Source keys

| Key | Source and what was read |
|---|---|
| CERSAT | Ifremer CERSAT, "Defining sea surface temperature", page dated 7 October 2020, [read], <https://cersat.ifremer.fr/Thematics/Sea-Surface-Temperature/Defining-sea-surface-temperature> |
| MIN19 | Minnett et al. 2019, Remote Sensing of Environment 233, repository manuscript, [searched], <https://repository.library.noaa.gov/view/noaa/45265> |
| HUA21 | Huang et al. 2021, Journal of Climate 34, published version, [read, full text] for pages 1 to 6, <https://repository.library.noaa.gov/view/noaa/33412> |
| BAN16 | Banzon et al. 2016, Earth System Science Data 8, [searched], <https://essd.copernicus.org/articles/8/165/2016/essd-8-165-2016.pdf> |
| NCEI | NCEI, OISST product page, [read], <https://www.ncei.noaa.gov/products/optimum-interpolation-sst> |
| ERD71 | NOAA CoastWatch ERDDAP, metadata of `ncdcOisst21Agg_LonPM180`, read as its CSV listing, [read], <https://coastwatch.pfeg.noaa.gov/erddap/info/ncdcOisst21Agg_LonPM180/index.html> |
| NCIRC | NOAA JetStream, "Ocean circulations", [searched], <https://www.noaa.gov/jetstream/ocean/circulations> |
| NGLOB | NOAA JetStream, "Global atmospheric circulations", [searched], <https://www.noaa.gov/jetstream/global/global-atmospheric-circulations> |
| NASAT | NASA Earth Observatory, sea surface temperature global maps, [read], <https://science.nasa.gov/earth/earth-observatory/global-maps/sea-surface-temperature/> |
| PMEL | NOAA PMEL, "What is El Niño", [searched], <https://www.pmel.noaa.gov/elnino/what-is-el-nino> |
| NUPW | NOAA National Ocean Service, "What is upwelling?", [read], <https://oceanservice.noaa.gov/facts/upwelling.html> |
| AIPS | Inside Science, K. Gammon, 22 December 2014, [summary], <https://www.aip.org/inside-science/solstice-shmolstice-why-the-coldest-days-are-still-to-come> |
| AR6C9 | IPCC AR6 Working Group I, chapter 9, §9.2.1.1, [searched], <https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_Chapter09.pdf> |
| AR6 | IPCC AR6 Working Group I, Summary for Policymakers, A.1.2 and A.1.6, [searched], <https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_SPM.pdf> |
| C3S25 | Copernicus Climate Change Service, Global Climate Highlights 2025, [searched], <https://climate.copernicus.eu/sites/default/files/custom-uploads/GCH-2025/GCH2025-full-report.pdf> |

PDF texts were extracted with the system's PDF library, so line breaks and
hyphenation were restored by hand in quotations.

## In one line, and the short version

- The temperature of the top of the sea, mapped for the whole ocean day by day.
- For a seven-year-old: "Every day people measure how warm the top of the sea
  is, and make a map of it."

## What it is, exactly

- SSTskin: "the radiometric temperature of the surface measured by an infrared
  radiometer operating in the 10 - 12 µm waveband", at about 10 to 20 µm depth.
  [read] CERSAT. MIN19 gives 3.7 to 12 µm for the same definition. [searched]
- The average drop across the thermal skin is about 0.17 K, much larger at very
  low wind. [searched] MIN19 [single]
- SSTsubskin: the base of the thermal skin layer, which is "less than 1 mm
  deep". [read] CERSAT
- SSTdepth, "bulk" SST: a contact thermometer within the upper few metres.
  [read] CERSAT
- SSTfnd: "the temperature at the base of the diurnal thermocline" (CERSAT);
  "the temperature free of diurnal temperature variability" (MIN19). Both
  [read].
- In calm conditions sunlight can heat the upper layer "by as much as 5K".
  [read] CERSAT [single]
- A sheet of paper is about 100 µm, five to ten times the skin depth above.
  [computed; the paper thickness is general knowledge, no source opened]

## Why the map looks as it does

| Cause | Fact | Source |
|---|---|---|
| Latitude | "The most obvious pattern" is the year-round difference between equatorial regions and the poles; the coolest waters on the map are about −2 °C | NASAT [read] |
| Sun | With the Sun over the equator, ground and air there heat more than elsewhere; the place receiving most solar radiation shifts through the year with the tilt | NGLOB [searched] |
| Currents | Along west coasts currents flow towards the equator (California Current); along east coasts towards the poles (Gulf Stream) | NCIRC [searched] |
| Upwelling | Winds push surface water away and water rises to replace it, "typically colder and is rich in nutrients"; along coasts, when winds blow along the shore | NUPW [read] |
| Equatorial Pacific | In normal years the sea off Asia is about 8 °C warmer than the eastern Pacific, because of upwelling in the east; El Niño weakens this | PMEL [searched] |
| Season | "Because of its heat capacity, ocean water is even slower than land to warm up and cool down"; warmest in late August, coldest in late January (the article does not name the hemisphere) | AIPS [summary] [single] |

## How it is known

| Platform | Depth | Fact | Source |
|---|---|---|---|
| Infrared satellite | Skin | Cannot see through cloud; biased by cloud edges, dust, volcanic aerosol | BAN16 [searched] |
| Microwave satellite | About sub-skin | "quasi-all-weather", lower resolution; flagged in rain and near land | BAN16, MIN19 [searched] |
| Drifting buoy | Typically 20 cm | Most used in-water reference | MIN19 [searched] |
| Ship | Several metres at the intake | Noisier; intake water can be warmed by the engine room; buckets before the 1940s read cold | HUA21 [read], BAN16 [searched] |
| Argo float | Uppermost about 5 m | Few at the surface near a satellite pass | MIN19 [searched] |

- Ship records: near-surface temperatures from buckets go back nearly two
  centuries. [searched] MIN19
- OISST: satellites, ships, buoys and Argo floats on a quarter-degree grid,
  interpolated to fill gaps; satellite and ship values referenced to buoys. Daily
  since 1 September 1981. [read] NCEI
- Satellite input of v2.1: AVHRR; since 1 October 2021 NOAA ACSPO data from
  AVHRR and VIIRS, both infrared. [read] NCEI
- The result stands for in situ temperature at 0.2 m nominal depth. [read,
  full text] HUA21. BAN16 calls it a bulk temperature at 1 m nominal. The
  article prints 20 cm, the newer paper's figure.
- In situ values are merged with a signal-to-noise ratio of 1.0 for ships and
  7.0 for buoys and Argo. [read, full text] HUA21
- A preliminary analysis is made with one day's delay and repeated two weeks
  later as "final". [searched] BAN16
- Root-mean-square difference from buoys about 0.3 °C for version 2, not an
  independent test. [searched] BAN16. Not printed.
- Grid square: a quarter degree of latitude is about 28 km. [computed: 0.25 of
  111 km]

## The anomaly

- "Anomalies (i.e., the daily OISST minus a 30-year climatological mean)
  represent departures from “normal” or average conditions." [read] NCEI
- The climatology is 1971–2000. [read] ERD71
- It "is partly based on an in situ analysis for the years that satellite data
  are not available (1971–1981) and on the weekly OISST" from 1982. [searched]
  BAN16
- A more recent period "may produce a warmer climatological mean", and so
  cooler anomalies. [searched] BAN16. BAN16 says a 1982–2011 climatology "will be
  used in the next version"; the v2.1 metadata read today still says 1971–2000.
- Worked example: 19.5 minus 18 is 1.5. [computed, made-up temperatures]

## Six cases and examples

The article's table is a different kind of set: four ways of measuring.

| Case | Figures | Source |
|---|---|---|
| Missing buoy reports, 2016 to 2019 | OISST v2.0 about 0.14 °C cold against Argo globally, 0.28 °C in the Indian Ocean; data format change from TAC to BUFR; v2.1 reduced the biases to 0.07 and 0.14 °C against independent Argo | HUA21 [read, full text] |
| El Chichón and Pinatubo | AVHRR more than 1 °C cooler than in situ after the eruptions | BAN16 [searched] |
| Equatorial Pacific, normal year | About 8 °C from west to east | PMEL |
| El Niño, December 1997 | Warm water spread east and the cold tongue weakened | PMEL [searched] |
| Upwelling coasts, 1982 to 2015 | 92 % of these regions warmed more slowly than offshore | AR6C9 [searched], citing Varela et al. 2018 |
| 2025 in the Copernicus record | 20.73 °C, 60°S to 60°N, 0.38 °C above 1991–2020, third after 2024 and 2023 (ERA5) | C3S25 [searched] |

## Whether it is changing

- "it is now very likely that global mean SST changed by 0.88 [0.68 to 1.01] °C
  from 1850–1900 to 2011–2020, and 0.60 [0.44 to 0.74] °C from 1980 to 2020".
  [searched] AR6C9
- "It is virtually certain that the global upper ocean (0–700 m) has warmed
  since the 1970s and extremely likely that human influence is the main driver."
  [searched] AR6 A.1.6
- "the Indian Ocean, western equatorial Pacific Ocean, and western boundary
  currents have warmed faster than the global average, while the Southern Ocean,
  the eastern equatorial Pacific, and the North Atlantic Ocean have warmed more
  slowly, or have slightly cooled." The body of the section says "subpolar North
  Atlantic". [searched] AR6C9
- Extra-polar (60°S–60°N) SST up about 0.6 °C since the 1980s; 2024 the record
  year (ERA5). [searched] C3S25

## What is not known or is argued

1. Ship, buoy and satellite biases: "residual biases may remain in bias-corrected
   AVHRR SSTs". [read, full text] HUA21
2. Patterns of warming: in the equatorial Pacific, North Atlantic and Southern
   Ocean the observed direction matches models "only when including internal
   variability". [searched] AR6C9
3. Upwelling coasts: SROCC found low agreement between trends; a later satellite
   study suggests upwelling "may buffer the near shore from warming".
   [searched] AR6C9

## What a careful article must not say

| Do not say | Why |
|---|---|
| Satellites measure the temperature of the sea | Infrared reads the skin; OISST is corrected to about 20 cm |
| The map is a measurement in every square | It is an analysis; gaps are filled |
| An anomaly without its baseline | The number depends on it |
| OISST anomalies and heatwave or Coral Reef Watch figures on one scale | Different baselines |
| A Copernicus 60°S–60°N value as an OISST value | Different record (ERA5) |
| The surface warming is the ocean's heat gain | Heat content is a different measure |
| Upwelling coasts are safe from warming | Argued |

## The main diagram: the top few metres by night and by day

For code, two panels side by side on the dark ground, titled "Night, or a windy
day" and "A calm, sunny afternoon". A schematic, labelled as not a measurement
and not to scale.

- Vertical axis: depth, increasing downwards, broken scale with four ticks:
  10 µm, 1 mm, 20 cm, 5 m.
- Horizontal axis: temperature, warmer to the right, with no numbers except the
  two gap labels below.
- Night line: vertical from 5 m up to 1 mm, then bending to the left (cooler)
  between 1 mm and the surface. Label the bend "cool skin, about 0.17 °C on
  average".
- Day line: at 5 m the same value as at night; from about 5 m upwards it slants
  to the right (warmer), most at 1 mm; then the same cool bend to the left above
  1 mm. Label the whole warm gap "up to about 5 °C in a flat calm".
- Markers on both: "skin (infrared satellite)" at 10 to 20 µm, "sub-skin" at
  1 mm, "drifting buoy" at 20 cm, "Argo's highest reading" at 5 m, and
  "foundation" as a dashed vertical line at the 5 m value.
- Source: CERSAT (its figure 1, redrawn, not copied), MIN19.
- It is wrong if the skin is warmer than the water just below it, if the two
  panels differ at 5 m, if a number is put on the temperature axis, or if the
  day line bends the same way at all depths.

Wiring: `fig: "skin"` on the part "Which surface", and `skin` in `FIG`.

## Picture briefs

Opening (`img/science/sst-open.jpg`), 21:9: "A luminous scientific cross-section
illustration of the top of the ocean stretching from a warm tropical sea on the
left to a cold polar sea with a little floating ice on the right, on a deep navy,
almost black ground. Side view cut through the water: a thin glowing surface
layer shading from coral and amber on the left to indigo on the right, dark cold
water beneath, one small satellite high above, one small drifting buoy and one
ship far apart on the surface. Fine luminous linework with soft painted glows,
like a modern planetarium or science-museum illustration; restrained palette of
navy, indigo, amber and coral; precise, calm, beautiful, readable at a glance.
No text, no letters, no numbers, no labels, no arrows, no border, no logo."

- Alt: A cut through the top of the ocean from a warm sea on one side to an icy
  sea on the other, with a satellite, a ship and a drifting buoy.
- Caption: The sea's surface is warm in the tropics and close to freezing near
  the poles. A picture of the idea; in the ocean these places are thousands of
  kilometres apart, and the warm layer is far thinner than it looks.

Explainer `measure` (`img/science/sst-measure.jpg`), 16:9: "A classic
illustrated-encyclopedia cutaway painting on flat cream paper (#f4efe4), showing
the open sea and the sky above: a weather satellite at upper left, a cargo ship
with its hull cut away to show a water intake pipe well below the waterline, a
small round drifting buoy floating at the surface with a long cloth drogue under
it, and a slim yellow profiling float below the surface at right, rising.
Detailed, realistic gouache and airbrush painting in the tradition of
twentieth-century natural-history encyclopedias: soft even light, natural colour,
crisp edges. No text, no letters, no numbers, no labels, no arrows, no border, no
logo."

Explainer `upwelling` (`img/science/sst-upwelling.jpg`), 16:9: "A classic
illustrated-encyclopedia cutaway painting on flat cream paper (#f4efe4), showing
a coastline and the sea beside it cut through from the side, land on the right:
wind bending grass and ruffling the water along the shore, warm-toned surface
water drifting away from the land, cooler blue-green water welling up from depth
against the continental slope, plankton and a shoal of small fish in the risen
water. Detailed, realistic gouache and airbrush painting in the tradition of
twentieth-century natural-history encyclopedias: soft even light, natural colour,
crisp edges. No text, no letters, no numbers, no labels, no arrows, no border, no
logo."

The alt text, marks, keys and captions are in the article's `figs`. The marks are
planned positions: move them to fit the pictures made.

## What on Bathys it leads to

- Data views: `pulse.html` (anomaly), `explore.html` (temperature and anomaly
  layers, which are switches without a drawn layer behind them in the mock-up).
- Atlas: `migration.html?id=marine-iguanas`, `migration.html?id=sardine-run`.
- Science articles: `heatwaves`, `warm-lid-cold-deep`, `upwelling`, `argo`.
- Glossary, present: `gl-oisst`, `gl-anomaly`, `gl-climatology`, `gl-baseline`,
  `gl-argo-program`.
- Terms to add: skin temperature, upwelling. Used as plain words for now.
- Links back to make: Pulse's anomaly figure and method box, the Globe's two
  layers and legend, the two Atlas entries, a Science Lens note.

## Quotations

- "An analysis is not necessarily the best source of SST for a single point in
  space or time because it is a smoothed product." The source reads "In any case,
  an analysis…". Banzon et al., 2016, about OISST. [searched] BAN16

## Claims resting on an abstract or a snippet

None. One claim (the season's lag) rests on a page seen through a summarising
tool: AIPS.

## Wrong or doubtful in what the site says today

| Where | What it says | Problem |
|---|---|---|
| Science, short piece `sst` | "Satellites and buoys measure…; NOAA's OISST joins them" | Leaves out ships and Argo floats, and says nothing of gap filling or of which depth |
| Pulse, "Global mean anomaly" | "+0.61 °C", marked current, as of 22 December | It carries no sample mark, though no data feed stands behind it |
| Pulse, "Global mean anomaly" | No area or baseline at the figure | "60°S–60°N" is only in the method box and "1971–2000" only in the legend |
| Glossary, OISST | "daily, global, 0.25° resolution" | 0.25° is the grid; the features it resolves are coarser |

## Not covered

- Reynolds et al. 2007, the method paper: the publisher refused the fetch.
- Kennedy et al. 2019 on ship and bucket biases: not opened.
- Xue et al. 2003 was read only as a two-page conference abstract of the same
  work; BAN16 carries the climatology claim.
- The GHRSST definitions page was not found; CERSAT and MIN19 stand for it.
- Australia's Bureau of Meteorology page on the seasonal lag refused the fetch,
  and no agency page stating the lag was opened.
- NCEI notes that its systems are moving to the cloud; the data folders and the
  preliminary files were not listed today.
- No number was computed from temperature data. The two "See it now" values are
  samples; "+0.61 °C" repeats Pulse's sample and "20.6 °C" is made up.
- How ENSO and volcanoes move the global mean, sea ice proxies before 2016, the
  diurnal cycle by region, and other SST records (OSTIA, CCI, HadSST, ERSST) were
  not covered beyond the facts above.
