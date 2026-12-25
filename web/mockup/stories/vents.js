// The story "After the lava". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {}).vents = {
  id: "vents",
  title: "After the lava",
  question: "How does life find its way back to a hot spring on the seafloor that lava has wiped clean?",
  dek: "Lava buries a vent and its animals. Within months new ones are settling on the bare rock, in water with no sunlight. Some of who arrives has been measured. By which road they come has mostly not.",
  collection: "The deep",
  published: "25 December 2026",
  reviewed: true,
  hero: ["img/stories/vents-open.jpg", "Fresh black lava on the deep seafloor in a lamp's beam: a few small white tubes with red tips, tiny limpets, two white crabs, and warm water shimmering from a crack", "Bare lava and the first settlers at a deep vent, lit by a lamp. Bathys illustration, not a view of one place"],
  evidence: {
    paved: ["On 29 April 2025 researchers in the submersible Alvin found the Tica vent, alive the day before, covered in fresh lava.", "Dives in the submersible Alvin on 28 and 29 April 2025, about 2,500 m down on the East Pacific Rise near 9°50′N", "University of Delaware UDaily, May 2025"],
    cleared: ["A January 2006 eruption destroyed the vent communities between 9°48′ and 9°52′N; those at 9°47′N and further south survived.", "Cruises to the same vents before and after, with colonisation surfaces set out from five months after the eruption", "Mullineaux et al. 2020, Proceedings of the Royal Society B"],
    plates: ["Nine months after, six stacks at two vents held 6,762 snails and limpets: 3,225 named as L. tevnianus, 76 as Ctenopelta, 3,428 as Lepetodrilus only.", "Our sum of the public counts from samplers recovered in late 2006: Ctenopelta porifera 76, Lepetodrilus tevnianus 3,225", "Mullineaux et al., BCO-DMO dataset 733173"],
    slow: ["The mix of species settling was still changing 11 years after the eruption.", "Plates recovered between 9 and 135 months after the eruption, compared with blocks set out before it", "Mullineaux et al. 2020, Proceedings of the Royal Society B"],
    rare: ["On the slow-spreading Mid-Atlantic Ridge an eruption might not come for 10,000 years.", "An estimate from the geology of ridges, which the study cites and did not measure", "Mullineaux et al. 2020, after Perfit and Chadwick 1998"],
    local: ["Before the eruption, the evidence was that larvae reaching an established vent came mostly from nearby.", "Earlier larval sampling on this ridge, as summarised by a later study of the same group", "Adams et al. 2011, Science"],
    switched: ["After the eruption the species arriving as larvae and settlers changed sharply, and several once prominent ones disappeared.", "Larval supply and colonisation monitored before and after the 2006 eruption; only the abstract was read", "Mullineaux et al. 2010, PNAS"],
    margin: ["A nearby vent that lava had not covered was also invaded by the pioneers, possibly from the cleared vents.", "Plates at V-vent 22 months after the eruption, compared with the covered vent and with pre-eruption blocks", "Mullineaux et al. 2012, PLOS ONE"],
    newcomer: ["The limpet Ctenopelta porifera had not been reported within 350 km of the site before the 2006 eruption.", "Its nearest known adults lived at 13°N", "Mullineaux et al. 2020 and 2012"],
    pumps: ["The public record of pump catches lists one Ctenopelta from November 2004, before the eruption, and 16 from November 2006 to January 2007.", "Plankton pumps near the sea floor, 1998 to 2025; our sums", "BCO-DMO dataset 986309"],
    days: ["Larvae of the giant tubeworm live about 38 days on their reserves, and in the currents measured here would rarely travel more than 100 km along the ridge.", "An estimate from larval metabolism measured in the laboratory and currents measured at 9°50′N; only the abstract was read", "Marsh et al. 2001, Nature"],
    eddy: ["In early 2005 larval catches at this ridge fell sharply while unusual deep currents ran, after a surface eddy about 375 km across passed over.", "Sediment traps and current meters on the sea floor, November 2004 to April 2005, set against satellite measurements of sea level", "Adams et al. 2011, Science"],
    model: ["A computer model of the ocean gave a deep northward current, reaching nearly eight degrees of latitude, when such eddies passed.", "Simulation with the HYCOM ocean model; no larvae were tracked", "Adams et al. 2011, Science"],
    unseen: ["Larvae of the vent tubeworms have never been detected in the water.", "The authors' statement, citing earlier sampling", "Bright et al. 2024, Nature Communications"],
    cavities: ["Under lifted slabs of lava, adult tubeworms and other vent animals were living in water-filled cavities.", "Six slabs lifted by a remotely operated vehicle in July 2023, 2,515 m down at 9°50′N, in an area the authors give as about 20 by 20 m", "Bright et al. 2024, Nature Communications"],
    before2025: ["The public pump record includes catches from late January and early February 2025, less than three months before the April eruption.", "Three pump samples; one holds a Ctenopelta", "BCO-DMO dataset 986309"]
  },
  chapters: [
    { id: "paved", h: "Paved over",
      ps: [
        "On 28 April 2025 [Alvin](vessels.html?id=alvin), a submersible that carries three people, reached the Tica vent, about 2,500 metres down on the East Pacific Rise. Around the hot springs stood tubeworms, with mussels, crabs and fish. The next day Andrew Wozniak, a marine scientist at the University of Delaware, went down with a student, Alyssa Wentzel. Fresh lava lay over dead stands of tubeworms, and molten rock flashed through the murk. \"Tica was barren,\" Wozniak said. \"Almost completely gone.\" {ev:paved}",
        "This has happened here before. A vent is a spring of warm or hot water rich in chemicals, and its animals live on bacteria that use them. When lava buries one, the water may keep flowing, but almost nothing fixed to the rock survives. The new community has to come mostly as larvae, specks adrift in cold, dark water. How do they find the place?"
      ] },
    { id: "observed", h: "Back within months",
      ps: [
        "The best record comes from the eruption before. In January 2006 lava wiped out the vent animals along a stretch of the ridge near 9°50′ north. Those a few kilometres to the south survived. {ev:cleared} Lauren Mullineaux's team from the Woods Hole Oceanographic Institution had been catching larvae and settlers there for years, and was back within months.",
        "They set out sandwiches of plastic plates for animals to settle on. By nine months after the eruption, six of these stacks held more than 6,700 snails and limpets. Nearly all were limpets of one genus, many named no further. But the two vents differed. At the one the team went on following, a limpet new to these vents made up 75 of 106. At the other, which soon cooled and was dropped from their analysis, it was 1 of 6,656, and the named limpets were mostly a species rare before. {ev:plates}",
        "So life came back fast, but it was not the same life. The limpet new to these vents was gone from the plates by 33 months. The other, Lepetodrilus tevnianus, rare before, held on longer: the authors date its decline to after 33 months. The mix of species was still changing when the record ended, 11 years on. {ev:slow} How often a vent must start again depends on the ridge. This one spreads fast and erupts every decade or two. On the slower Mid-Atlantic Ridge, where the [Lucky Strike](place.html) field lies, an eruption might not come for 10,000 years. {ev:rare}"
      ],
      exhibit: { type: "table", title: "Snails and limpets on the plates", head: ["Months", "All", "Ctenopelta", "L. tevnianus", "Lepetodrilus, not named to species"],
        rows: [["Before", "360", "0", "0", "0"], ["9 months", "6,762", "76", "3,225", "3,428"], ["11 months", "5,232", "46", "2,864", "2,261"], ["22 months", "30,458", "16", "1,181", "26,798"], ["33 months", "5,022", "0", "152", "3,446"], ["96 months", "425", "0", "1", "22"], ["106 months", "315", "0", "0", "111"], ["135 months", "45", "0", "0", "4"]],
        caption: "Our arithmetic on the public counts. Many limpets could be named only to genus; the authors think they were mostly L. tevnianus. At 9 months the stacks come from two vents. Counts, not rates: 3 to 9 samplers to a row, down for different lengths of time. A fall in the named column is partly a fall in how many could be named. Mullineaux et al., BCO-DMO dataset 733173 (CC BY 4.0)." } },
    { id: "neighbours", h: "First idea: from next door",
      ps: [
        "The simplest answer is that survivors nearby restock the cleared ground. It was a good bet. Earlier sampling on this ridge had found that larvae reaching a living vent came mostly from close by. {ev:local} The team saw a test: if these vents had mostly fed themselves, wiping them out should change what arrives, because survivors farther off had not been filling them.",
        "Mullineaux's team could test this because they had sampled before the lava came. What they found was a striking change in which species arrived, as larvae and as settlers. Several that had been prominent disappeared, and others took their place. {ev:switched} A nearby vent that lava never covered was invaded too. The team suspect the pioneers reached it after taking hold on the cleared ground. {ev:margin}",
        "What could bias this? It is one eruption, compared mostly with what came before; the one uncovered vent run alongside was itself invaded. The eruption also changed the water, with unusually vigorous, hot venting for a time, so a new set of settlers could partly reflect new conditions and not only new supply. Nor were the surfaces alike: basalt blocks before, plastic plates after.",
        "What does not fit a clean rejection: not everything was new. Familiar tubeworms and snails were among the arrivals, and no one could tell from a larva which vent had sent it. Survivors to the south may well have supplied some of them."
      ],
      verdict: ["Weakened", "Measured, this eruption. The survivors did not simply refill the cleared ground: settlers changed, and so did larvae, as the 2010 abstract reports. That neighbours sent some of the animals is not excluded."] },
    { id: "far", h: "Second idea: from far away",
      ps: [
        "If the neighbours do not explain the change, something came from further off. The clearest case is a limpet called Ctenopelta porifera. No adult had been reported within 350 kilometres of the site. {ev:newcomer} After the eruption it was in the water and on the plates, mostly on the hottest ones. It was last seen on plates at 22 months, perhaps, the team suspect, because the very hot habitat it used had cooled. Mullineaux said at the time that its arrival changed the community; in the plates, the lasting effect is clearest for the other pioneer, L. tevnianus.",
        "Mullineaux's team argue that the eruption opened a window. With local adults gone, a stranger's larvae met less competition and fewer mouths.",
        "A public record of plankton pump catches, released by the same laboratory, lets anyone look. It also complicates the picture. It lists one Ctenopelta in about 200 cubic metres of water in November 2004, against 16 in about 540 late in 2006 and early 2007. {ev:pumps} Yet Woods Hole said in 2010 that it had never before been observed there. The 2010 paper was not read in full: it may report or explain the specimen. A single animal proves little, and it may mean only that a few had been arriving all along and found no room.",
        "What could bias the distance? It is the gap to the nearest adults anyone knew of. The ridge has not all been searched, and a closer population could be hiding. No study we read used genes or chemistry to trace where one of these larvae was born."
      ],
      verdict: ["Holds", "Measured, this eruption. A limpet not found in earlier colonisation studies here settled on the cleared vents. Open. Inferred, this eruption. That it came from more than 300 km away rests on where its adults were known to live."],
      exhibit: { type: "table", title: "What the pumps caught", head: ["When", "Pumps · cubic metres", "Ctenopelta caught", "Cyathermia, a local snail, per 1,000 m³"],
        rows: [["1998–2000", "27 · 1,027", "0", "491"], ["Nov 2004", "5 · 196", "1", "720"], ["Nov 2006 – Jan 2007", "13 · 539", "16", "56"], ["Nov 2007", "8 · 332", "2", "39"], ["2019–2024", "25 · 652", "0", "158"], ["Jan–Feb 2025", "3 · 84", "1", "487"]],
        caption: "Our arithmetic on the public counts (BCO-DMO dataset 986309, CC BY 4.0), not the analysis in the 2010 paper. Pumps hung at different heights and vents, some away from any vent, in different seasons. The eruption was in January 2006. Cyathermia, a snail that lived here before the eruption, is shown for comparison: late in 2006 its catch was about a ninth of the 1998 to 2000 figure, and three samples in 2025 came close to that figure again." } },
    { id: "eddies", h: "Third idea: riding eddies",
      ps: [
        "Three hundred kilometres is a long way for a larva that barely swims. For the giant tubeworm, reserves last about 38 days, and in the currents measured here its larvae would rarely get beyond 100 kilometres along the ridge. {ev:days} A later model found jets along the ridge's flanks could nearly double that reach, to about 200 kilometres. Even with them, Mullineaux said in 2010, the limpet's larvae might not cover 350 kilometres in a 30-day life. A faster ride would help, or a longer life.",
        "One candidate starts at the surface. Winds off Central America spin up great eddies that drift west. Diane Adams and colleagues had traps on the sea floor at 9°50′ north, catching larvae week by week, when one passed over in early 2005. Deep currents turned strange and fast, and the catch of snail larvae fell sharply. {ev:eddy} The likeliest reading, they write, is that the larvae were swept off the ridge. A model of the same winter gave a deep current running far north, past other vent fields. {ev:model}",
        "What could bias this? It was one eddy and one winter of larval catches, a year before the eruption. The catch had begun to drop before the strongest currents arrived, and the authors cannot say whether chance or another current caused that first fall.",
        "What does not fit: the observation shows larvae leaving, not arriving. Most that are carried off must end up over mud and rock where they cannot live. How many reach another vent, if any, is not known."
      ],
      verdict: ["Open", "Measured, that larval catches fell as an eddy passed, on this ridge; modelled, that such currents could carry larvae far. None was followed to a new vent."] },
    { id: "below", h: "Fourth idea: under the floor",
      ps: [
        "Open water may not be the only road. The vent tubeworms settle quickly on new ground, yet their larvae have never been caught in the water above it. {ev:unseen} Monika Bright of the University of Vienna, Sabine Gollner of the Netherlands Institute for Sea Research and colleagues proposed that larvae are drawn down with cold seawater into the porous crust, travel through it, and come up with the warm water.",
        "In July 2023, on the same ridge, their remotely operated vehicle prised up six slabs of lava. Under five of them were cavities about ten centimetres high, with tubeworms or their tubes hanging from the roof. Some were adults carrying sperm or eggs, along with worms and limpets. {ev:cavities}",
        "What could bias this? All six slabs came from one small patch, picked where animals grew over cracks. Some of the mobile animals can simply crawl in and out. And finding adults underground shows that they live there, not how they got there.",
        "What does not fit: the dives were made 17 years after the 2006 eruption, not on freshly cleared ground. No larva was caught in the crust."
      ],
      verdict: ["Open", "Measured, this ridge, 2023: vent animals live in cavities under the floor. Proposed, that their larvae travel through the crust; none was caught on the way."],
      exhibit: { type: "table", title: "Under six slabs of lava", head: ["Slab", "Warmest water below, °C", "Live Oasisia per 0.16 m²", "Live giant tubeworms per 0.16 m²", "Other kinds of animal"],
        rows: [["Slab 1", "24.9", "0", "0", "1"], ["Slab 2", "24.0", "0.8", "0", "4"], ["Slab 3", "24.9", "0.7", "3.3", "4"], ["Slab 4", "11.6", "2", "2", "0"], ["Slab 5 (a 5 cm gap)", "7.0", "0", "0", "0"], ["Slab 6", "10.0", "5.3", "0", "5"]],
        caption: "July 2023, 9°50′N. Tubeworm figures are the paper's counts scaled to 0.16 square metres. Six slabs at one site, not a survey of the ridge. Bright et al. 2024, Table 1 (CC BY 4.0); the last column is our count of kinds. Oasisia is a smaller tubeworm." } },
    { id: "settle", h: "What would settle it",
      ps: [
        "The missing observation is one animal traced from the vent where it was born to the bare rock where it settled, with its route. We found no study that has done it. Currents, larvae and settlers have each been measured, but the line joining them is drawn by inference. Adams, writing with Shawn Arellano and Breea Govenar in 2012, put it simply: \"How vent larvae ultimately find their way back to suitable habitat remains an open question.\"",
        "What is known is that a cleared vent is settled again within months, that the first settlers can differ from the ones that were lost, and that at least one species turned up far from any known home. What is not known is the road: through open water, along jets on the ridge's flanks, on eddies, through the rock, or all of these. Repeating the measurements after the 2025 eruption would show how typical 2006 was; its recovery already differed from the one after an eruption in 1991. The pumps had sampled vents here less than three months before that lava, so this time there is a fresh 'before'. {ev:before2025}"
      ],
      exhibit: { type: "table", title: "The ideas, one by one", head: ["Idea", "Verdict", "Scope and evidence"],
        rows: [
          ["Survivors next door refill it", "Weakened", "Measured, this eruption. The survivors did not simply refill the cleared ground: settlers changed, and so did larvae, as the 2010 abstract reports. That neighbours sent some of the animals is not excluded."],
          ["A newcomer arrives", "Holds", "Measured, this eruption. A limpet not found in earlier colonisation studies here settled on the cleared vents."],
          ["It came from far away", "Open", "Inferred, this eruption. That it came from more than 300 km away rests on where its adults were known to live."],
          ["Eddies carry larvae between vents", "Open", "Measured, that larval catches fell as an eddy passed, on this ridge; modelled, that such currents could carry larvae far. None was followed to a new vent."],
          ["Larvae travel under the floor", "Open", "Measured, this ridge, 2023: vent animals live in cavities under the floor. Proposed, that their larvae travel through the crust; none was caught on the way."]
        ],
        caption: "Our summary of the studies cited below, not a table from any one of them." } }
  ],
  follow: {
    atlas: [["vessels.html?id=alvin", "Alvin, the submersible"], ["place.html", "Lucky Strike, a vent field on a slower ridge"]],
    science: [["science.html#vents", "Ridges and hydrothermal vents"]],
    data: [["https://www.bco-dmo.org/dataset/986309", "Larvae caught at 9°50′N, 1998 to 2025 (BCO-DMO)"]]
  },
  sources: [
    ["University of Delaware, May 2025: the eruption at Tica", "https://www.udel.edu/udaily/2025/may/rare-tica-deep-ocean-volcanic-eruption/"],
    ["Mullineaux et al. 2010, PNAS: larvae from afar (abstract)", "https://doi.org/10.1073/pnas.0913187107"],
    ["Woods Hole Oceanographic Institution, April 2010: the same study", "https://www.whoi.edu/press-room/news-release/long-distance-larvae-speed-to-new-undersea-vent-homes/"],
    ["Mullineaux et al. 2012, PLOS ONE: the first two years of settlers", "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0050015"],
    ["Mullineaux et al. 2020, Proceedings of the Royal Society B: eleven years of recovery", "https://europepmc.org/articles/PMC7779506"],
    ["BCO-DMO dataset 733173: counts of settlers, 1998 to 2017", "https://www.bco-dmo.org/dataset/733173"],
    ["BCO-DMO dataset 986309: plankton pump catches, 1998 to 2025", "https://www.bco-dmo.org/dataset/986309"],
    ["Adams et al. 2011, Science: eddies (authors' copy)", "https://insu.hal.science/insu-00609685/file/science-adams.pdf"],
    ["Marsh et al. 2001, Nature: how far tubeworm larvae can go (abstract)", "https://doi.org/10.1038/35075063"],
    ["Bright et al. 2024, Nature Communications: animals under the floor", "https://europepmc.org/articles/PMC11480316"],
    ["Adams, Arellano and Govenar 2012, Oceanography: larval dispersal", "https://tos.org/oceanography/article/larval-dispersal-vent-life-in-the-water-column"]
  ]
};
