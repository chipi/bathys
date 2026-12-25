// The science article "argo": its entry, its sources and its term labels, merged by science-article-data.js.
(window.SCIENCE_MORE = window.SCIENCE_MORE || []).push({
  article: {
    id: "argo", section: "how-we-know", title: "Argo floats", state: "full", reviewed: true, checked: "25 December 2026",
    hero: ["img/science/argo-open.jpg", "A cut through the open ocean with three slim floats: one at the surface with its antenna out under a small satellite, one drifting deep, and one deeper with a glowing line leading up", "One float's cycle gathered into one view. Real floats are about 1.3 metres long, hundreds of kilometres apart and far smaller against the depth. The glowing line is drawn to show its path; a float gives no light."],
    line: "Robot floats that dive through the open ocean, measure it on the way up and report by satellite.",
    short: [
      "Argo floats are robots that drift with the sea.",
      "About every ten days a float usually goes down deep, comes up measuring how warm and how salty the water is, and sends the numbers home by satellite.",
      "Thousands of them watch the open ocean, though most see only its top two kilometres."
    ],
    figs: {
      float: {
        alt: "A cutaway of a profiling float: a slim upright tube with an antenna and sensors on top, batteries, a pump and an oil store inside, and a soft bladder at the bottom",
        marks: [[50, 8], [58, 18], [50, 46], [50, 68], [50, 90]],
        keys: [
          ["Antenna.", "Finds the float's position and talks to a satellite."],
          ["Sensors.", "Temperature, saltiness and pressure, which gives depth."],
          ["Batteries.", "Their charge largely sets how long the float lives."],
          ["Pump and oil.", "Move oil between a store inside and the bladder outside."],
          ["Bladder.", "Filled, the float takes up more room and rises. Emptied, it sinks."]
        ],
        caption: "The main parts of a float. Models differ in shape and in the order of their parts. Deep floats that dive furthest are often glass balls."
      },
      blind: {
        alt: "A cut through an ocean from a shallow shelf to a deep floor, with a few floats far apart in the upper water, one under sea ice, and the deep water below them left dark",
        marks: [[10, 22], [86, 14], [40, 40], [55, 80]],
        keys: [
          ["Shallow shelf seas.", "The array is designed for the open ocean."],
          ["Under sea ice.", "A float cannot reach a satellite until there is open water."],
          ["Between floats.", "Neighbours are often hundreds of kilometres apart."],
          ["Below 2,000 metres.", "Most floats never go there."]
        ],
        caption: "Where floats see little, or report late. The floats are drawn far too large and the sea far too narrow."
      }
    },
    parts: [
      {
        h: "Ten days, over and over",
        ps: [
          "A standard float is a metal tube about 1.3 metres long, weighing about 40 kilograms. A standard one spends most of its life out of sight. It sinks to about 1,000 metres and drifts there with the current for about nine days. Then it drops to 2,000 metres and rises slowly, measuring the water as it goes.",
          "At the surface it finds its position, usually by GPS, sends what it measured to a satellite and picks up any new orders. Most floats are up for less than an hour. Then they sink and start again. A float often works for five years or more. When its battery is too weak to lift it, it is rarely recovered. A dead float is left to drift deep until its case corrodes and it falls to the sea bed."
        ]
      },
      {
        h: "How it rises and what it measures",
        ps: [
          "A float has no propeller. To go up, it pumps oil from a store inside into a soft bladder outside. It now takes up more room but weighs the same, so it is less dense than the water around it and rises. Drawing the oil back lets it sink.",
          "It records temperature, pressure, which tells the depth, and the water's conductivity, from which saltiness is worked out. Temperatures are accurate to 0.002 °C and depths to within a few metres. Salt sensors can drift as they age, so specialists check the values later against ships and newer floats, and correct them."
        ],
        fig: "float"
      },
      {
        h: "A fleet with no single owner",
        ps: [
          "Argo began putting floats in the sea in 1999, planned around one float every 300 kilometres or so across the ice-free ocean. Today some 4,000 floats or more are at work. About 30 countries run them, each paying for its own; the United States provides about half.",
          "The measurements are free to anyone. Most reach users within 12 hours, soon enough for ocean and weather forecasts. In one test, a British forecasting system did without Argo for a month, and the gap between its temperature and saltiness forecasts and later measurements grew by 5 percent."
        ]
      },
      {
        h: "What ships could not show",
        ps: [
          "Research ships measure the deep sea well, but they are few and costly, and they go where and when a voyage takes them. Floats keep reporting all year, in storms and in places few ships visit.",
          "A steady record matters because the ocean is warming. The world's climate panel judges it virtually certain that the top 700 metres have warmed since the 1970s, and extremely likely that people are the main cause. That judgement rests on much more than Argo. The floats find the sea warming most near the surface, and warming all the way down to 2,000 metres.",
          "Set beside satellite measurements of the sea's height and mass, the floats' readings also help to split sea-level rise into two parts: water added from the land, and seawater swelling as it warms."
        ],
        quoteAfter: 0,
        quote: [
          "While ship-based surveys over the past century were useful for exploring the subsurface ocean state, they were all onetime efforts with large gaps between ship tracks.",
          "Gregory Johnson and co-authors, Annual Review of Marine Science, 2022"
        ],
        head: ["Finding", "Where and when", "What was found", "What it rests on"],
        cases: [
          ["The winter sea", "Far Southern Ocean", "About half of float profiles were taken April to September, against a fifth of ship profiles", "Floats to 2015; ships 1900 to 2013"],
          ["Earth's heat gain", "Global, 2005 to 2015", "About 0.7 watts per square metre more energy coming in than going out, mostly stored in the sea", "Argo with other data"],
          ["Deep currents", "Tropical Pacific, near 1,000 m", "Narrow bands of current side by side, one flowing east, the next west", "Where floats drifted"],
          ["Rain and evaporation", "Surface, 1960 to 1989 against 2003 to 2007", "Mostly, salty regions grew saltier and fresh ones fresher, as warmer air would cause", "Older records against Argo"],
          ["Heat below a heatwave", "North-east Pacific, 2013 to 2016 and 2019 to 2020", "Heat from marine heatwaves at the surface later found stored deeper down", "Maps built from many floats' profiles"]
        ],
        note: "Findings of different kinds, over different years. The figures cannot be compared with one another."
      },
      {
        h: "What it cannot see",
        ps: [
          "Most floats stop at 2,000 metres, so about half the ocean's water lies below them. Deep Argo floats, able to reach 4,000 or 6,000 metres, are being tried in a few regions. Another kind, biogeochemical Argo, adds sensors for things such as oxygen, acidity, nitrate and chlorophyll.",
          "Sea ice keeps a float from its satellite. Some floats now sense ice, stay below it and store their profiles until they can surface, with their positions under the ice only estimated. Shallow shelf seas lie largely outside the plan.",
          "Gaps matter too. Some areas are crowded with floats while others have too few. Swirls of water 50 to 300 kilometres across can pass between them. The array is best at large patterns over months and years. The top few metres are often missed, because the sensor pump is usually switched off there."
        ],
        fig: "blind"
      },
      {
        h: "What is not settled",
        list: [
          "How far to trust readings below 2,000 metres. The deep sensors have not yet met their accuracy goals.",
          "How much error remains in saltiness. Some sensors have read too salty, and the corrected values can take about a year to arrive.",
          "Whether the fuller array gets built. Its planners say it needs roughly four to five times the present investment.",
          "Whether the fleet keeps its size. In 2026 money is short, and a large United States project for the chemistry floats has ended."
        ]
      }
    ],
    live: {
      h: "See it now",
      rows: [["Argo floats that sent at least one profile between 25 November and 25 December 2026, all kinds, worldwide", "4,421", "counted once from Argo's global profile index on 25 December 2026; not a live figure", "sample"]],
      links: [["explore.html", "The Argo floats layer on the Globe"]],
      note: "A count depends on what is counted and when. Argo's own pages have given figures from about 3,600 to 4,000."
    },
    atlas: [["organizations.html?id=argo", "The Argo partners"], ["vessels.html?id=argo-float", "Argo float 3902586, off the Azores"]],
    terms: ["gl-argo-program", "gl-anomaly", "gl-marine-heatwave"],
    more: ["sst", "heatwaves", "how-sound-travels"],
    sources: ["ARGO", "ARGOAB", "ARGOST", "ARGOFAQ", "ARGODF", "WONG20", "JOHN22", "ROEM19", "ARGOPOL", "ARGODEEP", "ARGOBGC", "ARGOONE", "AR6", "ARGOGDAC", "LEA14", "JLL16", "CRAV17", "HOS09", "SCAN20", "USARGO25", "ARGODECL", "SIODSOLO", "EOS26OHC", "EOS26BGC", "GOBGC26"]
  },
  sources: {
    ARGOAB: ["Argo: about the programme", "https://argo.ucsd.edu/about/"],
    ARGOST: ["Argo: implementation status", "https://argo.ucsd.edu/about/status/"],
    ARGOFAQ: ["Argo: frequently asked questions", "https://argo.ucsd.edu/faq/"],
    ARGODF: ["Argo: questions about the data", "https://argo.ucsd.edu/data/data-faq/"],
    WONG20: ["Wong et al. 2020, Frontiers in Marine Science: Argo data, 1999 to 2019", "https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00700/full"],
    JOHN22: ["Johnson et al. 2022, Annual Review of Marine Science: Argo, two decades", "https://doi.org/10.1146/annurev-marine-022521-102008"],
    ROEM19: ["Roemmich et al. 2019, Frontiers in Marine Science: the future of Argo", "https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2019.00439/full"],
    ARGOPOL: ["Argo: floats in the polar seas", "https://argo.ucsd.edu/expansion/polar-argo/"],
    ARGODEEP: ["Argo: the Deep Argo mission", "https://argo.ucsd.edu/expansion/deep-argo-mission/"],
    ARGOBGC: ["Argo: the biogeochemical mission", "https://argo.ucsd.edu/expansion/biogeochemical-argo-mission/"],
    ARGOONE: ["Argo: the OneArgo design", "https://argo.ucsd.edu/oneargo/"],
    ARGOGDAC: ["Argo Global Data Assembly Center: index of all profiles", "https://data-argo.ifremer.fr/"],
    LEA14: ["Lea, Martin and Oke 2014, Quarterly Journal of the Royal Meteorological Society: observations in an ocean forecasting system", "https://doi.org/10.1002/qj.2281"],
    JLL16: ["Johnson, Lyman and Loeb 2016, Nature Climate Change: Earth's energy imbalance", "https://doi.org/10.1038/nclimate3043"],
    CRAV17: ["Cravatte et al. 2017, Journal of Physical Oceanography: deep zonal currents in the tropical Pacific", "https://doi.org/10.1175/jpo-d-17-0043.1"],
    HOS09: ["Hosoda et al. 2009, Journal of Oceanography: surface salinity change seen by Argo", "https://doi.org/10.1007/s10872-009-0049-1"],
    SCAN20: ["Scannell et al. 2020, Geophysical Research Letters: marine heatwaves below the surface", "https://doi.org/10.1029/2020gl090548"],
    USARGO25: ["US Argo national report, 2025", "https://argo.ucsd.edu/wp-content/uploads/sites/361/2025/04/US_Argo_National_Report_AST26.pdf"],
    ARGODECL: ["Argo: status of float deployments", "https://argo.ucsd.edu/?p=6104"],
    SIODSOLO: ["Scripps Institution of Oceanography: the Deep SOLO float", "https://idg.ucsd.edu/instruments/deep-solo/"],
    EOS26OHC: ["Eos, July 2026: funding and ocean heat content data", "https://eos.org/articles/changes-in-funding-could-tank-quality-of-ocean-heat-content-data"],
    EOS26BGC: ["Bif and Jones, Eos, November 2026: the floats that watch ocean chemistry", "https://eos.org/opinions/these-ocean-floats-offer-unique-early-warning-capabilities-we-shouldnt-let-them-go"],
    GOBGC26: ["GO-BGC, August 2026: notice of a change to how its floats dive", "https://argo.ucsd.edu/wp-content/uploads/sites/361/2026/08/GOBGC_float_mission_change.pdf"]
  },
  terms: { "gl-argo-program": "Argo programme" }
});
