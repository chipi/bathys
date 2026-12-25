// The science article "sst": its entry, its sources and its term labels, merged by science-article-data.js.
(window.SCIENCE_MORE = window.SCIENCE_MORE || []).push({
  article: {
    id: "sst",
    section: "temperature",
    title: "Sea surface temperature and the anomaly",
    state: "full",
    
    reviewed: true, checked: "25 December 2026",
    hero: ["img/science/sst-open.jpg", "A cut through the top of the ocean from a warm sea on one side to an icy sea on the other, with a satellite, a ship and a drifting buoy", "The sea's surface is warm in the tropics and close to freezing near the poles. A picture of the idea; in the ocean these places are thousands of kilometres apart, and the warm layer is far thinner than it looks."],
    line: "The temperature of the top of the sea, mapped for the whole ocean day by day.",
    short: [
      "Every day, satellites, ships, buoys and floats take the temperature of the top of the sea.",
      "Their readings are joined into one map, warm in the tropics and cold near the poles.",
      "Set beside what is usual for each place and date, the map shows where the water is warmer or cooler than usual."
    ],
    figs: {
      measure: {
        alt: "A cutaway of the sea and the sky above it: a satellite overhead, a ship drawing water in through its hull, a small drifting buoy at the surface and a profiling float rising from below",
        marks: [[20, 12], [36, 48], [62, 44], [82, 68]],
        keys: [
          ["An infrared satellite", "reads the heat radiation of the very top, where there is no cloud."],
          ["A ship", "often measures water drawn in several metres down."],
          ["A drifting buoy", "carries a thermometer about 20 centimetres down."],
          ["An Argo float", "rises from the deep and takes its highest reading a few metres down."]
        ],
        caption: "Four ways of taking the sea's temperature, brought into one view. Sizes and depths are not to scale."
      },
      upwelling: {
        alt: "A cutaway of a coast: wind blowing along the shore, surface water moving out to sea and colder water rising next to the land",
        marks: [[30, 18], [28, 42], [64, 62], [78, 34]],
        keys: [
          ["Wind", "blows along the coast, the right way round."],
          ["Surface water", "is pushed out to sea."],
          ["Cold water", "rises from below to take its place."],
          ["Near the shore", "the surface is now colder, and often rich in nutrients."]
        ],
        caption: "Upwelling, one reason the map is not simply warm near the Equator and cold near the poles. The turning of the Earth, which sets the direction the water moves, is not drawn."
      }
    },
    parts: [
      {
        h: "Which surface",
        ps: [
          "The top few metres of the sea are not all one temperature, so scientists name the layers. The skin is the topmost film, less than a millimetre thick. An infrared instrument reads it from about 10 to 20 millionths of a metre down. Heat leaving the sea passes through this film, so it is usually a little cooler than the water just beneath, by about 0.17 °C on average.",
          "Just below is the sub-skin, within the first millimetre. Anything measured deeper is a temperature at depth, often called bulk temperature. On a calm, sunny day the upper few metres can warm in layers, by as much as 5 °C, and cool again at night. The foundation temperature is the one underneath that daily rise and fall."
        ]
      },
      {
        h: "Four ways to take it",
        ps: [
          "No single instrument sees the whole ocean well. Satellites cover great areas but read only the top, and infrared instruments cannot see through cloud. Microwave sensors see through most cloud, in coarser detail, and struggle in heavy rain and near coasts. Thermometers in the water are direct, but each reads only where it happens to be.",
          "Bathys shows NOAA's OISST record, which begins on 1 September 1981 and blends them into a grid of squares a quarter of a degree wide, at most about 28 kilometres. Its satellite readings are infrared. They are corrected towards the ships, buoys and floats, and buoys and floats count for more than ships, whose readings are noisier. Where nothing was seen, the value is estimated from what is around it. The result stands for the water about 20 centimetres down, not the skin. A first version of each day is replaced about two weeks later."
        ],
        head: ["Who measures", "Depth it reads", "What it adds", "What limits it"],
        cases: [
          ["Infrared satellite", "The skin, millionths of a metre", "Wide, frequent coverage", "Cloud, dust and volcanic haze"],
          ["Drifting buoy", "About 20 centimetres", "Steady, accurate readings", "Goes where the water takes it"],
          ["Ship", "Often several metres, at the engine's water intake", "A record far older than satellites", "Water can warm on its way in"],
          ["Argo float", "A few metres at the highest", "Accurate readings from far out at sea, also used in the blend", "Few readings at the very top"]
        ],
        note: "The depths are typical ones. Single instruments differ.",
        fig: "measure"
      },
      {
        h: "Why the map looks as it does",
        ps: [
          "The first pattern is latitude. The sun heats the tropics most, and the warmest water lies there, while near the poles the sea is close to freezing, about −2 °C. Then the currents bend the bands. Off many east coasts, currents such as the Gulf Stream carry warm water towards the poles. Off many west coasts, currents such as the one off California bring cool water towards the Equator.",
          "Winds also bring cold water up from below, which is called upwelling. Along the equator in the Pacific, the water off Asia is in a normal year about 8 °C warmer than in the east, where deeper water rises. In El Niño years that contrast weakens.",
          "Through the year the most direct sunshine shifts north and south, and the warmth follows it late. Water warms and cools more slowly than land, so away from the tropics the sea is usually warmest weeks after the longest day."
        ],
        fig: "upwelling"
      },
      {
        h: "What an anomaly is",
        ps: [
          "A temperature alone does not say whether something is odd: 15 °C is warm for one place and cold for another. An anomaly is the day's temperature minus the long-term average for that place and date. If the average is 18 °C and today reads 19.5 °C, the anomaly is +1.5 °C.",
          "The average has to come from stated years, called the baseline. OISST's own anomaly uses 1971 to 2000, filled in from ship and other direct readings for the years before the satellites. Where the sea has warmed, a newer baseline gives smaller anomalies for the same water. Marine heatwaves ask a further question, whether the warmth is rare and lasting; the science article on them explains how."
        ]
      },
      {
        h: "How it has changed",
        ps: [
          "The world's climate panel judges it very likely that the global average sea surface temperature rose by about 0.88 °C from 1850–1900 to 2011–2020, and by 0.60 °C from 1980 to 2020. It judges it extremely likely that human influence, mainly the greenhouse gases people release, is the main driver of the warming of the upper ocean, the top 700 metres, since the 1970s.",
          "Since 1950 the rise has been uneven. The Indian Ocean, the western equatorial Pacific and the strong currents on the western sides of the oceans have warmed faster than average. The Southern Ocean, the eastern equatorial Pacific and the northern North Atlantic have warmed more slowly, or cooled slightly. In Europe's Copernicus record, which is built differently from OISST, the average between 60° south and 60° north was highest in 2024, then 2023, then 2025."
        ]
      },
      {
        h: "What the record cannot see",
        ps: [
          "It is a map of the top only. It says nothing about the heat stored below, and where sea ice covers more than about a third of the water it fills in the freezing point of seawater. Its squares smooth away small features, so a bay or a single reef may be quite different from its square. Where cloud hides the sea for long, it leans on neighbours and on the few instruments there.",
          "The instruments themselves change. From 2016 to 2019 the earlier version of OISST read about 0.14 °C too cold against Argo floats, mainly because many buoy reports stopped reaching it when their data format changed. The version that replaced it in 2020 halved that gap. After big eruptions in 1982 and 1991, haze made some satellite readings more than 1 °C too cool, and direct readings were needed to correct them."
        ],
        quoteAfter: 0,
        quote: [
          "An analysis is not necessarily the best source of SST for a single point in space or time because it is a smoothed product.",
          "Viva Banzon and colleagues, on the OISST record, 2016"
        ]
      },
      {
        h: "What is still argued",
        list: [
          "How well the differences between ships, buoys and satellites have been removed.",
          "Why parts of the ocean, the eastern equatorial Pacific among them, have warmed so little, and how much is natural variation.",
          "Whether upwelling shields some coasts from warming, and for how long."
        ]
      }
    ],
    live: {
      h: "See it now",
      rows: [
        ["Sea surface temperature, average of the ocean from 60°S to 60°N", "20.6 °C", "a sample figure, not a measurement. The live one gives its date, from NOAA OISST v2.1", "sample"],
        ["Its anomaly, the same area, against 1971–2000", "+0.61 °C", "a sample figure, not a measurement. The live one gives its date, from NOAA OISST v2.1", "sample"]
      ],
      links: [
        ["pulse.html", "The anomaly on Pulse"],
        ["explore.html", "The temperature and anomaly layers on the Globe"]
      ],
      note: "The area leaves out the polar seas and most of the sea ice. The anomaly uses the provider's baseline; marine heatwaves are measured against another, so the two are not compared."
    },
    atlas: [
      ["migration.html?id=marine-iguanas", "Marine iguanas of the Galápagos"],
      ["migration.html?id=sardine-run", "The sardine run"]
    ],
    terms: ["gl-oisst", "gl-anomaly", "gl-climatology", "gl-baseline", "gl-argo-program"],
    more: ["heatwaves", "warm-lid-cold-deep", "upwelling", "argo"],
    sources: ["CERSAT", "MIN19", "HUA21", "BAN16", "NCEI", "ERD71", "NCIRC", "NGLOB", "NASAT", "PMEL", "NUPW", "AIPS", "AR6C9", "AR6", "C3S25", "ARC25"]
  },
  sources: {
    CERSAT: ["Ifremer CERSAT: defining sea surface temperature", "https://cersat.ifremer.fr/Thematics/Sea-Surface-Temperature/Defining-sea-surface-temperature"],
    MIN19: ["Minnett et al. 2019, Remote Sensing of Environment: half a century of satellite sea surface temperature", "https://repository.library.noaa.gov/view/noaa/45265"],
    ARC25: ["NOAA Arctic Report Card 2025: sea surface temperature, and how the record treats sea ice", "https://arctic.noaa.gov/report-card/report-card-2025/sea-surface-temperature-2025/"],
    HUA21: ["Huang et al. 2021, Journal of Climate: the improved daily record, version 2.1", "https://repository.library.noaa.gov/view/noaa/33412"],
    BAN16: ["Banzon et al. 2016, Earth System Science Data: the blended daily record", "https://essd.copernicus.org/articles/8/165/2016/essd-8-165-2016.pdf"],
    ERD71: ["NOAA CoastWatch: the daily record's data description and baseline", "https://coastwatch.pfeg.noaa.gov/erddap/info/ncdcOisst21Agg_LonPM180/index.html"],
    NCIRC: ["NOAA: ocean circulations", "https://www.noaa.gov/jetstream/ocean/circulations"],
    NGLOB: ["NOAA: global atmospheric circulations", "https://www.noaa.gov/jetstream/global/global-atmospheric-circulations"],
    NASAT: ["NASA Earth Observatory: sea surface temperature maps", "https://science.nasa.gov/earth/earth-observatory/global-maps/sea-surface-temperature/"],
    PMEL: ["NOAA Pacific Marine Environmental Laboratory: what is El Niño", "https://www.pmel.noaa.gov/elnino/what-is-el-nino"],
    NUPW: ["NOAA: what is upwelling", "https://oceanservice.noaa.gov/facts/upwelling.html"],
    AIPS: ["Inside Science, 2014: why the coldest days are still to come", "https://www.aip.org/inside-science/solstice-shmolstice-why-the-coldest-days-are-still-to-come"],
    AR6C9: ["IPCC Sixth Assessment, Working Group I, chapter 9: ocean", "https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_Chapter09.pdf"],
    C3S25: ["Copernicus Climate Change Service: Global Climate Highlights 2025", "https://climate.copernicus.eu/sites/default/files/custom-uploads/GCH-2025/GCH2025-full-report.pdf"]
  },
  terms: { "gl-oisst": "OISST", "gl-anomaly": "Anomaly", "gl-climatology": "Climatology", "gl-baseline": "Baseline", "gl-argo-program": "Argo program" }
});
