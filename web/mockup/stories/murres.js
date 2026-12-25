// The story "The winter the murres starved". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {}).murres = {
  id: "murres",
  title: "The winter the murres starved",
  question: "Why did the common murres of the north-east Pacific die in such numbers in the winter of 2015 to 2016?",
  dek: "In one winter, starved seabirds washed up from California to Alaska in numbers nobody had recorded before. The sea had been warm for two years. What joins the warm water to the dead birds is a chain of four links, and only some of them have been tested.",
  collection: "Data stories",
  published: "25 December 2026",
  reviewed: false,
  hero: ["img/stories/murres-open.jpg", "Common murres standing crowded on a cliff ledge above a grey sea", "Common murres at a colony. Bathys illustration"],
  evidence: {
    whittier: ["About 8,000 dead murres lay along roughly a mile of beach at Whittier.", "Counted by a seabird biologist in the first days of January 2016; two newspapers give 7,800 and 8,000", "Anchorage Daily News and Peninsula Clarion, January 2016"],
    reported: ["About 62,000 dead or dying murres were reported from California to Alaska.", "Beach surveys, public reports and rescue centres, May 2015 to April 2016; 5,798 surveys covering 8,253 km of beach", "Piatt et al. 2020, PLOS ONE"],
    rate: ["In the Gulf of Alaska, beaches held 10 to 1,000 times the usual number of carcasses for nine months.", "Monthly volunteer surveys of the same stretches of beach, compared with the same months in earlier years", "Piatt et al. 2020, PLOS ONE"],
    total: ["The 2020 estimate of the dead is 0.53 to 1.2 million birds.", "The count multiplied by factors measured after the 1989 Exxon Valdez oil spill, because the factors for this event were not measured", "Piatt et al. 2020, PLOS ONE"],
    thin: ["Every adult examined was emaciated, with wasted breast muscle and no fat.", "Examination of up to 103 birds from the Gulf of Alaska and Bering Sea by federal wildlife pathologists", "Piatt et al. 2020, PLOS ONE"],
    toxin: ["Saxitoxin was found in 36 percent of die-off murres and in 42 percent of healthy ones.", "Tissue tests on birds from the die-off and on healthy birds caught before and after; the abstract was read, not the full paper", "Van Hemert et al. 2020, Harmful Algae"],
    capelin: ["Capelin in the northern Gulf of Alaska fell by at least 98 percent from 2013 to 2015.", "Three federal trawl and acoustic surveys, 2000 to 2019, which were not designed to count capelin", "Arimitsu et al. 2021, Global Change Biology"],
    lance: ["One-year-old sand lance held 44 percent less energy in 2015 and 89 percent less in 2016.", "Whole fish caught in Prince William Sound each July, 2012 to 2016", "von Biela et al. 2019; Arimitsu et al. 2021"],
    ration: ["Water 2 °C warmer would raise the daily food of pollock by 70 percent, cod by 34 percent and arrowtooth flounder by 65 percent.", "A projection from the stomachs and temperatures of more than 120,000 fish sampled from 1981 to 2011, not a measurement made during the heatwave", "Holsman and Aydin 2015"],
    cod: ["Gulf of Alaska cod needed 6 to 12 percent more food a day in 2015, their stomachs were the emptiest on record, and their numbers fell 71 percent by 2017.", "An energy model, stomach samples and the two-yearly trawl survey; passages of the paper were read", "Barbeaux, Holsman and Zador 2020"],
    failures: ["From 1995 to 2014 there was one complete breeding failure in 138 colony-years; in 2015 to 2017, 19 of 31 colony-years in Alaska produced no chick.", "Yearly monitoring of murre colonies in the Gulf of Alaska and the Bering Sea", "Piatt et al. 2020, PLOS ONE"],
    inshore: ["In 2015 murres were far more numerous than usual close to shore in the northern Gulf.", "Counts from boats along fixed lines, 2006 to 2019: more than two standard deviations above normal in Prince William Sound in late autumn", "Arimitsu et al. 2021; Suryan et al. 2021"],
    colonies: ["A 2024 study calculated that Alaska lost four million murres, about half, and saw no recovery by 2022.", "Counts at 13 colonies in 2008 to 2014 compared with 2016 to 2022; only the abstract and the university's release were read", "Renner et al. 2024, Science"]
  },
  chapters: [
    { id: "beach", h: "A mile of beach",
      ps: [
        "In the first days of January 2016, a seabird biologist named David Irons walked a beach at Whittier, on Prince William Sound in Alaska, and counted the dead. There were about 8,000 common murres on a little over a mile of shore, left in a line where the tide had dropped them. {ev:whittier}",
        "A murre is a black and white seabird the size of a small duck, which flies underwater after fish. Irons had surveyed beaches for years. \"We have never found close to 8,000 birds on a 1-mile long beach before,\" he said. \"It is an order of magnitude larger than any records that I am aware of.\"",
        "The birds had not been shot, oiled or caught in a storm. They were thin. And the same thing was happening on beaches two thousand kilometres to the south."
      ],
      note: "A colleague who handled them, John Piatt, put it bluntly that month: \"These birds are wicked skinny -- no fat reserves.\"" },
    { id: "count", h: "What was counted",
      ps: [
        "From May 2015 to April 2016, about 62,000 dead or dying murres were reported between California and Alaska, three quarters of them in the Gulf of Alaska. {ev:reported} Most were found by volunteers who walk the same stretch of beach every month and mark each body so that it is not counted twice.",
        "Because they had walked those beaches for years, they knew what was normal. In the Gulf of Alaska the beaches held between 10 and 1,000 times the usual number for nine months, with the peak in December and January. {ev:rate}",
        "A count on a beach is a floor. Most birds that die at sea sink, are eaten, or come ashore where nobody walks. To get from the count to a total, the scientists had to borrow multipliers measured after an oil spill in 1989, and arrived at somewhere between half a million and 1.2 million birds. {ev:total} It is the largest seabird die-off on record, and its true size is an estimate with a wide margin.",
        "The colonies told the same story from the other side. In twenty years of watching large Alaskan colonies, a season in which no chick at all was raised had been recorded once. {ev:failures} In 2015 three colonies in the Gulf failed completely. In 2016 seven of the eight watched every year did."
      ],
      exhibit: { type: "bars", title: "One winter on Alaska's beaches", unit: "murres found dead per km of surveyed beach, Gulf of Alaska · usual for the month in brackets", max: 53.13,
        rows: [["May 2015", 1.42, "0.06"], ["June", 0.31, "0.26"], ["July", 0.34, "0.03"], ["August", 1.28, "0.10"], ["September", 5.17, "0.03"], ["October", 3.19, "0.04"], ["November", 3.71, "0.02"], ["December", 50.22, "0.02"], ["January 2016", 53.13, "0.02"], ["February", 4.47, "0.24"], ["March", 5.65, "0.20"], ["April", 0.71, "0.10"]],
        caption: "Averages over the beaches surveyed, and uncertain: December's could be anywhere from 8 to 116. Not a count of deaths, and not all of Alaska. The usual figure is our plain average of the same month in 2006 to 2014, from the paper's published data.", source: "Piatt et al. 2020, PLOS ONE, data set S2" } },
    { id: "hunger", h: "First link: they starved",
      ps: [
        "The first thing to settle was what killed them. Other things kill murres in thousands: oil, storms, disease, and the poisons made by blooms of algae. In 2015 the largest toxic bloom then on record stretched from California to Alaska.",
        "Federal pathologists opened about a hundred birds. Every adult was emaciated. {ev:thin} They weighed about 711 grams, where a healthy murre weighs about 1,054: a third of the body gone. Four birds had parasites and one an infection. Nothing else was found.",
        "The toxins were harder to dismiss, because they were there. But healthy murres carried one of them just as often as the dead. {ev:toxin} The team that tested for them concluded that poisoning was not a primary cause, and added that it could not yet be discounted as a contributor, because nobody knows what dose harms a murre."
      ],
      verdict: ["Holds", "The birds starved. Disease is ruled out for the birds examined; toxins are weakened as the main cause, not ruled out as a help."],
      exhibit: { type: "bars", title: "What a starved murre weighs", unit: "grams, average adult", max: 1054,
        rows: [["Healthy, at Gulf colonies, 1988 to 1999", 1054], ["Dead, Alaska, 2015 to 2016", 711], ["Dying, California rescue centres", 683], ["In immediate danger below about", 650]],
        caption: "The healthy birds were weighed in summer, in earlier years; the comparison is with what a murre should weigh, not with the same birds.", source: "Piatt et al. 2020, PLOS ONE" } },
    { id: "food", h: "Second link: the food failed",
      ps: [
        "A murre must eat about half its own weight in fish every day. It has almost no reserve: a few days without food and it is in danger. So the next question is what happened to the small, oily fish it lives on.",
        "In the northern Gulf of Alaska there were three that mattered, and all three failed at once. Capelin all but vanished from the surveys. {ev:capelin} The herring that spawn in Prince William Sound fell by 73 percent in a year. Sand lance were still there, but they were smaller and far leaner: a murre that caught one got a fraction of the meal. {ev:lance}",
        "This link is not complete. Nobody surveys sand lance numbers. The surveys that lost the capelin were built to count other fish. Herring had been low since 1993, and young herring were in good condition at the end of the worst winter. Off California, where birds also died, the picture is different again."
      ],
      verdict: ["Holds", "In the Gulf of Alaska the murres' fish were scarcer and poorer. Why the fish failed is the next link."],
      exhibit: { type: "table", title: "Three fish, measured", head: ["Fish", "What was measured", "What it showed", "What does not fit"],
        rows: [
          ["Capelin", "Three federal surveys, 2000 to 2019", "Down at least 98% from 2013 to 2015", "The surveys were not built to count capelin"],
          ["Herring", "Spawn seen from the air, Prince William Sound", "Down 73% from 2014 to 2015", "Already low since 1993; young fish fat in March 2016"],
          ["Sand lance", "Energy in whole fish, each July", "One-year-olds 44% poorer in 2015, 89% in 2016", "No survey of their numbers; the youngest about unchanged"]
        ],
        caption: "Northern Gulf of Alaska. Arimitsu et al. 2021; von Biela et al. 2019." } },
    { id: "vise", h: "Third and fourth links: the warm water",
      ps: [
        "Here the evidence thins. The sea had been unusually warm since 2014, the marine heatwave known as [the Blob](science-article.html?id=heatwaves). Two ways are proposed for warm water to empty the sea of small fish.",
        "From below: warm water favours smaller, leaner plankton, so the small fish eat worse. Some cold-water krill did fall sharply. But the tiny crustaceans the fish eat were mostly as numerous as ever.",
        "From above: a fish is cold-blooded, and warm water speeds its body up, so it must eat more. The big fish of the Gulf, cod, pollock and flounder, eat the same small fish as murres, and there are millions of tonnes of them. The scientists who studied the die-off named the squeeze from both sides the \"ectothermic vise\", and they wrote \"we hypothesize\". {ev:ration}",
        "The cod fit the idea: they needed more food, found less, and crashed. {ev:cod} But nobody measured how many more small fish the big fish ate in those years. And pollock had nearly doubled before the heat peaked, which would mean more mouths at any temperature.",
        "One more idea concerns the last push. Before they died, the murres crowded inshore, and some turned up on rivers and in towns, far from the sea. {ev:inshore} Winter storms may have finished birds already too weak to dive. That is what happened to a smaller seabird, the Cassin's auklet, the winter before. For the murres nobody has tested it, and the dying began months before the storms."
      ],
      verdict: ["Open", "Plausible, and measured in the cod's own hunger. Its effect on the small fish has not been tested."],
      exhibit: { type: "sample-line", alt: "Sample line: sea surface temperature anomaly in the Gulf of Alaska from 2013 to 2017, rising through 2014 and staying high until mid 2016", axis: ["2013", "2014", "2015", "2016", "2017"], points: 60, seed: 5,
        caption: "Sea surface temperature against usual, Gulf of Alaska (50°N to 61°N, 160°W to 126°W), by month. To be drawn from Bathys's own record, against 1982–2011." } },
    { id: "settle", h: "What would settle it",
      ps: [
        "The missing observation is simple to state and was never made: what the big fish, the small fish and the small fish's food were doing in the same water at the same time, with the small fish counted by a survey built to count them. Without it, the last two links rest on a calculation.",
        "The scientists were candid about this from the start. \"What the exact mechanism is, we'll probably never know,\" said Heather Renner of the Alaska Maritime National Wildlife Refuge in January 2016, while the birds were still coming ashore.",
        "What is known is that they starved, and that the fish they needed were missing. What is not known is why the fish were missing, and until that is known nobody can say whether the next warm spell will do the same. The colonies answer one more question. Eight years later, Renner's team counted the ledges again. {ev:colonies} The estimate from the beaches was up to 1.2 million dead; the count from the ledges is a different measure, and a larger one. Either way the birds have not come back. After a crash in the Barents Sea in 1986, murre colonies took two decades to recover."
      ],
      exhibit: { type: "table", title: "The chain, link by link", head: ["Link", "Verdict", "Evidence from"],
        rows: [
          ["The birds starved", "Holds", "This event: about a hundred birds examined"],
          ["Disease killed them", "Ruled out", "This event, for the birds examined"],
          ["Algal toxins killed them", "Weakened", "This event; a safe dose is unknown"],
          ["Their fish were scarce and lean", "Holds", "This event, northern Gulf of Alaska"],
          ["Warm water made plankton poorer", "Open", "This event; the measures disagree"],
          ["Warm water made big fish eat more of the small", "Open", "A projection from earlier years; cod in this event"],
          ["Storms finished weak birds", "Open", "Another bird, the winter before"]
        ],
        caption: "Our summary of the studies cited below, not a table from any one of them." } }
  ],
  follow: {
    atlas: [],
    science: [["science-article.html?id=heatwaves", "Marine heatwaves"], ["science-article.html?id=sst", "Sea surface temperature and the anomaly"]],
    data: [["pulse.html", "The sea's temperature today, on Pulse"], ["explore.html", "Marine heatwaves on the Globe"]]
  },
  sources: [
    ["Piatt et al. 2020, PLOS ONE: the die-off, the bodies and the hypothesis", "https://europepmc.org/articles/PMC6961838"],
    ["Renner et al. 2024, Science: the colonies before and after (abstract)", "https://doi.org/10.1126/science.adq4330"],
    ["University of Washington, December 2024: the colony study", "https://www.washington.edu/news/2024/12/12/surveys-show-full-scale-of-massive-die-off-of-common-murres-following-the-warm-blob-in-the-pacific-ocean"],
    ["Arimitsu et al. 2021, Global Change Biology: forage fish and plankton", "https://europepmc.org/articles/PMC8048560"],
    ["von Biela et al. 2019, Marine Ecology Progress Series: sand lance (abstract)", "https://pubs.usgs.gov/publication/70203367"],
    ["Van Hemert et al. 2020, Harmful Algae: the toxins (abstract)", "https://doi.org/10.1016/j.hal.2019.101730"],
    ["Holsman and Aydin 2015, Marine Ecology Progress Series: how much fish eat as water warms (abstract)", "https://int-res.com/abstracts/meps/v521/p217-235"],
    ["Barbeaux, Holsman and Zador 2020, Frontiers in Marine Science: the cod", "https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00703/pdf"],
    ["Jones et al. 2018, Geophysical Research Letters: the auklets, the winter before", "https://www.sfu.ca/biology/wildberg/NewCWEPage/papers/JonesetalGeophysResLet2018.pdf"],
    ["Anchorage Daily News, 6 January 2016: the Whittier beach", "https://www.adn.com/wildlife/article/massive-murre-die-leaves-prince-william-sound-beaches-lined-seabird-bodies/2016/01/06/"],
    ["Peninsula Clarion, 8 January 2016: Cook Inlet beaches", "https://www.peninsulaclarion.com/2016/01/08/huge-seabird-die-off-seen-on-cook-inlet-beaches/"],
    ["CNN, 21 January 2016: David Irons on the count", "https://www.cnn.com/2016/01/21/us/alaska-bird-die-off/index.html"]
  ]
};
