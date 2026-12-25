# Science article: why the sea is salty, source pack

The sources behind the [science article](../recipes/science-article.md) `why-the-sea-is-salty`, the first in the Chemistry
section. Gathered 25 December 2026. Twice [reviewed](2026-12-25-science-article-why-the-sea-is-salty-review.md) the same day;
see "After the review".

Marks: `[read]` the page or paper was opened and the words seen; `[abstract]` only an abstract was read; `[searched]`
a full text was searched for the passage, not read through; `[summary]` seen only through a summarising fetch tool;
`[snippet]` a search result only; `[computed]` a number worked out here.

## In one line, and for a seven-year-old

The sea's salt is a mix of dissolved particles that arrives slowly, leaves slowly and is stirred through the whole
ocean.

Rain washes tiny bits out of rocks, rivers take them to the sea, and the sea keeps many of them for a very long time.

## What it is, exactly

- "Seawater is an aqueous electrolyte solution of several solutes referred to as sea salt. The chemical composition of
  sea salt is very similar in all oceans, and varies negligibly with time. The mass fraction of dissolved material in
  seawater is termed its absolute salinity." `IAPW08` [searched]
- Reference Composition, mass fractions of the dissolved material (Table D.3): Cl⁻ 0.5503, Na⁺ 0.3066, SO₄²⁻ 0.0771,
  Mg²⁺ 0.0365, Ca²⁺ 0.0117, K⁺ 0.0113, HCO₃⁻ 0.0030, Br⁻ 0.0019. `TEOS10` [searched]
- The six largest sum to 0.994; Cl⁻ and Na⁺ to 0.857. `[computed]`
- Practical Salinity 35 corresponds to Reference Salinity 35.165 04 g/kg. The Reference Composition is the best
  estimate for Standard Seawater, surface water from a region of the North Atlantic. `TEOS10` [searched]
- Practical Salinity is a ratio of conductivities, without a unit; absolute salinity is in g/kg. `MIL10` [read]
- TEOS-10 was adopted in 2010; Practical Salinity stays the value stored in archives. `teos-10.org` primer [searched]
- Spread over the land, the sea's salt "would form a layer more than 500 feet (166 meters) thick", an estimate the
  USGS page takes from NOAA. `USGSS` [summary] (the page answers 403 to a plain request)

## Why it happens

Established:

- Rain is slightly acid, erodes rock and releases ions that rivers carry to the sea. Some are used by organisms and
  removed; others are not. `NWHY` [read], `WHOIS` [read]
- At seafloor vents, water that seeped into the crust and was heated "tends to lose oxygen, magnesium, and sulfates,
  and pick up metals". Underwater eruptions release minerals directly. `NWHY` [read]
- Volcanic gases supply chloride and sulfate. `UWL22` [read]
- Sinks: biological and inorganic sediments, evaporation, vents. `UWL22` [read]. Salt deposits and salty water trapped
  in the pores of sediment. `HAY04` [abstract]
- "About the same tonnage of salt from ocean water probably is deposited as sediment on the ocean bottom", so the ocean
  "today probably has a balanced salt input and output". `NRIV` [read]
- Sea spray is a loop: about 90 percent goes straight back to the ocean and about 10 percent falls on land and runs
  back in rivers. `CSL89` [searched]
- River water, world mean, parts per million: HCO₃ 58.4, SO₄ 11.2, Cl 7.8, NO₃ 1, Ca 15, Mg 4.1, Na 6.3, K 2.3,
  Fe 0.67, SiO₂ 13.1, sum 120 (Table 81). `LIV63` [searched]; the text layer scatters the table, and the values were
  matched against the printed sum.
- From it: 35.165 / 0.120 = about 290 ("some 300 times"); Ca + HCO₃ = 73.4 of 120, 61 percent. `[computed]`

## Residence times

| Ion | MBARI compilation, years | Vancouver Island University notes, years |
|---|---|---|
| Chloride | 87 million | 100 million |
| Sodium | 55 million | 70 million |
| Magnesium | 13 million | 10 million |
| Calcium | 1.1 million | 1 million |
| Iron | 500 | not given |

`MBPT` [read], `VIUR` [read]. MBARI says there are no recent compilations and gives each value's source on the
element's own page; those pages were not opened.

- Residence time is the amount in the ocean divided by the amount entering or leaving each year. `UWL22` [read]
- "Long residence time facilitates good mixing", Marcet's principle. `SOE17` [searched]
- A parcel of water takes about 1,000 years round the conveyor. `NCONV` [read]
- At today's input the oceans would reach their present salinity in "only" 20 million years. `UWL22` [read]. One
  lecture's estimate, and printed as such.

## Why salinity differs

