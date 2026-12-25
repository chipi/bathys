// The story "Two ships, one dig". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {})["grand-congloue"] = {
  id: "grand-congloue",
  title: "Two ships, one dig",
  question: "Cousteau's divers recorded timber lying between two cargoes. How did they dig two wrecks as one?",
  dek: "From 1952 to 1957 the Calypso's divers emptied what was published as one ancient ship. It is now read as two, about a century apart, one lying on the other. The clue was in the dig's own logbook. What misled its readers can be traced in part; which piece of wood belonged to which ship cannot.",
  collection: "Cousteau",
  published: "25 December 2026",
  reviewed: false,
  evidence: {
    log: ["The dig's logbook records a layer of amphorae under timber that had been taken for the keel.", "Fernand Benoit's entry of 5 March 1953, as copied by Luc Long from the logbook held in Avignon", "Long 1987, Archaeonautica 7"],
    sorted: ["The finds fall into two groups, one of about 200 BC and one of about 100 BC.", "The objects and stamps recorded from the dig, sorted by Long with the dates current in 1961; some objects cannot be placed in either group", "Long 1987, Archaeonautica 7"],
    layers: ["For most of the site, the two groups of cargo were clearly separated by remains of wood.", "Long's reading of the daily entries and sketches of 1952 to 1957; 69 of 113 diving days are quoted", "Long 1987, Archaeonautica 7"],
    hull: ["The wood between the cargoes had frames, doubled planking and lead sheathing, as the bottom of a hull does.", "A sketch of 20 October 1954 by Yves Girault and the entries and inventory around it; the structure is read from drawings and descriptions", "Long 1987, Archaeonautica 7"],
    deck: ["In May 1953 the dig concluded that there was one ship with two decks close together.", "Logbook entries of 6 and 11 May 1953, and drawings published by Cousteau in 1954", "Long 1987; Benoit 1954, Gallia"],
    one: ["Benoit's final date for one ship was about 150 to 130 BC.", "The 1961 report, which set Rhodian stamps dated 220 to 180 BC against later pottery and a carbon date from the wood", "Benoit 1961, as quoted by Long 1987"],
    soundings: ["In 1980, older and later material lay in separate places about a dozen metres apart.", "Rapid soundings from the research ship L'Archéonaute on what remained: a zone at 40 to 42 m with no Dressel 1 amphorae, and to the south-west a spread of sherds that was almost all Dressel 1", "Long 1987, Archaeonautica 7"],
    wood: ["Timber sampled in 1991 and 1992 could not be divided between the two wrecks.", "A campaign for wood analysis, which named several kinds of pine, fir and oak; its own report was not read", "Atlas PALM, Grand Congloué 2"]
  },
  chapters: [
    { id: "reef", h: "Under the keel",
      ps: [
        "On 5 March 1953 Fernand Benoit, the official in charge of antiquities for a dig off Marseille, wrote a puzzled line in its logbook. \"Under what we took for the keel, a layer of amphorae,\" it ran: \"2 wrecks or a folded wreck? the question gets complicated.\" {ev:log}",
        "The divers worked from Jacques-Yves Cousteau's ship [Calypso](vessels.html?id=calypso), at the foot of the islet of Grand Congloué, between 32 and 45 metres down. Air pumped from the ship drove a suction pipe that sucked the mud off a slope heaped with wine jars and tableware and strewn with fallen rock.",
        "Benoit did not dive. Most of those who did knew little about excavation. It was the first large dig of its kind, and its published answer was one ship. Today the site is read as two. How did a team that wrote down that line end up there?"
      ],
      note: "Quotations from the logbook and from French writers are our translations." },
    { id: "cargo", h: "Two cargoes in one heap",
      ps: [
        "An amphora is a tall clay jar with two handles, made to carry wine and other goods by sea. Its shape changed over the generations, and many carry a stamp. The heap held two main sorts.",
        "The older group holds about 30 jars from Rhodes, more than 400 of a type called Greco-Italic, and about 7,000 pieces of black-glazed tableware. The later one is 1,200 to 1,500 Roman wine jars of the type called Dressel 1A, most stamped SES, for the Sestius family. Sorted by date, the first group belongs near 200 BC and the second near 100 BC. {ev:sorted}",
        "A single ship can carry an old jar. It is much harder to explain two whole cargoes made a century apart. The idea of two wrecks was raised while the dig was still young, and two scholars who studied the jars, Émile Thévenot and Elizabeth Lyding Will, were the first to argue it in print.",
        "Where things lay mattered as much as what they were. In October 1952 the logbook had already noted Roman jars in the upper layer and the older, rounder jars below. On land, an archaeologist would read that as two periods, the lower one first. Under water, on a steep slope, the same order could also mean an upper deck come to rest on a lower hold."
      ],
      exhibit: { type: "table", title: "The heap, sorted by date", head: ["", "Older group", "Later group"],
        rows: [
          ["Main jars", "Over 400 Greco-Italic", "1,200 to 1,500 Dressel 1A"],
          ["Other jars", "About 30 Rhodian, 7 others", "2 Punic"],
          ["Tableware", "About 7,000 black-glazed pieces (Campanian A)", "About 15 of another black glaze (Campanian B)"],
          ["Stamps", "Rhodian stamps; TI.Q.IVENTI", "SES with anchor or trident"],
          ["Long's wreck date, 1987", "210 to 180 BC", "110 to 70 BC"]
        ],
        caption: "Arranged by us from Long 1987, which lists more kinds of object and some that fit neither date. Counts differ between writers: Benoit in 1954 gave 1,700 Sestius jars, whole or broken." } },
    { id: "deck", h: "The wood read as a deck",
      ps: [
        "The logbook is where the case turns. Long, who studied it in the 1980s, found that for most of the site the two groups were clearly separated by wood. {ev:layers} The divers saw that wood. They drew it. Cousteau sketched it under the Roman jars and labelled it with one word, plank.",
        "A plank between two cargoes can be a floor inside one ship. That is how it was read. On 6 May 1953 the logbook allowed two wrecks, one on the other. Five days later it concluded otherwise: two decks, close together, and one wreck. {ev:deck} In 1954 Benoit printed that two ships could not be accepted, because of where the cargo lay, and Cousteau described an overloaded main deck collapsing into the Greek jars below.",
        "The wood itself says otherwise. A sketch of 20 October 1954 shows, from the top down: Sestius jars and kitchen pottery, a mortised plank, a second plank, lead, and then the older jars. There were frames as well. Frames, a doubled skin and a sheet of lead make the outside of a hull, the part that keeps out the sea and its shipworms. {ev:hull}",
        "Ten days later the logbook noted a frame, perhaps of the keel, above the older jars and below the Sestius ones, and added: \"there would be two wrecks?!!\"",
        "What could bias this: it is one scholar's choice and reading of notes by people who found the structure hard to understand. And a hull can break and fold, so that its own side ends up in the middle of its own cargo. Benoit's report of 1961 said exactly that: the wood was a fallen side, once mistaken for the deck."
      ],
      verdict: ["Weakened", "Read afresh from the logbook and sketches of this dig. The timbers between the cargoes were built like the outside of a hull, not a deck; the wood alone does not rule out a folded side of one ship."],
      exhibit: { type: "table", title: "What the logbook says about the wood", head: ["Date", "What was written or drawn"],
        rows: [
          ["28 to 30 Oct 1952", "Cousteau draws wood between the layers: \"plank\""],
          ["5 Mar 1953", "Amphorae under the supposed keel: two wrecks?"],
          ["11 May 1953", "Two decks close together: one wreck"],
          ["20 Oct 1954", "Sketch: later jars, two planks, lead, older jars"],
          ["30 Oct 1954", "A frame between the layers: two wrecks?!!"],
          ["29 Jul 1955", "A storm; talk of one wreck or two; one diver says two"]
        ],
        caption: "A few entries chosen by us from the extracts in Long 1987, shortened and translated. The sketches themselves were not seen by us." } },
    { id: "dates", h: "The dates pulled together",
      ps: [
        "If the wood belonged to one ship, everything around it had to have sailed at once. So one ship needed one date, and the date would not sit still. Between 1954 and 1961 the published figures ran from 230 to 130 BC.",
        "Benoit's first study, in 1954, put the whole load at 200 to 175 BC, Sestius jars included. That was awkward: a related stamp, Sestius with a star or a palm, had turned up at the town of Cosa in Italy in ground no older than 130 BC. Benoit's solution was two men: the Sestius of the wreck was a father or grandfather of the other.",
        "By the final report the figure had moved to between 150 and 130 BC, between the Rhodian stamps, dated 220 to 180, and the later pottery. {ev:one} Benoit argued that old and new shapes lay side by side, with no empty layer between them, and that styles shaded slowly into one another. In 1957 Benoit had answered that the spread of dates behind the two-wreck idea had no scientific basis.",
        "Later work went against the compromise. The dating of black-glazed pottery and of Dressel jars was refined at other sites, and three later authors returned to two wrecks, around 190 BC and early in the first century BC. Long's figures keep the two a century apart.",
        "What could bias this: the types are dated by finds elsewhere, and those dates move. They can show that the jars were made far apart. They cannot by themselves show that two ships brought them."
      ],
      verdict: ["Weakened", "Dated by stamps raised here and by types found elsewhere. The main jars and tableware fall into two groups about a century apart, which a single voyage does not easily explain."],
      exhibit: { type: "table", title: "One ship, many dates", head: ["Published", "Author", "Date BC"],
        rows: [
          ["1954", "Cousteau", "about 230"],
          ["1954", "Benoit", "200 to 175"],
          ["1955", "Lallemand", "145"],
          ["1956", "Benoit", "220 to 180"],
          ["1957", "Benoit", "180 to 150"],
          ["1961", "Lamboglia", "160 to 150"],
          ["1961", "Benoit", "150 to 130"],
          ["1971", "Lamboglia", "170 to 160"]
        ],
        caption: "Dates given to the site as one wreck, as listed in the notes of Long 1987; the 1971 entry is from a congress of 1961. They are not measurements of one thing by one method." } },
    { id: "return", h: "Back to the reef",
      ps: [
        "A folded ship and two ships predict different things on the seabed. A ship that broke and spilled should leave its mixed load in the spill. Two ships should leave, somewhere, a patch of one without the other.",
        "In 1980 a team from the French state service for underwater archaeology went back to what was left, with rapid soundings from its research ship. To the north-east, at 40 to 42 metres, they found timber remains under Greco-Italic jars and black-glazed ware, and no Dressel 1 at all. About a dozen metres to the south-west lay broken jars that were almost all Dressel 1. {ev:soundings} Two more groups of timber lay near: one, like the first in size, under a mixed spread of sherds; one higher up, perhaps the side of the later ship.",
        "Those soundings, with the logbook, are why the site is now listed as two wrecks: Grand Congloué 1, and Grand Congloué 2, which came down on top of it.",
        "What could bias this: the site had been emptied, dug in funnels, cleared of boulders, partly with dynamite, and sounded again in 1961. The 1980 work was quick, led by Long, the same scholar who read the logbook, and its detailed study was still to be published in 1987; we did not find it. Some ground stayed mixed.",
        "The wood has given less. When the site was opened again in 1991 and 1992 to sample timber, the remains had decayed, and the fragments of the two ships could not be told apart. {ev:wood} A keel, several frames and planks came up in the 1950s. Which ship many of them held together is still hard to say."
      ],
      verdict: ["Holds", "Measured at this site, by quick soundings of what the dig had left. Older and later material lay partly in separate places. Open. The timbers have been sampled here, and could not be divided between the two ships."] },
    { id: "untested", h: "Ideas nobody tested",
      ps: [
        "The way of digging may have done its own harm. Frédéric Dumas, one of the lead divers, later wrote that working in funnels and vague trenches could only lead to confusion. In 1952 the logbook wondered whether the Sestius jars had been loaded at a later port of call. The Italian archaeologist Nino Lamboglia suggested that a few late dishes might have been thrown from another boat, later. We found no test of any of these."
      ] },
    { id: "after", h: "Afterwards",
      ps: [
        "The ground at the foot of the islet is now closed to diving. In 2010 and 2011 several hundred of the amphorae went back under water, off the Frioul islands and Niolon, where divers can see them. Others are in the museums of Marseille."
      ] },
    { id: "settle", h: "What would settle it",
      ps: [
        "What is still missing is a plan that places each timber and each jar in three dimensions as it lay before anyone moved it. No later work can make one. A full account of the wood and the finds left from 1980 and after, set against the 1950s inventory, might still move some pieces from one ship to the other.",
        "What is known is that the finds are of two periods, that wood lay between them, and that two ships explain it best. What is not known is where one ship ends and the other begins in every part of the heap. Dumas, looking back, wished the team had dug a wide trench all round the pile, beyond the last fallen jar, and studied its disorder before changing anything."
      ],
      exhibit: { type: "table", title: "The ideas, one by one", head: ["Idea", "Verdict", "Scope and evidence"],
        rows: [
          ["The wood between the cargoes was a deck", "Weakened", "Read afresh from the logbook and sketches of this dig. The timbers between the cargoes were built like the outside of a hull, not a deck; the wood alone does not rule out a folded side of one ship."],
          ["Everything sailed at one date", "Weakened", "Dated by stamps raised here and by types found elsewhere. The main jars and tableware fall into two groups about a century apart, which a single voyage does not easily explain."],
          ["The two cargoes belong to two ships", "Holds", "Measured at this site, by quick soundings of what the dig had left. Older and later material lay partly in separate places."],
          ["Each timber can be given to its ship", "Open", "The timbers have been sampled here, and could not be divided between the two ships."]
        ],
        caption: "Our summary of the studies cited below, not a table from any one of them." } }
  ],
  follow: {
    atlas: [["vessels.html?id=calypso", "Calypso, the ship the dig was worked from"], ["organizations.html?id=cousteau", "Cousteau's team"]],
    science: [],
    data: []
  },
  sources: [
    ["Long 1987, Archaeonautica 7: the two wrecks of Grand Congloué, a study of the dig's logbook (in French)", "https://www.persee.fr/doc/nauti_0154-1854_1987_num_7_1_896"],
    ["Benoit 1954, Gallia 12: the amphorae and pottery, the first study (in French)", "https://hal.science/hal-01924494/document"],
    ["Atlas PALM: the wreck Grand Congloué 2, its history and later work (in French)", "https://www.atlaspalm.fr/s48_grdcongloue2.htm"]
  ]
};
