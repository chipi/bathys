// The story "Where the hammerheads gather". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {}).hammerheads = {
  id: "hammerheads",
  title: "Where the hammerheads gather",
  question: "Why do scalloped hammerheads gather by day at Darwin and Wolf?",
  dek: "By day, hundreds of scalloped hammerheads hang beside two small islands in the north of the Galápagos, always on the same side. Six explanations have been offered. Here is what each one rests on, and what nobody has shown.",
  collection: "The deep",
  published: "25 December 2026",
  reviewed: false,
  hero: ["img/p01.jpg", "Three hammerheads glide through deep blue water", "Photo © Marko Dragoljevic", "https://markodragoljevic.com"],
  evidence: {
    side: ["Hammerheads were on 92 percent of survey lines at south-east Darwin and on 9 percent on the north-west sides.", "Diver-operated stereo-video, November 2013 and August 2014, the cool season only", "Salinas-de-León et al. 2016, PeerJ"],
    female: ["Only 6 of 71 sharks tagged at the two islands were male.", "Acoustic tags placed by freedivers, 2007", "Hearn et al. 2010, Marine Biology"],
    family: ["Among 134 adult females sampled, there was no mother with her young, and one possible pair of sisters.", "Tissue samples compared at nine genetic markers", "Harned et al. 2022"],
    dawn: ["Tagged sharks arrived around dawn and left around dusk.", "71 tagged sharks heard by receivers fixed at Wolf and Darwin, 2007 to 2008", "Hearn et al. 2010, Marine Biology"],
    track: ["One female swam 5.6 km east of Wolf at night and dived to 100 to 300 metres on the way out and back.", "Two sharks followed by boat for 44 and 48 hours", "Hearn et al. 2010, Marine Biology"],
    rub: ["A group entered a sandy patch at Wolf, and a male bent to rub himself on the sand without leaving the formation.", "Cameras at cleaning stations, 2022", "Charles Darwin Foundation"],
    census: ["Divers at Darwin Arch counted 232 sharks an hour in January 2008 and none in May.", "Dive censuses through 2008, sharks per diver-hour", "Hearn et al. 2010, Marine Biology"],
    birth: ["Of 60 females tagged, 27 swam to the mainland or headed straight for it, mainly to Panama.", "Satellite tags on likely pregnant females at Galápagos and Cocos, 2020 to 2025; the births are inferred, not seen", "Salinas-de-León et al. 2026, Conservation Letters"],
    fall: ["Divers' records suggest sightings in the Galápagos have fallen by half since the 1980s.", "Dive-encounter data, as cited in Ecuador's proposal to the Convention on Migratory Species", "Government of Ecuador 2025, citing Peñaherrera et al. 2018"]
  },
  chapters: [
    { id: "gathering", h: "The gathering",
      ps: [
        "[Darwin and Wolf](places.html?id=galapagos-hammerheads) are two rocks at the northern edge of the Galápagos, 38 kilometres apart, with walls that drop for hundreds of metres. By day, [scalloped hammerheads](species.html) school beside them in numbers seen in few other places.",
        "They do not ring the islands. They hang off one corner, the south-east, where the current arrives. {ev:side} Nearly all of them are female. {ev:female} And they are not families: genetic tests found no mothers with daughters among them. {ev:family}",
        "So the question is a sharp one. Why here, why this side, and why by day?"
      ],
      note: "A school is not a hunt. \"Throughout this study, none were ever seen feeding at the island,\" wrote the team that tagged them.",
      exhibit: { type: "bars", title: "Where the sharks are", unit: "% of survey lines with hammerheads", max: 100,
        rows: [["South-east Darwin", 92], ["South-east Wolf", 59], ["North-west sides", 9]],
        caption: "Stereo-video surveys by divers in November 2013 and August 2014, the cool season only.", source: "Salinas-de-León et al. 2016, PeerJ" } },
    { id: "rest", h: "A place to rest",
      ps: [
        "The oldest explanation is that the island is a base. Sharks spend the day there, doing little, and leave at night to feed in open water. The tags fit: sharks came in around dawn and left around dusk. {ev:dawn}",
        "Two sharks were followed by boat for two days each. The female went out to sea at night and dived deep; the male stayed close. {ev:track} Elsewhere, hammerheads dive at night to between 100 and 1,200 metres, presumably for squid.",
        "What is missing is the meal. Two sharks are a small sample, and night feeding has rarely been watched. The explanation says why they leave. It does not say why they come back to this rock."
      ] },
    { id: "cleaning", h: "A place to be cleaned",
      ps: [
        "Divers go to these corners for a reason: it is where small fish clean large ones. At [Cocos Island](place.html), hammerheads swim slowly through schools of barberfish, which pick parasites from their skin. Cleaning was seen often at both Darwin and Wolf.",
        "Cameras left at Wolf in 2022 caught something else, sharks rubbing themselves on a patch of sand. {ev:rub}",
        "Being cleaned where you gather is not the same as gathering to be cleaned. No study has shown that the cleaners are what brings the sharks, and which fish do the cleaning at Darwin and Wolf is not recorded in what we read."
      ] },
    { id: "signpost", h: "A signpost, or a meeting",
      ps: [
        "Two more ideas come from elsewhere. In the Gulf of California, tracked hammerheads left a seamount at night and returned along lines in the seabed's magnetism. If sharks steer by such a map, an island is a landmark on it. Nobody has tested this at Darwin and Wolf.",
        "The other idea is social: a school is where sharks sort themselves and find mates. Mating has been filmed at Cocos, once. But a meeting place that is almost all female is an odd one, and where the adult males spend the year is still unknown."
      ],
      note: "The magnetic work was done in Mexico. Experiments in tanks used other species." },
    { id: "season", h: "The current and the season",
      ps: [
        "The side the sharks choose faces the incoming current, and the researchers offer a possibility: the flow carries food past that corner. It is offered as a possibility, no more. One old explanation can be ruled out. The cold, rich water that wells up in the Galápagos does so in the west; Darwin and Wolf sit mainly in the warm current from Panama.",
        "The gathering also keeps a calendar. {ev:census} There are many sharks from about June to February and few from March to May, and more in the cool months than the warm ones.",
        "Part of the spring gap now has an answer. Satellite tags show females crossing to the mainland, where pups are born in shallow bays. {ev:birth} Not all of them go, and the rest of the seasonal swing is put down to food, with the word \"likely\"."
      ],
      exhibit: { type: "bars", title: "A year at Darwin Arch", unit: "sharks counted per diver-hour, 2008", max: 232,
        rows: [["January", 232], ["May", 0], ["July", 12.5], ["November", 100]],
        caption: "Four dive censuses in one year at one site. The months between were not counted.", source: "Hearn et al. 2010, Marine Biology" } },
    { id: "unknown", h: "What nobody has shown",
      ps: [
        "Put side by side, the six explanations do not compete. A shark can rest, be cleaned and wait for night in the same place. What none of them explains is the choice of these two rocks out of a whole ocean.",
        "The scientists say so themselves. How the sharks find such remote sites each year \"remains unclear\". What makes a shark leave one island for the other is an open question. What they eat inside the reserve has not been identified.",
        "It matters because a gathering that can be predicted can be fished. Sightings have fallen. {ev:fall} Since 2016 a sanctuary of 38,000 square kilometres surrounds both islands, yet the sharks leave it every night, and in spring some leave it for another country."
      ],
      exhibit: { type: "table", title: "Six explanations, side by side", head: ["Explanation", "What supports it", "What is missing"],
        rows: [
          ["A base for resting by day", "Arrive at dawn, leave at dusk; no daytime feeding seen", "Night feeding rarely watched; two sharks tracked"],
          ["Cleaning", "Cleaning seen often at the same corners", "Nothing shows it is the cause"],
          ["A magnetic landmark", "Tracks in the Gulf of California", "Not tested here"],
          ["Meeting and mating", "Mating filmed once at Cocos", "Schools are almost all female"],
          ["Food carried by the current", "The sharks sit on the side the current reaches first", "Offered only as a possibility"],
          ["The season", "Many in the cool months, few from March to May", "The cause is called \"likely\" food; births explain part"]
        ],
        caption: "Our summary of the studies cited below, not a table from any one of them." } }
  ],
  follow: {
    atlas: [["places.html?id=galapagos-hammerheads", "Hammerheads of the Galápagos"], ["migration.html?id=galapagos-hammerheads", "The Hammerhead Islands, a feature article on the journey to the mainland"]],
    science: [["science-section.html?id=life", "Life in the sea"], ["science-article.html?id=sst", "Sea surface temperature"]],
    data: [["explore.html", "Darwin and Wolf on the Globe"], ["pulse.html", "The sea's temperature today"]]
  },
  sources: [
    ["Hearn et al. 2010, Marine Biology: hotspots within hotspots at Wolf and Darwin", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3873083/"],
    ["Salinas-de-León et al. 2016, PeerJ: the largest shark biomass", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4867720/"],
    ["Nalesso et al. 2019, PLOS ONE: hammerheads at Cocos Island", "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0213741"],
    ["Harned et al. 2022: the genetics of the schools and the nurseries", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9797937/"],
    ["Salinas-de-León et al. 2026, Conservation Letters: the birth migrations", "https://doi.org/10.1111/con4.70099"],
    ["Charles Darwin Foundation: sharks rubbing on sand at Wolf", "https://www.darwinfoundation.org/en/news/stories/when-a-sandy-patch-becomes-a-shark-scratching-post-learning-about-chafing-behavior/"],
    ["Charles Darwin Foundation: the seasonal pulse at Darwin and Wolf", "https://www.darwinfoundation.org/en/news/blog/cold-currents-big-predators-the-seasonal-pulse-of-predatory-fish-and-sharks-in-the-northern-galapagos-islands-of-darwin-and-wolf/"],
    ["Government of Ecuador 2025: proposal to list the scalloped hammerhead, Convention on Migratory Species", "https://www.cms.int/sites/default/files/document/2025-11/cms_cop15_doc.30.2.14_listing-proposal-scalloped-hammerhead-shark_e.docx"]
  ]
};
