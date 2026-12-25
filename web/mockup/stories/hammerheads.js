// The story "Where the hammerheads gather". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {}).hammerheads = {
  id: "hammerheads",
  title: "Where the hammerheads gather",
  question: "Why do the hammerheads at Wolf Island crowd into one corner of it?",
  dek: "Tagged scalloped hammerheads at this small Galápagos island kept to its south-eastern corner, where the current arrives. Five ideas could explain why. Each rests on something seen or measured, and none has been shown to be the reason.",
  collection: "Islands and seamounts",
  published: "25 December 2026",
  reviewed: false,
  hero: ["img/p01.jpg", "Three hammerheads glide through deep blue water", "Photo © Marko Dragoljevic", "https://markodragoljevic.com"],
  evidence: {
    male: ["One tagged male spent half of his tracked time, as the authors estimate it, within about 0.05 square kilometres.", "One male of 2.2 m followed by boat for 44 hours, 2 to 4 November 2007", "Hearn et al. 2010, Marine Biology"],
    posts: ["Of 61 hammerheads tagged at Wolf, 60 were heard at the south-eastern corner and about half at each of two western posts.", "Acoustic receivers around the island, July 2007 to 2008; a receiver hears a tag only from nearby", "Hearn et al. 2010, Marine Biology"],
    seven: ["Seven tracked hammerheads preferred the up-current side of Wolf in both the warm and the cool season.", "Tracked for 19 to 96 hours each, 2007 to 2009; only the abstract was read", "Ketchum et al. 2014, Marine Biology"],
    plank: ["Plankton-eating fish were 29 percent heavier on the south-east sides than on the north-west sides, not a significant difference.", "Stereo-video surveys at Darwin and Wolf, November 2013 and August 2014", "Salinas-de-León et al. 2016, PeerJ"],
    feed: ["No hammerhead was seen feeding at Wolf, while dolphins and Galapagos sharks were.", "Tagging, tracking and dive censuses, 2007 and 2008, by day", "Hearn et al. 2010, Marine Biology"],
    steady: ["Hammerhead schools at a seamount in the Gulf of California did not change position when the current did.", "A 1984 study, known to us only as the Wolf authors report it", "Klimley and Nelson 1984, cited by Hearn et al. 2010"],
    scores: ["Divers scored the current at the south-eastern corner as weak, between 0.75 and 1 on a scale to 3.", "Four dive censuses in 2008, at about 15 to 20 m; often only two divers", "Hearn et al. 2010, Marine Biology, table 1"],
    cocos: ["At Cocos Island, visits lasted longest at one of the three listed cleaning stations, the seamount Alcyone.", "17 tagged sharks, 2011 to 2013; 14 of them had been tagged at Alcyone itself", "Nalesso et al. 2019, PLOS ONE"],
    temp: ["Tracked hammerheads mostly chose water of 23 to 26 °C, at the top of the thermocline.", "Seven sharks with depth and temperature tags at Wolf, 2007 to 2009; only the abstract was read", "Ketchum et al. 2014, Marine Biology"],
    deep: ["In Hawaii, hammerheads dived past 800 m into water of 5 °C, kept their muscles warm, and cooled quickly late in the climb.", "Loggers on adult sharks; only the abstract was read", "Royer et al. 2023, Science"],
    spot: ["At a Mexican seamount, tagged sharks returned to one spot and not to another centred less than 240 m away.", "18 tagged hammerheads recorded by automatic monitors over 10 days; only the abstract was read", "Klimley et al. 1988, Journal of Fish Biology"],
    magnet: ["Night paths of hammerheads in the Gulf of California often followed highs or lows in the magnetic field.", "Tracking at a seamount, as the Wolf authors report it; the 1993 paper was not opened", "Klimley 1993, cited by Hearn et al. 2010"]
  },
  chapters: [
    { id: "male", h: "A shark that stayed put",
      ps: [
        "At 12:18 on 2 November 2007, off Wolf Island in the far north of the Galápagos, Alex Hearn's team began following one hammerhead. He was a male 2.2 metres long, carrying a tag that sent out his depth and temperature every second, and a boat went where the signal went.",
        "After 44 hours he had hardly gone anywhere. The patch that held half of his time covered about five hectares, on the south-eastern side of the island. {ev:male} He left the island's immediate surroundings once, for less than a kilometre. A second shark, tracked a year later, roamed further and still came back. \"Neither individual ever ventured along the north or west of Wolf during the tracks,\" the team wrote.",
        "Two sharks prove little. Many more say the same, and it raises a plain question. Why that corner?"
      ] },
    { id: "side", h: "One side of the island",
      ps: [
        "[Wolf](places.html?id=galapagos-hammerheads) is small, with sea on every side. In 2007 divers tagged 61 hammerheads there, and listening posts on the seabed noted which of them passed close. Sixty were heard at Shark Point, on the south-eastern corner, and nearly fifty at each post beside it.",
        "The two posts on the west heard only about half of the sharks. A typical shark was heard there on one day or on none, against eight to eleven days at the corner. {ev:posts}",
        "A later study by the same group found the preference in both the warm season and the cool one. {ev:seven} It is the side the current strikes first, since the flow here runs from the south-east to the north-west. Video surveys by another team found hammerheads crowding the south-eastern sides of Wolf and of Darwin, its neighbour.",
        "The pattern is strong, not absolute. In July 2008 divers counted more hammerheads at Wolf's northern point than anywhere else. A reason to gather at an island at all is not yet a reason to choose one side of it. So each idea that follows has to explain a place, not only a gathering."
      ],
      exhibit: { type: "bars", title: "Hammerheads by side of the island", unit: "% of video survey strips with hammerheads", max: 100,
        rows: [["Darwin, south-east", 92], ["Wolf, south-east", 59], ["Darwin, north-west", 9], ["Wolf, north-west", 9]],
        caption: "Strips 50 m long at 20 m depth, November 2013 and August 2014. Cool season only, and a share of strips, not a count of sharks.", source: "Salinas-de-León et al. 2016, PeerJ" } },
    { id: "food", h: "Is dinner there?",
      ps: [
        "The first answer anyone would try is food. Where a current splits around an island, the water in front can stall and hold drifting plankton. Small fish would gather to eat it, and hunters would gather to eat them. Hearn's team set this out as one possibility.",
        "The first half can be checked by measuring fish. In 2013 and 2014 another team filmed and sized them along the reefs. Fish as a whole weighed far more on the south-east sides, much of it in sharks. The plankton eaters, the food in this idea, leaned the same way but only modestly, and the scatter between sites was too large to call it a difference. {ev:plank}",
        "The second half is whether the hammerheads eat there. Hearn's team watched dolphins and Galapagos sharks feeding at Wolf. Of hammerheads they wrote: \"Throughout this study, none were ever seen feeding at the island.\" {ev:feed}",
        "That is not proof of fasting. The watching was done in shallow water by day, and the authors add that a shark at the corner might sense prey upstream and reach it sooner after dark. That would make the corner a lookout, not a table."
      ],
      verdict: ["Weakened", "Measured at Darwin and Wolf: more fish on the current side, but no hammerhead was seen eating them."] },
    { id: "easy", h: "An easy place to wait",
      ps: [
        "If the sharks are not eating, perhaps they are saving effort. A hammerhead never stops swimming, so a patch of slack water, where holding position costs little, would be worth having. Hearn's team raised the idea: the schools might stay on that coast to use weaker currents while they rest. Their tracked sharks, circling at Shark Point by day, averaged under half a metre a second, an unhurried pace that suits resting but says nothing about the water.",
        "In the same passage they doubted it. At a seamount in the Gulf of California, hammerheads had been watched while the current changed, and the schools did not move to match it. {ev:steady}",
        "The Wolf team's own records allow a rough look. On every census dive, divers scored the current from nothing to very strong. At the favoured corner it was weak. {ev:scores} But it was scored just as weak, or weaker, on some visits to the western side, where few hammerheads were seen. And at Rockfall, right beside the corner, it was sometimes strong.",
        "These scores were notes about diving conditions, taken at about 15 to 20 metres. We found no measurement of the flow around a resting shark, or of the effort it costs to stay there."
      ],
      verdict: ["Open", "Proposed for Wolf; the one test reported was at another seamount, and no one has measured the current around the sharks."],
      exhibit: { type: "table", title: "Current and sharks around Wolf", head: ["Listening post", "Current, 0 to 3: Jan · May · Jul · Nov", "Tagged sharks heard, of 61"],
        rows: [
          ["Shark Point, south-east", "0.75 · 1 · 1 · 1", "60"],
          ["East Bay, just north", "0 · 1 · 1 · no score", "48"],
          ["Rockfall, just south", "2.25 · not dived · 2 · 0", "46"],
          ["Anchorage, west", "0 · 1 · 1 · 1", "about half"],
          ["Elephant Rock, west", "0.6 · 0 · 1.7 · 1", "about half"],
          ["Pinnacle, north", "1.75 · not dived · 1 · no score", "19, post soon lost"]
        ],
        caption: "Our arrangement of figures from Hearn et al. 2010, 2008 censuses and 2007 tags. The current scores are a few divers' judgement and were not collected to test this." } },
    { id: "clean", h: "The cleaners",
      ps: [
        "The corner has another attraction. Small reef fish there pick parasites off larger animals, and the taggers saw cleaning often, both at Shark Point and at the matching spot on Darwin. A fish that cannot stop swimming could circle such a station all day.",
        "Seeing cleaning where the sharks are does not show which came first. A test would count cleaner fish on several sides of the island and ask whether the sharks follow them. We found no such count at Wolf, and nothing we read names the cleaner fish there or says whether a station also operates on the western side. Without that, an empty western side could mean no cleaners, or cleaners that the sharks pass by.",
        "[Cocos Island](places.html?id=cocos), far to the north-east, shows why it matters. Listening posts there include three known cleaning stations, yet visits lasted longest at one of them, an underwater hill called Alcyone. {ev:cocos} That hints that a cleaning station alone does not settle where a shark lingers. It is a weak hint, because most of the sharks in the comparison had been tagged at Alcyone."
      ],
      verdict: ["Open", "Cleaning is observed at Wolf and Darwin; we found no comparison of cleaners between sides."] },
    { id: "water", h: "The right water",
      ps: [
        "A shoreline map does not show what a shark may care most about: temperature. James Ketchum, with Hearn and others, followed seven hammerheads at Wolf and measured the water from the surface down. The sharks mostly chose 23 to 26 °C, at the top of the thermocline, where warm water gives way to cold. {ev:temp} Their depth shifted with the season, apparently as that boundary moved.",
        "The team suggested that here the sharks \"may carry out essential activities such as cleaning and thermoregulation\", which means managing body heat.",
        "Work far away gives the idea some force. In Hawaii, adult hammerheads dived past 800 metres into water of 5 °C, apparently holding their breath to keep warm, and cooled fast towards the end of the climb. {ev:deep} A day in warm water might be time to recover. Nobody has measured a shark's body heat at Wolf.",
        "What does not fit is the question itself. This explains a depth far better than a side, and the summary we read reports no difference in temperature between one side of the island and another. Nor does it say whether the top of the thermocline is any different a few hundred metres along the shore."
      ],
      verdict: ["Open", "The preferred temperature is measured at Wolf; warming up is proposed, and nothing we read says the corner's water differs."] },
    { id: "night", h: "The way out",
      ps: [
        "Perhaps the day matters less than where it leads. Schools at such places break up for the night, and the sharks move off, presumably to hunt. Hearn's team asked whether this corner is the best place to start from. Their one tracked shark that made night trips always headed east or south-east. They call that anecdotal: it was a single animal.",
        "Or the corner may be a landmark. At Espíritu Santo, a seamount in Mexico, tagged hammerheads stayed grouped by day, went out separately at night, and came back repeatedly to where they were tagged, and not to a second spot a short swim away. {ev:spot} A. Peter Klimley, who worked there, proposed that they steer by the seabed's magnetism. {ev:magnet}",
        "At Wolf, Hearn's team thought light and the shape of the seabed unlikely guides, yet something must let a shark tell this corner from the next. A marker that fine would explain how the sharks keep to it. It would not by itself explain why this corner was chosen. We found no test of it at Wolf."
      ],
      verdict: ["Open", "Proposed for Wolf; one shark's night route was followed there, and the tests of homing and magnetism were in Mexico."] },
    { id: "settle", h: "What would settle it",
      ps: [
        "What is known is where. The tagged hammerheads at Wolf kept to the south-eastern corner, the side the current strikes, and surveys years later found the schools there still. Eating on the spot is the one idea that has lost ground.",
        "What is not known is why. The observation we could not find is one comparison: current, temperature, cleaner fish and sharks recorded hour by hour, at the corner and on another side of the same island. If one of these differed, and the sharks moved when it did, that idea would gain. If nothing differed, navigation would deserve a closer look.",
        "The taggers ended on the same puzzle, and not only for hammerheads. Other large animals favoured that corner too. \"Why would all these species limit their use of the island's coastal waters to these specific sites?\" they asked."
      ],
      exhibit: { type: "table", title: "Five ideas, one corner", head: ["Idea", "Verdict", "Scope and kind of evidence"],
        rows: [
          ["It is where they eat", "Weakened", "Measured at Darwin and Wolf: more fish on the current side, but no hammerhead was seen eating them."],
          ["It is easy water to rest in", "Open", "Proposed for Wolf; the one test reported was at another seamount, and no one has measured the current around the sharks."],
          ["They come to be cleaned", "Open", "Cleaning is observed at Wolf and Darwin; we found no comparison of cleaners between sides."],
          ["The water there suits their body heat", "Open", "The preferred temperature is measured at Wolf; warming up is proposed, and nothing we read says the corner's water differs."],
          ["It marks the way out at night", "Open", "Proposed for Wolf; one shark's night route was followed there, and the tests of homing and magnetism were in Mexico."]
        ],
        caption: "Our summary of the studies cited below, not a table from any one of them." } }
  ],
  follow: {
    atlas: [["places.html?id=galapagos-hammerheads", "Hammerheads of the Galápagos"], ["places.html?id=cocos", "Cocos Island"], ["migration.html?id=galapagos-hammerheads", "The Hammerhead Islands, a feature article on the animal, its year and its birth journey"]],
    science: [["science.html#tracking", "How animals are followed"], ["science-section.html?id=life", "Life in the sea"]],
    data: [["explore.html", "The Globe"]]
  },
  sources: [
    ["Hearn et al. 2010, Marine Biology: hammerhead movements around Wolf Island", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3873083/"],
    ["Ketchum et al. 2014, Marine Biology: movements and habitat preferences at Wolf (abstract)", "https://doi.org/10.1007/s00227-013-2375-5"],
    ["Salinas-de-León et al. 2016, PeerJ: shark biomass at Darwin and Wolf", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4867720/"],
    ["Nalesso et al. 2019, PLOS ONE: hammerheads at Cocos Island", "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0213741"],
    ["Royer et al. 2023, Science: breath holding in deep dives (abstract)", "https://doi.org/10.1126/science.add4445"],
    ["Klimley and Nelson 1984, Behavioral Ecology and Sociobiology: daily movements at a seamount (not opened)", "https://doi.org/10.1007/BF00310214"],
    ["Klimley et al. 1988, Journal of Fish Biology: daily movements to and from a seamount (abstract)", "https://doi.org/10.1111/j.1095-8649.1988.tb05520.x"],
    ["Klimley 1993, Marine Biology: directional swimming and the magnetic field (not opened)", "https://doi.org/10.1007/BF00346421"]
  ]
};
