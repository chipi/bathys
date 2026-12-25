// The story "The year the line jumped". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {})["sst-2023"] = {
  id: "sst-2023",
  title: "The year the line jumped",
  question: "Why did the surface of the sea jump to a record in 2023?",
  dek: "For more than a year from 2023, the sea outside the polar regions was warmer at the surface than in any year before, by a margin not seen in the satellite record. Long warming put such a jump within reach. What else it took is partly measured and partly still argued.",
  collection: "Data stories",
  published: "25 December 2026",
  reviewed: false,
  evidence: {
    sombrero: ["At one coral restoration site off the Florida Keys, every coral was found dead on 20 July 2023.", "A site visit by the Coral Restoration Foundation's own teams, reported by its restoration programme manager; no count of colonies is given", "Coral Restoration Foundation, July 2023"],
    peak: ["In one record of the sea outside the polar regions, 31 July 2023 passed the previous daily high, set in March 2016, and August reached 20.98 °C.", "ERA5, a computer reconstruction from observations, giving the temperature about 10 m down, 60°S to 60°N", "Copernicus Climate Change Service, August and September 2023"],
    margin: ["From April 2023 to March 2024 the sea surface between 60°S and 60°N averaged 0.25 °C above any earlier April to March.", "NOAA's daily blended record of satellites, ships, buoys and floats, from 1982", "Terhaar et al. 2025, Nature"],
    days: ["The sea surface held above every earlier value for the time of year for 450 days, from April 2023 to July 2024.", "A European satellite record, 60°S to 60°N, compared day by day with 1980 onwards", "Merchant et al. 2025, Environmental Research Letters"],
    odds: ["With the warming trend of the time, a jump of at least 0.25 °C is a 1-in-512-year event, with a range of 205 to 1,185 years.", "Artificial series of 100 million years built from the observed trend, spread and year-to-year memory of sea surface temperature; with no trend, none produced such a jump", "Terhaar et al. 2025, Nature"],
    models: ["Climate models produce jumps as large as this one 11 times in 270 runs, and every one comes with an El Niño.", "35 climate models, the years 2000 to 2040", "Terhaar et al. 2025, Nature"],
    faster: ["One satellite study finds the underlying warming of the sea surface rose from 0.06 °C a decade in 1985 to 1989 to 0.27 °C in 2019 to 2023.", "A statistical fit to a satellite record from 1985, with El Niño, volcanoes and the Sun allowed for", "Merchant et al. 2025, Environmental Research Letters"],
    switch: ["In models with no human influence, a sudden rise in global temperature of at least 0.25 °C from one year to the next came in 1.6 percent of years, and in 10.3 percent when a long La Niña had just given way to El Niño.", "64 climate models and 58,021 model years; air and sea surface temperature together, not the sea alone; single models range from 0 to 52 percent after such a switch", "Raghuraman et al. 2024, Atmospheric Chemistry and Physics"],
    pattern: ["The pattern of warm and cool sea in 2023 lifted global temperature strongly, though within what earlier years had shown.", "A model-derived weighting of observed temperature patterns, compared with years since 1950", "Samset et al. 2024, Communications Earth & Environment"],
    wind: ["Over the North Atlantic, winds in June 2023 in the east were the weakest for a June since 1979, and the warmed surface layer became unusually thin.", "A reconstruction of the weather from observations, and temperature and salt profiles from floats and other instruments, against 1981 to 2010", "England et al. 2025, Nature"],
    budget: ["The thin layer was the main reason for the North Atlantic heat: it would have been almost as severe with a normal summer's flow of heat through the surface.", "An ocean model and an observation-based heat budget, equator to 60°N, May to August 2023; the result held when extra sunlight was added as a test of cleaner air", "England et al. 2025, Nature"],
    albedo: ["In 2023 the Earth reflected less sunlight than in any year of the satellite record, mostly because low cloud had declined.", "Satellite measurements of radiation from 2000 and a weather reconstruction from 1940, over the whole globe", "Goessling, Rackow and Jung 2025, Science"],
    share: ["The extra sunlight accounts for 0.22 °C of the air temperature of 2023, give or take 0.04.", "A simple two-layer model of the climate fed with the satellite figures; the weather reconstruction gives a smaller effect", "Goessling, Rackow and Jung 2025, Science"],
    air: ["Two climate models put the warming from all cuts in air pollution between 2013 and 2023, ships included, at 0.044 °C, with a range of 0.012 to 0.076.", "Model runs with the emissions of 2013 and of 2023; a figure for global temperature over ten years, not for the jump", "Wang et al. 2026, PNAS"],
    most: ["A 2026 study gives most of the jump in global air temperature in late 2023 to the arrival of El Niño after La Niña.", "Observations and reconstructions only, August to October 2023 against 2022; the air temperature, not the sea", "Mex et al. 2026, Communications Earth & Environment"],
    ships: ["A modelling study finds that the 2020 cut in sulphur from ships could account for much of the recent gain in the Earth's heat.", "One model with and without the cut; its effect since 2020 equals 80 percent of the observed rise in heat retained", "Yuan et al. 2024, Communications Earth & Environment"],
    hunga: ["The 2022 Hunga volcanic eruption cooled the southern half of the globe slightly, by about 0.1 °C.", "Satellite measurements fed into radiation and climate calculations for 2022 and 2023", "Gupta et al. 2025, Communications Earth & Environment"],
    again: ["In August 2026, as a new El Niño built, the same record that peaked in 2023 passed that year's August value and reached a new daily high.", "ERA5, about 10 m down, 60°S to 60°N: 21.07 °C for the month; some other records did not make it a monthly record", "Copernicus Climate Change Service, September 2026"]
  },
  chapters: [
    { id: "reef", h: "Every coral at one site",
      ps: [
        "On 20 July 2023 a team from the Coral Restoration Foundation dived at Sombrero Reef, off the Florida Keys, where they had been planting coral for over a decade. \"What we found was unimaginable — 100% coral mortality,\" said Phanor Montoya-Maya, who managed the restoration programme. {ev:sombrero} Sites further up the Keys, where the water was cooler, were not yet showing such losses.",
        "The heat off Florida was one patch in something far larger. Eleven days later, one of the main records of the whole sea between 60° south and 60° north, the oceans outside the polar regions, passed the highest value in its satellite years, and in August it went higher still. {ev:peak}",
        "Seas warm and cool from year to year, and records fall. This time the old mark was beaten by a wide margin, and for more than a year. Why?"
      ] },
    { id: "line", h: "How big the jump was",
      ps: [
        "Take the yearly average from April, when the jump began, to the next March. From April 2023 the sea surface between 60° south and 60° north averaged 0.25 °C above the best earlier year. {ev:margin} The three largest margins before were 0.16, 0.14 and 0.09 °C.",
        "Day by day, the sea stayed above everything recorded for the time of year for 450 days. {ev:days} It did not even follow the calendar. The sea outside the polar regions is usually warmest around March, yet in that first record, a computer reconstruction of the weather and the sea surface, August 2023 averaged 20.98 °C, above the old monthly high of 20.89 set in March 2016.",
        "The North Atlantic did most to surprise: it beat its own yearly record by 0.42 °C. The North Pacific and the eastern tropical Pacific ran very warm too, but each had been warmer before, measured against its own recent past.",
        "No single thermometer says this. Each record is stitched from satellites, ships and floating instruments, reads a slightly different depth and leaves out the polar seas. They agree that the jump was large, not on every decimal, and the figures here should not be mixed between records."
      ],
      exhibit: { type: "bars", title: "By how much a new record beat the old", unit: "°C, yearly average April to March, sea surface 60°S to 60°N", max: 0.25,
        rows: [["1997–98", 0.14], ["2009–10", 0.09], ["2015–16", 0.16], ["2023–24", 0.25]],
        caption: "The four largest margins in NOAA's daily record since 1982, in order of date. These are margins over the previous record, not temperatures. No interval is given.", source: "Terhaar et al. 2025, Nature, CC BY 4.0" } },
    { id: "warming", h: "Warming put it in reach",
      ps: [
        "The first idea is the plainest one. The sea has been warming for decades, so a warm year now starts high. Is that, together with ordinary good and bad luck, enough to explain it?",
        "Jens Terhaar and colleagues at the University of Bern tested it. From the observed record they took the trend, the spread of the years around it and how much one year remembers the last, and built artificial series millions of years long. With the warming trend, a jump this large turns up about once in 512 years. {ev:odds} With the trend removed, it never does. Climate models, run freely, make such jumps too, about half as often. {ev:models}",
        "What could bias this? The satellite record is short, so the trend and the natural swings are both hard to pin down, and the odds move a lot when they do. The team's own summary is that the jump was unlikely but not unexpected.",
        "What does not fit is the steady trend itself. Christopher Merchant and colleagues find the warming of the sea surface has sped up. {ev:faster} A steeper climb would make the jump less of a fluke. Others see no need for that to explain 2023."
      ],
      verdict: ["Holds", "Tested on this event with observed sea temperatures and climate models: without the long warming a jump this size is practically impossible. Open. Whether the warming has itself sped up, which would make such a jump less rare, is argued."] },
    { id: "nino", h: "The switch in the Pacific",
      ps: [
        "Long warming explains why the jump could happen, not why then. From 2020 to 2022 the tropical Pacific sat in an unusually long La Niña, its cool phase. In 2023 it swung to [El Niño](science-article.html?id=sst), the warm one.",
        "Shiv Priyam Raghuraman and colleagues asked whether that swing alone could do it, in climate models with no added greenhouse gases or pollution. A rise of a quarter of a degree or more in global temperature within a year was rare, and about six times more common after a long La Niña gave way to El Niño. {ev:switch} A second team found the 2023 pattern of warm seas strong but not beyond earlier years. {ev:pattern} Every model jump in Terhaar's study came with El Niño too.",
        "What could bias this? The models count air and sea together, differ widely from one another, and have only two real cases of such a switch to be checked against.",
        "What does not fit: this El Niño was weaker than the two before it, yet the sea stayed at record warmth longer. Merchant's team finds that El Niño set it off, but that nearly half of its excess over the 2015–16 peak needs the faster warming. Studies of the air temperature split: one gives El Niño only a small part, another most of the jump. {ev:most}"
      ],
      verdict: ["Holds", "As a trigger, in models of global temperature, air and sea together: a switch from a long La Niña to El Niño raises the odds of a sudden rise. Weakened. As the whole explanation: the models call such a rise uncommon even after the switch, and estimates made on this event disagree on its share, and some leave much unexplained."],
      exhibit: { type: "table", title: "Three strong El Niños", head: ["Event", "Pacific swing, °C", "Days at record", "Mean margin, °C"],
        rows: [["1997–98", "3.2", "374", "0.12"], ["2015–16", "2.9", "428", "0.13"], ["2023–24", "2.7", "450", "0.18"]],
        caption: "Swing: the peak of the El Niño index less its average in the La Niña year before. Days and margin: the sea surface 60°S to 60°N above all earlier values for the date; the first two counts join spells broken by a few days. A satellite record, our choice of columns from Merchant et al. 2025, Table 1, CC BY 4.0." } },
    { id: "wind", h: "A still summer over one ocean",
      ps: [
        "El Niño is a Pacific event, but the sharpest surprise was in the North Atlantic. Matthew England and colleagues tested whether calm weather did it. Wind stirs the top of the sea. Without it, the sun's heat stays in a thin skin, which warms fast, as a shallow pan does.",
        "In June 2023 the winds over the eastern North Atlantic were the weakest of any June since 1979, and the warm top layer grew unusually thin. {ev:wind} In July the west followed. Averaged over the summer it was 20.6 metres deep, against about 25 in the summers of 1980 to 2000. A heat budget then asked which mattered more, the extra sunshine or the thin layer. It was the layer. {ev:budget}",
        "What could bias this? The budget rests on a reconstruction of the weather that does not follow changes in air pollution from year to year, and on an ocean model. The authors added extra sunlight to test that, and the answer held.",
        "What does not fit: near the Gulf Stream, currents carried the heat, and in some places, among them stretches of the shipping lanes, extra sunshine mattered more. And this is one ocean, a part of the record and not the whole."
      ],
      verdict: ["Holds", "North Atlantic, May to August 2023, from observed winds and water and a model heat budget: weak winds left a thin layer that warmed fast. Open. Whether the same happened in other oceans is outside what that study tested."] },
    { id: "sun", h: "More sunlight got in",
      ps: [
        "The last idea looks at the whole planet. A thin layer warms fast only if heat keeps arriving, and Helge Goessling, Thomas Rackow and Thomas Jung asked whether more of it did, and whether that could account for warmth that the known causes had not.",
        "Satellites showed the Earth reflecting less sunlight in 2023 than at any time in their record, mainly because low cloud had thinned, above all over the Atlantic. {ev:albedo} Using a simple model, they put the effect at 0.22 °C of that year's warmth, about the gap that earlier sums had left. {ev:share}",
        "What could bias this? Their figure is for air temperature over land and sea, not for the sea alone. The satellites and the weather reconstruction disagree on its size. And warm water can itself clear low cloud, so cause and effect run both ways.",
        "Why the cloud thinned is not known. Cleaner air is one candidate, since ships and industry now release less of the haze that helps make bright cloud, but estimates of how much that matters differ widely: one modelling study puts it at a few hundredths of a degree over ten years, another far higher. {ev:air} {ev:ships} Natural swings, El Niño among them, and a response of cloud to warming itself are the others."
      ],
      verdict: ["Holds", "Measured worldwide, 2023: the planet took in more sunlight as low cloud thinned; its effect on temperature is worked out with a simple model, for air as well as sea. Open. Why the cloud thinned: cleaner air, natural swings and a response to the warming itself are all proposed."],
      exhibit: { type: "bars", title: "One accounting of the air temperature of 2023", unit: "°C above 1850–1900, global air temperature · the thin lines are 90% ranges", max: 1.25,
        rows: [["Less sunlight reflected", 0.22, [0.18, 0.26]], ["A stronger Sun, near its 11-year peak", 0.027, [0.022, 0.032]], ["El Niño", 0.07, [0.03, 0.11]], ["The rest, long warming included", 1.16, [1.07, 1.25]]],
        caption: "Air temperature over land and sea, not the sea surface. The parts add to the year's 1.48 °C. The sunlight figure comes from satellites through a simple model; the weather reconstruction gives less. The El Niño figure comes from comparing earlier El Niño years.", source: "Goessling, Rackow and Jung 2025, Science, accepted author version" } },
    { id: "smaller", h: "Smaller suspects",
      ps: [
        "The Hunga volcano threw water vapour high into the air in 2022, but a satellite-based study finds that the eruption as a whole cooled the southern half of the globe slightly. {ev:hunga} The solar cycle added a few hundredths of a degree. Less Saharan dust over the Atlantic has been proposed, and we found no test of its share."
      ] },
    { id: "after", h: "Afterwards",
      ps: [
        "By mid-July 2024 the daily values had stopped setting records, though they stayed above any year before 2023. The models had expected such jumps to fade back towards the long trend. In August 2026, with a new El Niño building, one of the records passed its 2023 mark. {ev:again}"
      ] },
    { id: "settle", h: "What would settle it",
      ps: [
        "What is missing is one account for the whole sea: for every ocean, the kind of heat budget made for the North Atlantic, showing how much came from thin layers, how much from sunlight and how much from the Pacific's swing. We found no study that does that.",
        "Goessling's team names the other gap: how much of the cloud decline is natural, how much is cleaner air and how much is warming feeding itself. They call that \"crucial for assessing the current and expected future warming\".",
        "Known: the long warming made the jump possible, El Niño helped set it off, and calm air heated the North Atlantic. Not known: how much each gave, and whether the sea now climbs faster."
      ],
      exhibit: { type: "table", title: "The ideas, one by one", head: ["Idea", "Verdict", "Scope and evidence"],
        rows: [
          ["Long warming put it in reach", "Holds", "Tested on this event with observed sea temperatures and climate models: without the long warming a jump this size is practically impossible."],
          ["The warming has sped up", "Open", "Whether the warming has itself sped up, which would make such a jump less rare, is argued."],
          ["The switch to El Niño set it off", "Holds", "As a trigger, in models of global temperature, air and sea together: a switch from a long La Niña to El Niño raises the odds of a sudden rise."],
          ["The switch explains all of it", "Weakened", "As the whole explanation: the models call such a rise uncommon even after the switch, and estimates made on this event disagree on its share, and some leave much unexplained."],
          ["Weak winds heated a thin layer", "Holds", "North Atlantic, May to August 2023, from observed winds and water and a model heat budget: weak winds left a thin layer that warmed fast."],
          ["The same happened elsewhere", "Open", "Whether the same happened in other oceans is outside what that study tested."],
          ["More sunlight got in", "Holds", "Measured worldwide, 2023: the planet took in more sunlight as low cloud thinned; its effect on temperature is worked out with a simple model, for air as well as sea."],
          ["The cause of the thinner cloud", "Open", "Why the cloud thinned: cleaner air, natural swings and a response to the warming itself are all proposed."]
        ],
        caption: "Our summary of the studies cited below, not a table from any one of them." } }
  ],
  follow: {
    atlas: [],
    science: [["science-article.html?id=sst", "Sea surface temperature and the anomaly"], ["science-article.html?id=heatwaves", "Marine heatwaves"]],
    data: [["pulse.html", "The sea on Pulse. To come from Bathys's own record: the daily sea surface temperature, 60°S to 60°N, one line a year since 1981"]]
  },
  sources: [
    ["Terhaar et al. 2025, Nature: how unlikely the jump was", "https://www.vliz.be/imisdocs/publications/ocrd/412106.pdf"],
    ["Merchant et al. 2025, Environmental Research Letters: a faster warming of the sea surface", "https://doi.org/10.1088/1748-9326/adaa8a"],
    ["Raghuraman et al. 2024, Atmospheric Chemistry and Physics: the El Niño switch", "https://acp.copernicus.org/articles/24/11275/2024/"],
    ["Samset et al. 2024, Communications Earth & Environment: steady warming and sea temperature patterns", "https://centaur.reading.ac.uk/118571/"],
    ["England et al. 2025, Nature: the North Atlantic summer", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12176657/"],
    ["Goessling, Rackow and Jung 2025, Science: less reflected sunlight (accepted author version)", "https://epic.awi.de/59831/1/adq7280_Merged_AcceptedVersion_v20241206.pdf"],
    ["Wang et al. 2026, PNAS: what cleaner air added", "https://europepmc.org/articles/PMC13214044"],
    ["Mex et al. 2026, Communications Earth & Environment: El Niño and the jump in air temperature", "https://europepmc.org/articles/PMC13167450"],
    ["Yuan et al. 2024, Communications Earth & Environment: the sulphur cut from ships", "https://europepmc.org/articles/PMC11139642"],
    ["Gupta et al. 2025, Communications Earth & Environment: the Hunga eruption", "https://europepmc.org/articles/PMC11949836"],
    ["Copernicus Climate Change Service, August 2023: the July record", "https://climate.copernicus.eu/global-sea-surface-temperature-reaches-record-high"],
    ["Copernicus Climate Change Service, September 2023: the August record", "https://climate.copernicus.eu/record-high-global-sea-surface-temperatures-continue-august"],
    ["Copernicus Climate Change Service, September 2026: August 2026", "https://climate.copernicus.eu/copernicus-august-was-worlds-joint-hottest-month-record-pushing-global-temperatures-back-above"],
    ["Coral Restoration Foundation, July 2023: Sombrero Reef", "https://coralrestoration.org/post/historic-heatwave-triggering-coral-die-off-in-florida"]
  ]
};