- Tropics: rain lowers it; further out, evaporation raises it; towards the poles melting ice lowers it. The Atlantic is
  the saltiest basin on average; the Red Sea and Persian Gulf reach about 40. `NJSW` [read]
- Freezing: the salt is concentrated in the water beneath the ice. `NJSW`, `NSIDC` [read]
- Rivers: the Knudsen formula's offset "was due to river salts with little Cl coming into the Baltic". `MIL10` [read]

## How it is known

- Marcet (1819) "was the first to suggest that the relative composition of seawater is constant". Forchhammer (1865)
  "made the first extensive investigations of the major inorganic components of surface seawater". Dittmar (1884)
  measured surface and deep water; his results "were in reasonable agreement" with Forchhammer's, "except for Ca2+ in
  deep waters", which is higher because calcium carbonate dissolves. `MIL10` [read]
- Forchhammer 1865, Philosophical Transactions, abstract: samples from the surface and depths, gathered with naval
  officers' help. Crossref record [abstract]; not listed as a source, no sentence rests on it.
- Dittmar analysed 77 samples collected by J. Y. Buchanan on the Challenger expedition. `SALM` [read], a secondary
  site. Dittmar's report itself was not opened.
- Composition "is not totally constant; rather, it varies a little from one ocean basin to another". `MIL10` [read]
- Salinity today comes from electrical conductivity; Argo floats and satellites added much data. `NASAS` [read]
- Cannot see: conductivity does not detect uncharged dissolved matter such as silicic acid. `MIL10` [read]

## Cases: surface salinity at eight points

One kind of number: the surface value of one one-degree square in the World Ocean Atlas 2023 annual field, `decav`,
"average of seven decadal means from 1955 to 2022". File `woa23_decav_s00an01.csv.gz` from NCEI. `WOA23` [read]

| Point | Latitude, longitude | Value |
|---|---|---|
| Baltic, Gotland basin | 57.5, 20.5 | 6.237 |
| Black Sea | 43.5, 34.5 | 18.213 |
| Beaufort Sea | 75.5, −140.5 | 27.796 |
| Bay of Bengal | 18.5, 89.5 | 31.339 |
| Western Pacific warm pool | 2.5, 145.5 | 34.317 |
| North Atlantic subtropics | 25.5, −37.5 | 37.384 |
| Eastern Mediterranean | 34.5, 29.5 | 39.118 |
| Red Sea | 22.5, 38.5 | 39.309 |

The points were picked here to show the range; they are not area means. The field is salinity without a unit; that
this is the practical scale was not seen stated in the product documentation.

## Why it matters

- Density rises with salinity and falls with temperature. `NJSW` [read]. Cold salty water sinks and influences the
  circulation. `NSIDC` [read], `NCONV` [read]
- Water of salinity 35 freezes at about 28.5 °F (the page rounds to −2 °C; 28.5 °F is −1.9 °C). `NJSW` [read]

## Whether it is changing

- "It is now virtually certain that surface salinity contrasts are increasing"; the contrast between high- and
  low-salinity regions rose 0.14 [0.07 to 0.20] from 1950 to 2019. `AR6C9` [searched]
- "Extremely likely that human influence contributed to the pattern of observed changes in near-surface ocean
  salinity" (SPM A.1.4). `AR6` [searched]
- The contrast is between places; neither source says the ocean's total salt is changing.

## What is not known or is argued

- Past salinity. Hay, Floegel and Wold: "salinity of the ocean has decreased during the Phanerozoic"; lowest plausible
  about 43 g/kg for most of the Paleozoic, highest 60, "most probable values are betwee 48 and 52 g/kg in the Early
  Paleozoic". `HAY04` [abstract]. Against it: "sediments indicate constant ocean salinity. Last 1.5 billion years".
  `UWL22` [read], a teaching slide, not a study.
- Magnesium: isotope data "require a significant dolomitic sink (estimated to be 1.5–2.9 Tmol yr⁻¹; 40–60% of the
  oceanic Mg outputs)", "strongly against the conventional view that dolomite formation has been negligible in the
  Neogene". `SHA19` [abstract]
- Ratios: "modern ocean variability is significant across different environments" for Mg:Ca and Sr:Ca. `LEB20`
  [abstract]. Its samples include coasts and reefs, so the article says "from place to place".

## Claims resting on an abstract, a summary or a single teaching source

- `[abstract]`: the three bullets of "What is still argued" (`HAY04`, `SHA19`, `LEB20`).
- `[summary]`: the 166-metre layer (`USGSS`).
- One teaching source: the 20 million years and the 1.5 billion years (`UWL22`).

## What a careful article must not say

