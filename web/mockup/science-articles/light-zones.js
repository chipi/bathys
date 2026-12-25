// The science article "light-zones": its entry, its sources and its term labels, merged by science-article-data.js.
(window.SCIENCE_MORE = window.SCIENCE_MORE || []).push({
  article: {
    id: "light-zones", section: "light", title: "The light zones", state: "full", reviewed: true, checked: "25 December 2026",
    hero: ["img/science/light-zones-open.jpg", "A cut through the open ocean in daylight: bright blue water at the top fading to near black, small fish in the dim middle and a few points of living light in the middle and at the bottom", "Daylight fading through the open ocean. The depths are squeezed together, the living things are drawn far too large, and the zones have no edges. The light really falls much faster near the top."],
    line: "Sunlight fades on the way down, and the sea is divided by how much of it is left.",
    short: ["Near the top of the sea there is enough sunlight for tiny drifting life to grow.", "Deeper down there is a dim blue twilight, too weak for most growth but still enough for eyes.", "Deeper still no daylight is left, and almost all the light is made by living things."],
    figs: {
      waters: { alt: "Two columns of sea side by side under the same sun: in clear blue ocean water the daylight reaches far down, in murky green coastal water it is gone close to the surface",
        marks: [[25, 9], [25, 55], [75, 9], [72, 28]],
        keys: [["Clear open ocean.", "Little is in the water to stop the light."], ["Light goes far down.", "Mostly blue light is left here."], ["Coastal water.", "It often holds plankton, mud and coloured matter from land."], ["The dark starts sooner.", "In very murky water, a few metres down."]],
        caption: "The same sunlight in two kinds of water. The depths are squeezed together, and in the sea the light has no sharp edge. Not every coast is murky." },
      nightly: { alt: "The same stretch of open ocean twice: by day small fish and shrimps wait deep in the dim blue, and after dusk many of them are up near the dark surface",
        marks: [[10, 14], [25, 72], [60, 14], [75, 30]],
        keys: [["Day.", "Bright water above."], ["Waiting in the dim.", "Many small animals stay hundreds of metres down."], ["After dusk.", "The surface darkens."], ["The climb.", "Many rise to feed and go back down at dawn. Not all of them do."]],
        caption: "The daily rise and fall of twilight animals. Distances are squeezed and the animals are drawn far too large." }
    },
    parts: [
      { h: "Three layers, named for their light", ps: [
        "Oceanographers split the sea by what sunlight can do at each depth. From the surface to about 200 metres is the sunlit zone. From about 200 to 1,000 metres is the twilight zone. Below that lies the midnight zone, which reaches to about 4,000 metres, with still deeper zones under it.",
        "These are round numbers, and sources do not all agree: one review of deep-sea vision starts the twilight zone at 150 metres. The light does not change suddenly at any of these lines. The 200 metre line is a custom. By the light itself, the well-lit layer where most plant life grows is a few metres deep on some coasts and far deeper in clear ocean." ] },
      { h: "How the light goes", ps: [
        "Water takes light away by absorbing it and scattering it. For any one colour, each metre takes about the same share of what is left, not the same amount, so the light falls steeply at first and then has a long faint tail.",
        "Colours go at different rates. The top metre of water takes almost all of the sun's infrared light, which we cannot see. Of the colours we can see, red goes first. In the clearest ocean water, about 1 in 100 of red light is left near 15 metres, of green light near 70 metres and of blue light near 250 metres. Fainter blue goes on deeper. These are our own calculations, so real places differ. Take those colours together: by our calculation, more than half of that light is gone by 10 metres, and at 100 metres at most a few parts in 100 are left." ] },
      { h: "Why the lines are not fixed", ps: [
        "What is in the water matters most. Near coasts, drifting life, stirred mud and coloured matter washed from land can stop nearly all light within a few metres. Far out in the South Pacific, in some of the clearest water measured, 1 in 100 of the light that drives plant growth was still left near 170 metres.",
        "The season matters too. As a spring bloom of drifting plant life built up in the North Atlantic in 1989, the depth with 1 part in 100 left grew shallower. So did the depth where it made only as much food as it burned, from 64 to 35 metres in under two weeks.",
        "Day, night and latitude change the amount of light itself. A polar winter brings months with no sunrise. The 1 in 100 depth, being a share of whatever arrives, can still stay much the same." ],
        quoteAfter: 2, quote: ["The 1% depth for moonlight is about as deep as that for sunlight.", "Karl Banse, 2004, as quoted by John Marra and colleagues, April 2023"], fig: "waters" },
      { h: "Where growth stops", ps: [
        "Phytoplankton, the microscopic drifting life that lives by light as plants do, needs enough of it to make more than it burns. The usual rule puts that limit where 1 part in 100 of the surface light is left, called the 1 percent light level.",
        "The rule is handy and rough. Some kinds grow below that level. Crusts of coralline algae, a kind of red seaweed, live at 268 metres on a seamount off the Bahamas, and under Arctic sea ice algae were found growing in late March on almost no light at all.",
        "Below the sunlit water, animals depend largely on food made above: it drifts down, or they swim up at night to fetch it." ] },
      { h: "Eyes in the dim and the dark", ps: [
        "In the twilight zone, daylight grows dimmer and bluer with depth and comes more and more from straight above. An animal overhead shows as a dark shape against it. Some fishes, such as the barreleyes, have tube-shaped eyes that gather this faint light and pick out those shapes. Other animals light their bellies to hide their own.",
        "Many twilight animals climb towards the surface at dusk to feed and sink again at dawn. By number, weight and variety of animals, a NOAA Ocean Exploration feature calls it the largest organised movement of animals on the planet. During the Arctic winter, moonlight drives such a movement in tiny drifting animals.",
        "Below about 1,000 metres no daylight remains for any eye. This is the midnight zone. The light there is made by living things, as the science article Bioluminescence describes. Most fishes of this zone are dark brown or black, probably so that they do not reflect that light. In most kinds of anglerfish, the adult female draws in prey with a glowing lure." ], fig: "nightly" },
      { h: "Depths that have been measured", head: ["What", "Where and when", "Depth or light found", "How it is known"], cases: [
        ["Clearest ocean water", "South Pacific gyre near Easter Island, late 2004", "1% of the light for plant growth at up to about 170 m", "Light meters lowered from a ship"],
        ["A spring bloom", "North Atlantic, April and May 1989", "Depth where growth balances use rose from 64 to 35 m", "Analysis of ship measurements"],
        ["Seaweed", "Seamount off San Salvador, Bahamas; found 1984, published 1985 and 1986", "Crusts of red algae at 268 m", "Seen from a submersible"],
        ["Algae under ice", "Central Arctic Ocean, late March 2020", "Growth at about 0.04 micromoles of photons per square metre per second, or less, averaged over a day", "Sensors and samples from an icebound ship"],
        ["Barreleye fish", "Off central California", "Filmed at 600 to 800 m", "Robot submarine cameras"] ],
        note: "The rows are different kinds of measurement: a light level, a balance of growth, two living things and one light reading. They are examples, not limits for the whole ocean." },
      { h: "How it is measured, and what is open", ps: [
        "Ships lower light meters and read the light depth by depth and colour by colour. A simpler tool is the Secchi disk, a plate lowered until it can no longer be seen. Some robot floats carry light sensors. Satellites read the colour coming back from the upper layers, from which scientists estimate how fast light fades there.",
        "A study of satellite readings found that between 2003 and 2022 blue light came to fade faster across 21 percent of the ocean, and slower across 10 percent. Across 9 percent, the lit layer they calculated grew more than a tenth thinner. Its authors name nutrients and sediment near coasts, and changes in ocean circulation, as probable causes of more plankton growth that dims the water. In the open ocean, they say, warming may play a part too." ],
        list: ["Where growth really stops. The 1 percent rule is often criticised, yet some scientists still find it a useful guide, at least in richer seas.", "What this fading does to sea life. Its authors say this is unknown, though they expect it to be serious.", "How faint a light can still drive growth. The Arctic finding lies far below earlier field estimates."] }
    ],
    atlas: [],
    terms: ["gl-epipelagic-zone", "gl-mesopelagic-zone", "gl-bathypelagic-zone", "gl-phytoplankton"],
    more: ["bioluminescence", "colours-at-depth", "why-deep-animals-are-red"],
    sources: ["NOSLT", "NOEXL", "SB81", "STW", "MOR07", "MAR23", "EFOE", "HQ73", "G173", "LIT85", "UPI84", "LIT86", "HOP24", "WL04", "MBARI", "WHOITZ", "SUT21", "NOMID", "LAST16", "AKS17", "WSOP", "BGCA", "DAVS25"]
  },
  sources: {
    NOSLT: ["NOAA National Ocean Service: how far does light travel in the ocean?", "https://oceanservice.noaa.gov/facts/light_travel.html"],
    NOEXL: ["NOAA Ocean Exploration: how far does light travel in the ocean?", "https://oceanexplorer.noaa.gov/ocean-fact/light-distributed/"],
    SB81: ["Smith and Baker 1981, Applied Optics: light in the clearest natural waters", "https://frouingroup.ucsd.edu/Aw_Chl/REFRENCES/Smith-Baker-1981.pdf"],
    STW: ["Stewart, Introduction to Physical Oceanography: light in the ocean and absorption of light", "https://geo.libretexts.org/Bookshelves/Oceanography/Introduction_to_Physical_Oceanography_(Stewart)/06%3A_Temperature_Salinity_and_Density/6.10%3A_Light_in_the_Ocean_and_Absorption_of_Light"],
    MOR07: ["Morel and others 2007, Limnology and Oceanography: optical properties of the clearest natural waters", "https://www.obs-vlfr.fr/proof/ftpv/biosope/prj_life/others_papers/accepted/Morel_et_al_LO_07.pdf"],
    MAR23: ["Marra and others 2023, Frontiers in Marine Science: the depth of the ocean's productive layer", "https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.1052307/full"],
    EFOE: ["University of Hawaii, Exploring Our Fluid Earth: light in the ocean", "https://manoa.hawaii.edu/exploringourfluidearth/physical/ocean-depths/light-ocean"],
    HQ73: ["Hale and Querry 1973: absorption of light by pure water (for our calculation of the infrared)", "https://omlc.org/spectra/water/data/hale73.txt"],
    G173: ["ASTM G173 reference solar spectrum (for our calculation of the infrared)", "https://www.nlr.gov/grid/solar-resource/spectra-am1.5"],
    LIT85: ["Littler and others 1985, Science: deepest known plant life, on an uncharted seamount (abstract)", "https://doi.org/10.1126/science.227.4682.57"],
    UPI84: ["UPI, 28 December 1984: the plant found on a seamount off the Bahamas", "https://www.upi.com/Archives/1984/12/28/Plant-discovery-could-open-up-new-science/5424473058000/"],
    LIT86: ["Littler and others 1986, Deep Sea Research: deep-water plant communities off San Salvador (abstract)", "https://www.mesophotic.org/publications/197"],
    HOP24: ["Hoppe and others 2024, Nature Communications: photosynthetic light requirement in Arctic microalgae (abstract)", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11375000/"],
    WL04: ["Warrant and Locket 2004, Biological Reviews: vision in the deep sea (abstract)", "https://doi.org/10.1017/S1464793103006420"],
    MBARI: ["MBARI: the deep-sea fish with tubular eyes and a transparent head", "https://www.mbari.org/news/researchers-solve-mystery-of-deep-sea-fish-with-tubular-eyes-and-transparent-head/"],
    WHOITZ: ["WHOI Ocean Twilight Zone: migration", "https://twilightzone.whoi.edu/explore-the-otz/migration"],
    SUT21: ["NOAA Ocean Exploration: life in the deep scattering layers, 2021", "https://oceanexplorer.noaa.gov/expedition-feature/technology-development-partnerships-21scattering-layer-features-scattering-layer/"],
    NOMID: ["NOAA Ocean Exploration: the midnight zone", "https://oceanexplorer.noaa.gov/expedition-feature/19biolum-background-midnight-zone/"],
    LAST16: ["Last and others 2016, Current Biology: moonlight and Arctic winter migration (abstract)", "https://doi.org/10.1016/j.cub.2015.11.038"],
    AKS17: ["Aksnes and others 2017, Science Advances: light and the deep scattering layers (abstract)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5451191"],
    WSOP: ["California State Water Resources Control Board: measuring with a Secchi disk", "https://www.waterboards.ca.gov/water_issues/programs/swamp/docs/cwt/guidance/3151.pdf"],
    BGCA: ["Biogeochemical-Argo: measured variables", "https://biogeochemical-argo.org/measured-variables-general-context.php"],
    DAVS25: ["Davies and Smyth 2025, Global Change Biology: darkening of the global ocean (abstract and full text)", "https://doi.org/10.1111/gcb.70227"]
  },
  terms: { "gl-epipelagic-zone": "Sunlit zone", "gl-mesopelagic-zone": "Twilight zone", "gl-bathypelagic-zone": "Midnight zone", "gl-phytoplankton": "Phytoplankton" }
});
