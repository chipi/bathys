// The science article "how-sound-travels": its entry, its sources and its term labels, merged by science-article-data.js.
(window.SCIENCE_MORE = window.SCIENCE_MORE || []).push({
  article: {
    id: "how-sound-travels", section: "sound", title: "How sound travels", state: "full", reviewed: true, checked: "25 December 2026",
    hero: ["img/science/how-sound-travels-open.jpg", "A cross-section of the open sea: light fades near the surface while arcs of sound from a whale spread far across the water and echo from the floor", "Sunlight stops near the top; sound goes on. The arcs show the idea: real sound bends and weakens, and the whale and ship are not to scale."],
    line: "Sound is a pressure wave, and in the sea it goes fast and, when its pitch is low, very far.",
    short: [
      "Under water, light soon fades, but sound can travel a very long way.",
      "Sound goes more than four times as fast in the sea as in the air.",
      "Low, deep notes lose the least to the water itself, and people and some whales use echoes to find things they cannot see."
    ],
    figs: {
      reach: {
        alt: "A cutaway of the open sea with a low sound and a high sound leaving the same place: the high one fades out close by, the low one carries across the whole picture",
        marks: [[10, 45], [28, 35], [82, 60]],
        keys: [["One place, two sounds.", "A high note and a low note start together."], ["The high note.", "The water turns its energy into heat quickly."], ["The low note.", "The water takes very little of it, so it carries on."]],
        caption: "The idea only. Both sounds also weaken by spreading out and by meeting the surface and the floor."
      },
      echo: {
        alt: "A cutaway of a ship sending sound down to an uneven seafloor, one beam straight below and a fan of beams to each side",
        marks: [[50, 14], [50, 50], [50, 84], [24, 76]],
        keys: [["The ship.", "It sends a short pulse and waits."], ["Straight down.", "Half the there-and-back time, times the speed of sound, gives the depth."], ["The floor.", "It sends part of the sound back as an echo."], ["A fan of beams.", "A multibeam sounder measures a strip of seafloor at once."]],
        caption: "The beams are drawn far fewer, and the ship far larger, than they are."
      }
    },
    parts: [
      { h: "A push passed along", ps: [
        "Sound is a wave of pressure. Water near the source is squeezed and let go, and it passes the push to the water beside it. In the sea it does this at about 1,500 metres a second. In air the figure is about 340.",
        "Light does badly by comparison. In the clearest ocean water only about 1 percent of blue light is left 250 metres down, and red is gone far sooner. A loud, low sound can be picked up hundreds of kilometres away, and farther."
      ] },
      { h: "What sets its speed", ps: [
        "Three things, mainly: temperature, salt and pressure. Warmth, salt and pressure each make sound go faster. Oceanographers put numbers on this with formulas such as Mackenzie's equation of 1981, which takes temperature, salinity and depth and returns a speed.",
        "In water near 10 °C, by that equation, one degree of warming adds nearly 4 metres a second. One more gram of salt in a kilogram of water adds a little over 1. A kilometre of depth adds about 16.",
        "Going down, these pull against each other. Cooling water slows sound, while rising pressure speeds it up. In a yearly average for one spot in the South Atlantic, the speed is 1,515 metres a second at the surface, falls to 1,480 about 950 metres down, and climbs to 1,524 at 4,000 metres."
      ], fig: "profile" },
      { h: "Why low notes go farthest", ps: [
        "As sound travels, the water turns a little of its energy into heat. This is absorption. In the sea it comes from the water itself and from two things dissolved in it, magnesium salts and boric acid. It rises steeply with pitch.",
        "Take water at 10 °C near the surface. Absorption alone halves the energy of a 100 hertz hum only after some 3,000 kilometres. At 1,000 hertz it takes about 50 kilometres, at 10,000 hertz about 3, and at 100,000 hertz less than 100 metres.",
        "Real sounds fade sooner than that. They spread out, and they lose energy where they meet the surface and the floor. But in the open ocean the low notes are the long travellers."
      ], fig: "reach" },
      { h: "It bends towards slow water", ps: [
        "Sound does not keep to straight lines. Where one side of a wave is in faster water than the other, that side gets ahead, and the wave swings round towards the slower side.",
        "So the layer where sound is slowest can hold it. A wave that strays gently upwards into warmer water is turned back, and so is one that strays gently down into water under higher pressure. A science article still to come, “The deep sound channel”, takes up this layer."
      ], quoteAfter: 0, quote: ["Sound waves bend, or refract, towards the area of minimum sound speed.", "Sharon Nieukirk, NOAA Ocean Explorer"] },
      { h: "Reading the echoes", ps: [
        "An echo sounder sends a pulse down and times its return. Halve the time, multiply by the speed of sound, and you have the depth. Through 4,000 metres of water the round trip takes a little over 5 seconds.",
        "The speed matters: get it wrong by 1 percent there and the depth is out by about 40 metres. So survey ships measure it. Seafloor maps such as GEBCO, which gives the Globe most of its depths, join echo soundings with estimates worked out from satellites where no ship has sounded.",
        "Some animals use the same trick. A tag on a sperm whale's nose recorded echoes from creatures up to 144 metres ahead. People can also just listen: several hydrophones, which are underwater microphones, can together place a calling whale without making any sound."
      ], fig: "echo" },
      { h: "Four sounds, followed", head: ["Sound", "Where and when", "How far", "How it is known"], cases: [
        ["Explosive charges", "Set off near Perth, Australia, 1960", "About 19,820 km, one way", "Detected at Bermuda"],
        ["A 57 hertz hum", "Sent from a ship near Heard Island, 1991", "To receivers in oceans around the world", "Heard on hydrophones set out for the test"],
        ["Blue whale calls", "Off the Western Antarctic Peninsula, reported 2007", "Whales located up to 200 km away", "Hydrophones moored on the floor"],
        ["Sperm whale clicks", "A tagged whale, reported 2020", "Echoes from up to 144 m ahead", "A recorder on the whale's nose"]
      ], note: "These are not one kind of number. The sources differ greatly in strength, and the last row is an echo, which has to go out and come back." },
      { h: "What is changing, and what is argued", ps: [
        "Warmer water carries sound faster, so the time a signal takes across an ocean says something about its temperature. An experiment from 1996 to 2006 used this to follow temperatures across the eastern North Pacific.",
        "The carbon dioxide people release is also making the sea more acidic, and that lowers absorption by boric acid. How much this matters is argued. A 2008 study calculated that the sea already absorbs over 12 percent less low-pitched sound than before the rise in carbon dioxide, and expected a noisier ocean as human noise grew too. A 2010 computer model, which also followed how sound moves and bounces, compared 1960 with 2250 at three places and found background noise changing by about a fifth of a decibel at most.",
        "Speed also changes with season, time of day, place and depth, so any one figure is only a sample of a moving sea."
      ] }
    ],
    atlas: [["species.html?id=blue-whale", "Blue whale"]],
    terms: ["gl-sofar-channel", "gl-thermocline", "gl-bathymetry", "gl-gebco"],
    more: ["deep-sound-channel", "echolocation", "noise-in-the-sea", "mapping"],
    sources: ["WEBB", "DSPD", "SB81", "MACK", "WOA23", "AM98", "MAC20", "LIEGE", "NOAAAC", "OEMB", "GEBFAQ", "GEBGRID", "TON20", "NOSSON", "HIFT", "BOW94", "SIR07", "HES08", "JC10"]
  },
  sources: {
    WEBB: ["Webb, Introduction to Oceanography, 6.4 Sound (open textbook)", "https://geo.libretexts.org/Bookshelves/Oceanography/Book%3A_Introduction_to_Oceanography_(Webb)/06%3A_Physical_Oceanography/6.04%3A_Sound"],
    DSPD: ["Discovery of Sound in the Sea: how fast sound travels", "https://dosits.org/science/movement/how-fast-does-sound-travel/"],
    SB81: ["Smith and Baker 1981, Applied Optics: light in the clearest natural waters", "https://frouingroup.ucsd.edu/Aw_Chl/REFRENCES/Smith-Baker-1981.pdf"],
    MACK: ["Mackenzie 1981, the nine-term equation for the speed of sound, as transcribed", "https://gorbatschow.github.io/SonarDocs/sound_speed_sea_mackenzie.en/"],
    WOA23: ["NOAA World Ocean Atlas 2023: average temperature and salinity", "https://www.ncei.noaa.gov/products/world-ocean-atlas"],
    AM98: ["Ainslie and McColm 1998 absorption formula, as written in the echopype library", "https://github.com/OSOceanAcoustics/echopype/blob/main/echopype/utils/uwa.py"],
    MAC20: ["Macaulay et al. 2020, Journal of the Acoustical Society of America: absorption in seawater", "https://repository.library.noaa.gov/view/noaa/53948/noaa_53948_DS1.pdf"],
    LIEGE: ["Raick, University of Liège: introduction to acoustic propagation in the ocean", "https://orbi.uliege.be/bitstream/2268/312035/1/Introduction%20to%20acoustic%20propagation%20in%20the%20ocean.pdf"],
    NOAAAC: ["NOAA Ocean Explorer: understanding ocean acoustics", "https://archive.oceanexplorer.noaa.gov/explorations/sound01/background/acoustics/acoustics.html"],
    OEMB: ["NOAA Ocean Exploration: multibeam sonar", "https://oceanexplorer.noaa.gov/technology/sonar/multibeam.html"],
    GEBFAQ: ["GEBCO: frequently asked questions", "https://www.gebco.net/about-us/faq"],
    GEBGRID: ["GEBCO: how the grid is developed", "https://www.gebco.net/data-products/gridded-bathymetry-data/grid-development"],
    TON20: ["Tønnesen et al. 2020, Biology Letters: what a sperm whale hears back", "https://europepmc.org/articles/PMC7480161"],
    NOSSON: ["NOAA Ocean Service: what is sonar", "https://oceanservice.noaa.gov/facts/sonar.html"],
    HIFT: ["University of Washington: the Heard Island Feasibility Test", "https://staff.washington.edu/dushaw/heard/index.shtml"],
    BOW94: ["Bowles et al. 1994: marine mammals and the Heard Island test", "https://pubmed.ncbi.nlm.nih.gov/7963037/"],
    SIR07: ["Širović et al. 2007: how far blue and fin whale calls are located", "https://pubmed.ncbi.nlm.nih.gov/17672667/"],
    HES08: ["Hester et al. 2008, Geophysical Research Letters: a noisier ocean at lower pH", "https://doi.org/10.1029/2008GL034913"],
    JC10: ["Joseph and Chiu 2010, Journal of the Acoustical Society of America: noise and acidification", "https://doi.org/10.1121/1.3425738"]
  },
  terms: { "gl-sofar-channel": "SOFAR channel", "gl-thermocline": "Thermocline", "gl-bathymetry": "Bathymetry", "gl-gebco": "GEBCO" }
});