- That rivers hold no salt, or that seawater is concentrated river water.
- That the sea grows saltier year by year.
- That the proportions are exactly the same everywhere. Enclosed seas fed by rivers differ most.
- That sea spray is a net loss of salt.
- That a residence time is a measured age; it is a stock divided by a flow.
- That practical salinity is in "parts per thousand" or "PSU" as a unit.
- That the deep water's 1,000 years is how long a salt ion stays.

## Diagram, for the coordinating session

Part: "Where it comes from". Two horizontal stacked bars of equal length, one above the other, each 100 percent of the
dissolved material by weight. Not to scale in total amount; say under it that the sea holds some 300 times more per
kilogram.

| Bar | Segments, percent |
|---|---|
| River water (Livingstone 1963, world mean) | bicarbonate 48.7, calcium 12.5, silica 10.9, sulfate 9.3, chloride 6.5, sodium 5.3, magnesium 3.4, potassium 1.9, others 1.4 |
| Seawater (TEOS-10 Reference Composition) | chloride 55.0, sodium 30.7, sulfate 7.7, magnesium 3.7, calcium 1.2, potassium 1.1, bicarbonate 0.3, others 0.3 |

River shares are each value over the sum of the listed values, 119.87 (others: nitrate, iron). `[computed]`
One colour per substance across both bars; labels on the large segments. It is wrong if the bars differ in length in a
way a reader takes for amount, or if silica is drawn as an ion in the sea's bar. Caption: "What is dissolved, by
weight. River water is a 1963 world average; single rivers differ greatly. Some of the river's salt is sea spray on its
way home. Bicarbonate is a dissolved form of carbon."

## Pictures

Neither science article with an opening picture in `img/science/` is a daylight scene, so this one asks for daylight.
The marks in `figs` are planned positions; set them again once each picture exists.

### Opening picture, 21:9

"A luminous scientific cross-section illustration of land meeting the open sea in clear daylight, pale sky, sunlit
blue-green water. Side view cut through the ground and the water: on the left, grey-brown rocky mountains under a rain
cloud, one river running down to the coast; then the sea deepening to the right over a sediment floor; far right, on a
low ridge on the floor, a few small dark mineral chimneys giving off dark cloudy water. Very fine, sparse pale specks
drift from the river mouth and, fewer of them, from the chimneys and spread evenly through the whole sea; faintly, some
material settles into the layered mud of the seafloor. Fine luminous linework with soft
painted glows, like a modern planetarium or science-museum illustration; precise, calm, beautiful, readable at a
glance. No text, no letters, no numbers, no labels, no arrows, no border, no logo."

- Scale: continent to mid-ocean, compressed; chimneys are tiny beside the mountains.
- Season: none; no snow, no ice.
- Must not be drawn: salt crystals or white grains in the water; any animals, coral, kelp or ships; a volcano erupting
  into the chimneys; chimneys near the shore or in shallow sunlit water.
- What would teach something false: visible lumps of salt; specks thicker near the floor (salt does not sink out);
  a river mouth saltier than the open sea; specks crowding near the floor where the material settles; vents that read
  as a source of salt equal to the river; a sea where salt only arrives.
- Alt: "Rain on mountains, a river running into the sea and, far off on the deep floor, small dark chimneys, with fine
  specks spread through the water and some settling faintly into layered mud."
- Caption: "Rivers and seafloor vents are two ways dissolved substances reach the sea; much of its chloride came long ago as
  volcanic gas, which is not shown. Some leaves again into the seafloor, and vents take some substances out as well as
  adding others. The specks stand for dissolved ions, which cannot be seen. Distances are squeezed together."

### Explainer "cycle", 16:9, part "Where it goes, and how long it stays"

"A classic illustrated-encyclopedia cutaway painting on flat cream paper (#f4efe4), showing one long slice of the
Earth from left to right: rain falling on bare rocky hills and a river running to the sea; behind the hills one
volcano giving off a plume of grey gas; in the middle, deep on the seafloor, a low ridge with dark mineral chimneys
venting; near the right, at the coast of a dry, sunny land, a shallow lagoon cut off by a sandbar, drying, with a
white crust of salt at its edges; at the lower right, a cut through flat layers of grey-brown seafloor mud with a few
tiny shells in it. Detailed, realistic gouache and airbrush painting in the tradition of twentieth-century
natural-history encyclopedias: soft even light, natural colour, crisp edges. No text, no letters, no numbers, no
labels, no arrows, no border, no logo."

- Daylight; no season; hills and lagoon not to scale with the sea's depth.
- Must not be drawn: animals on the seafloor or at the chimneys; glowing lava in the sea; white salt lying on the open
  seafloor; factories, pipes, salt pans with walls.
- False if: the chimneys stand in shallow water; the lagoon is open to the sea on a broad front; shells are giant.
- Planned marks: 1 the hills and river, 2 the chimneys, 3 the volcano, 4 the lagoon, 5 the mud.
- The picture has no clay and no ridge-flank exit, so its caption says "some of the ways", not "the main ways".

### Explainer "places", 16:9, part "Why one sea is saltier than another"

"A classic illustrated-encyclopedia cutaway painting on flat cream paper (#f4efe4), showing a long slice of the upper
ocean from warm to cold, left to right: heavy rain from a tall tropical cloud onto the sea; then a clear sky with
strong sun over a calm sea and faint wisps of vapour rising; then a wide river mouth with paler water spreading a
little way out; at the far right, flat thin sea ice with slightly darker water sinking in soft streaks beneath it.
Detailed, realistic gouache and airbrush painting in the tradition of twentieth-century natural-history
encyclopedias: soft even light, natural colour, crisp edges. No text, no letters, no numbers, no labels, no arrows,
no border, no logo."

- Daylight; the ice is in the freezing season, thin and flat.
- Must not be drawn: icebergs or glaciers (land ice); polar bears, penguins or any animals; salt crystals; a ship;
  sharp walls between the four waters.
- False if: the sinking water looks like pollution or ink; the vapour carries white specks; ice and tropics look like
  neighbours without any transition.
- Planned marks: 1 the rain, 2 the sun and vapour, 3 the river mouth, 4 under the ice.

## What on Bathys it leads to

- No "See it now": Bathys maps no salinity in V1.
- Atlas: `missions.html?id=challenger-expedition` (opened in `missions-data.js`: it sampled the water). A link back
  from that entry is wanted.
- Science: `argo`, `vents`, `how-sound-travels`, `sst`. The subjects of density, deep circulation and freezing belong
  to `warm-lid-cold-deep` and `deep-conveyor`, both unwritten, so neither is linked.
- Glossary terms wanted: Salinity; Practical salinity; Absolute salinity; Residence time; Ion. In the chips today:
  `gl-argo-program`, `gl-hydrothermal-vent`, `gl-thermohaline-circulation`.

## Quotations

- "The chemical composition of sea salt is very similar in all oceans, and varies negligibly with time." IAPWS release,
  September 2008. Not used since the review.
- "The composition of the dissolved material in seawater is not totally constant; rather, it varies a little from one
  ocean basin to another." Millero 2010. Used.

## What is wrong in what the site says today, and what this pack did not cover

The site has no science article on the subject, only two sentences of the Chemistry 101. They name the sources of salt
and say it was "gathered over a very long time", with nothing about salt leaving, so a reader takes it that the sea
keeps filling. Nothing else in them was found wrong.

Not covered: the first ocean's salt and where its chloride came from in the Earth's early history; reverse weathering
into clays; the size of each river and vent flux; brine pools; salt lakes; how salinity affects living things;
desalination; whether land ice melt is measurably diluting the ocean; Dittmar's and Marcet's own papers.

## After the review

The [scientific review](2026-12-25-science-article-why-the-sea-is-salty-review.md) finds these faults in the pack. The
sections above that carry facts are left as gathered, except the picture briefs and the diagram.

- "20 million years" is for all dissolved solids, mostly calcium and bicarbonate in rivers, not for the sea's salt. For
  sodium the river input gives well under 100 million years.
- "500 feet (166 meters)" carries a wrong conversion: 500 feet is 152 m, and the reviewer's own check gives about 150 m.
- The 1.5 billion years rests on one teaching slide with no study behind it. The slide set also gives the ocean's salt
  mass, sulfate and magnesium wrongly, so it carries no number.
- The IAPWS quotation describes present-day seawater; set beside geological time it says the mix never changes. The
  Millero 2010 quotation replaces it.
- Forchhammer's samples are from the surface and from depths, not surface water only.
- The diagram hid bicarbonate inside "others" and treated potassium differently in the two bars.
- The opening picture showed salt only arriving, and vents as a main source of salt.
- The practical scale of the World Ocean Atlas values, not seen stated here, is confirmed by the reviewer in the
  atlas's Volume 2.
- Missing: that most chloride comes from volcanic gas from inside the Earth, mostly long ago (`CSL89`, quoting Siever
  1974), and why river water and seawater differ in their mix.

Sources the article gains from the review:

- Marty and others 2018, Comptes Rendus Geoscience, "Salinity of the Archaean oceans from analysis of fluid inclusions
  in quartz", <https://doi.org/10.1016/j.crte.2017.12.002>: abstract and introduction, `[summary]`, read by the reviewer.
- Lowenstein and others 2001, Science 294, <https://doi.org/10.1126/science.1064280>: as the reviewer cites it; the
  review does not say how much was opened.
- Berner and Berner 1987 (chloride, sodium) and Broecker and Peng 1982 (magnesium, calcium): the sources MBARI's
  element pages cite, not opened.
