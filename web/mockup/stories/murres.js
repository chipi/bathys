// The story "The winter the murres starved". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {}).murres = {
  id: "murres",
  title: "The winter the murres starved",
  question: "Why did the common murres of the north-east Pacific die in such numbers in the winter of 2015 to 2016?",
  dek: "Within one year, starved seabirds washed up from California to Alaska in numbers nobody had recorded before. The sea had been warm for two years. What joins the warm water to the dead birds is a chain of four links, and only some of them have been tested.",
  collection: "Data stories",
  published: "25 December 2026",
  reviewed: true,
  hero: ["img/stories/murres-open.jpg", "Common murres standing crowded on a cliff ledge above a grey sea", "Common murres at a summer colony, in breeding plumage; in winter their faces are white. Bathys illustration"],
  evidence: {
    whittier: ["David Irons counted thousands of dead common murres at Whittier: 6,540 by one account, about 8,000 for every mile of shore.", "Counted in the first days of January 2016; the University of Washington gives 6,540 carcasses, about 8,000 per mile of shoreline, and one newspaper estimates more than 7,800 and another reports 8,000 counted", "University of Washington News, January 2020; Anchorage Daily News and Peninsula Clarion, January 2016"],
    reported: ["About 62,000 dead or dying murres were reported from California to Alaska.", "Beach surveys, public reports and rescue centres, May 2015 to April 2016; 5,798 surveys covering 8,253 km of beach", "Piatt et al. 2020, PLOS ONE"],
    rate: ["In the Gulf of Alaska, beaches held 10 to 1,000 times the usual number of carcasses for nine months.", "Monthly volunteer surveys of the same stretches of beach, compared with the same months in earlier years", "Piatt et al. 2020, PLOS ONE"],
    total: ["The 2020 estimate of the dead is 0.53 to 1.2 million birds.", "The count multiplied by factors from earlier studies (in the Gulf, the 1989 spill), because the factors for this event were not measured", "Piatt et al. 2020, PLOS ONE"],
    thin: ["Every adult examined was emaciated, with wasted breast muscle and no fat.", "Examination of up to 103 birds from the Gulf of Alaska and Bering Sea by federal wildlife pathologists", "Piatt et al. 2020, PLOS ONE"],
    toxin: ["Saxitoxin was found in 36 percent of die-off murres and in 42 percent of healthy ones.", "Tissue tests on birds from the die-off and on healthy birds caught before and after: 16 of 44 and 5 of 12; the full paper was read", "Van Hemert et al. 2020, Harmful Algae"],
    capelin: ["Capelin in the northern Gulf of Alaska fell by at least 98 percent from 2013 to 2015.", "Three federal trawl and acoustic surveys, 2000 to 2019, which were not designed to count capelin", "Arimitsu et al. 2021, Global Change Biology"],
    lance: ["One-year-old sand lance held 44 percent less energy in 2015 and 89 percent less in 2016 than in 2012 to 2014.", "Whole fish caught in Prince William Sound each July, 2012 to 2016", "von Biela et al. 2019; Arimitsu et al. 2021"],
    ration: ["In the Gulf of Alaska, water 2 °C warmer would raise the daily food of pollock by 70 percent, cod by 34 percent and arrowtooth flounder by 65 percent.", "A projection from the stomachs and temperatures of more than 120,000 fish from three Alaskan regions sampled from 1981 to 2011, not a measurement made during the heatwave", "Holsman and Aydin 2015"],
    cod: ["A model says Gulf of Alaska cod needed 6 to 12 percent more food a day in 2015; mid-sized cod had the emptiest stomachs on record; and cod numbers fell 71 percent by 2017.", "An energy model, stomach samples and the two-yearly trawl survey; passages of the paper were read", "Barbeaux, Holsman and Zador 2020"],
    failures: ["From 1995 to 2014 there was one complete breeding failure in 138 colony-years; in 2015 to 2017, 19 of 31 colony-years in Alaska produced no chick.", "Yearly monitoring of murre colonies in the Gulf of Alaska and the Bering Sea", "Piatt et al. 2020, PLOS ONE"],
    inshore: ["In 2015 murres were far more numerous than usual close to shore in the northern Gulf.", "Counts from boats along fixed lines, 2006 to 2019: more than two standard deviations above normal in Prince William Sound in late autumn", "Arimitsu et al. 2021; Suryan et al. 2021"],
    colonies: ["A 2024 study calculated that Alaska lost four million murres, about half, and saw no recovery by 2022.", "Counts at 13 colonies in 2008 to 2014 compared with 2016 to 2022; only the abstract and the university's release were read", "Renner et al. 2024, Science"]
  },
  chapters: [
    { id: "beach", h: "A mile of beach",
      ps: [
        "In the first days of January 2016, a seabird biologist named David Irons walked a beach at Whittier, on Prince William Sound in Alaska, and counted the dead. He counted thousands of dead common murres there: 6,540 by one account, about 8,000 for every mile of shore. They lay in a line where the tide had dropped them. {ev:whittier}",
        "A murre is a black and white seabird the size of a small duck, which flies underwater after fish. Irons was a seabird biologist, newly retired. \"We have never found close to 8,000 birds on a 1-mile long beach before,\" he said. \"It is an order of magnitude larger than any records that I am aware of.\"",
        "No oil spill or gun explained it, and no single storm. The birds were thin. Starved murres had been washing up for months on beaches as far south as California."
      ],
      note: "John Piatt, a federal seabird biologist, put it bluntly that month: \"These birds are wicked skinny -- no fat reserves.\"" },
    { id: "count", h: "What was counted",
      ps: [
        "From May 2015 to April 2016, about 62,000 dead or dying murres were reported between California and Alaska, three quarters of them in the Gulf of Alaska. {ev:reported} About a quarter were counted by volunteers who walk the same beach every month and mark each body; most of the rest were reported by federal biologists and the public.",
        "Because the volunteers had walked those beaches for years, they knew what was normal. In the Gulf of Alaska the beaches held between 10 and 1,000 times the usual number for nine months, with the peak in December and January. {ev:rate}",
        "A count on a beach is a floor. Most birds that die at sea sink, are eaten, or come ashore where nobody walks. To get from the count to a total, the scientists had to borrow multipliers from earlier studies, chiefly of a 1989 oil spill, and arrived at somewhere between half a million and 1.2 million birds. {ev:total} It is the largest seabird die-off on record, and its true size is an estimate with a wide margin.",
        "The colonies told the same story from the other side. In twenty years of watching large Alaskan colonies, only once had a colony raised no chick at all. {ev:failures} In 2015 three colonies in the Gulf failed completely. In 2016 seven of the eight watched yearly in the Gulf and Bering Sea did."
      ],
      exhibit: { type: "bars", title: "One winter on Alaska's beaches", unit: "murres per km on volunteers' monthly survey beaches, Gulf of Alaska · the thin lines are 95% ranges", max: 115.52,
        rows: [["May 2015 · usual 0.06", 1.42, [0.02, 4.63]], ["June · usual 0.26", 0.31, [0, 0.95]], ["July · usual 0.03", 0.34, [0.09, 0.67]], ["August · usual 0.10", 1.28, [0.52, 2.13]], ["September · usual 0.03", 5.17, [2.13, 9.30]], ["October · usual 0.04", 3.19, [0.32, 7.34]], ["November · usual 0.02", 3.71, [0.96, 9.14]], ["December · usual 0.02", 50.22, [7.86, 115.52]], ["January 2016 · usual 0.02", 53.13, [10.78, 106.10]], ["February · usual 0.24", 4.47, [2.32, 7.26]], ["March · usual 0.20", 5.65, [1.59, 10.46]], ["April · usual 0.10", 0.71, [0.09, 1.76]]],
        caption: "4,289 murres on 423 surveys. Uncertain: the 95% range is 8 to 116 for December and 11 to 106 for January. Not a count of deaths, and not all of Alaska. The usual figure is our plain average of the same month in the years 2006 or 2007 to 2014, from the paper's published data; most of those months have a median of zero, so single years carry the average.", source: "Piatt et al. 2020, PLOS ONE, data set S2" } },
    { id: "hunger", h: "First link: they starved",
      ps: [
        "The first thing to settle was what killed them. Oil and storms have killed murres in thousands, and disease and algal poisons had to be checked. In 2015 the largest toxic bloom then on record stretched from California to Alaska.",
        "Federal pathologists opened about a hundred birds from the Gulf of Alaska and the Bering Sea. Every adult was emaciated. {ev:thin} They weighed about 711 grams, where a healthy murre weighs about 1,054: a third of the body gone. Four had gut worms and one a salmonella infection; there was no other sign of disease.",
        "The toxins were harder to dismiss, because they were there. One of them, saxitoxin, turned up in the dead. But healthy murres carried it about as often, though only 12 were tested and the highest doses were in dead birds. {ev:toxin} The team that tested for them concluded that a sudden poisoning was probably not the main cause, and added that it could not yet be discounted as a contributor, because nobody knows what dose of saxitoxin harms a murre.",
        "California is less clear. The toxin team reports that there the other poison, domoic acid, was in more than 80 percent of the birds tested, in a study whose authors allow that it may have played a secondary part."
      ],
      verdict: ["Holds", "Measured, this event. The birds starved. Not found. No disease was found that explains it. Weakened. In Alaska poison was probably not the main cause; a part for it, there or in California, is not excluded."],
      exhibit: { type: "bars", title: "What a starved murre weighs", unit: "grams, average adult", max: 1054, mark: [650, "the danger weight, in grams"],
        rows: [["Healthy, at Gulf colonies, 1988 to 1999", 1054], ["Dead, Alaska, 2015 to 2016", 711], ["Rescue birds, southern half of California", 683]],
        caption: "Near or below about 650 g, death is close. Many died near this line. The comparison is with breeding birds in earlier summers, not the same birds. 219 healthy and 402 California birds weighed, and 90 Alaskan birds of all ages. One standard deviation is 94, 95 and 78 g.", source: "Piatt et al. 2020, PLOS ONE" } },
    { id: "food", h: "Second link: the food failed",
      ps: [
        "A murre must eat about half its own weight in fish every day. It has almost no reserve: a few days without food and it is in danger. So the next question is what happened to the small, oily fish it lives on.",
        "In the northern Gulf of Alaska three mattered most, and within two years all three were in trouble. Capelin all but vanished from the surveys. {ev:capelin} Herring spawning in Prince William Sound, measured from the air, fell 73 percent in a year. Sand lance were still being caught, but year-old fish were much smaller and somewhat leaner: each one held between a little over half and a tenth of the usual energy. {ev:lance}",
        "This link is not complete. No survey counted the sand lance. The surveys that lost the capelin were built to count other fish. Herring had been low since 1993, and young herring were in good condition at the end of the worst winter. Off California, where birds also died, the picture is different again.",
        "The dead birds' gizzards were nearly empty, so they do not show what the murres had been living on. The authors of the fish study call the shortage of fish and krill likely a primary driver of the deaths."
      ],
      verdict: ["Holds", "Measured, northern Gulf of Alaska, this event. The murres' fish were scarcer and poorer. Why the fish failed is the next question."],
      exhibit: { type: "table", title: "Three fish, measured", head: ["Fish", "What was measured", "What it showed", "What does not fit"],
        rows: [
          ["Capelin", "Three federal surveys, 2000 to 2019", "Down at least 98% from 2013 to 2015", "The surveys were not built to count capelin"],
          ["Herring", "Spawn seen from the air, Prince William Sound", "Spawning down 73% from 2014 to 2015", "Already low since 1993; young fish fat in March 2016; surface-feeding seabirds ate more of it"],
          ["Sand lance", "Energy in whole fish, each July", "Year-olds held 44% less energy in 2015, 89% less in 2016, than in 2012–14", "No survey of their numbers; the youngest about unchanged"]
        ],
        caption: "Northern Gulf of Alaska. Arimitsu et al. 2021; von Biela et al. 2019." } },
    { id: "plankton", h: "Third link: poorer plankton",
      ps: [
        "Here the evidence thins. The sea had been unusually warm since 2014, the marine heatwave known as [the Blob](science-article.html?id=heatwaves). Fish may also have moved: one idea at the time was that they had gone deeper, and the fish study's authors think capelin likely shifted to cooler water. This story does not test that. Two other ways are proposed for warm water to make them scarce or poor.",
        "The first works from below. Warm water favours smaller, leaner plankton, so the small fish eat worse, grow less and carry less fat when a murre catches them.",
        "Mayumi Arimitsu's team gathered monitoring samples of krill and copepods, both small crustaceans, from the Gulf of Alaska shelf and Prince William Sound, 2012 to 2017. Two kinds of cold-water krill fell sharply by 2015. Copepods, smaller still, stayed plentiful on the shelf, but the mix shifted to smaller kinds, and in Prince William Sound the big ones slumped in 2015.",
        "So the plankton did change. What is missing is the next step: copepods were plentiful but smaller, and krill fewer, and the authors say only that this may have reached the fish. The samples alone do not show how much worse a small fish ate."
      ],
      verdict: ["Open", "Plankton measured, its effect on the fish proposed, northern Gulf of Alaska, this event. The plankton turned smaller and krill fell; that this thinned the fish is not shown."] },
    { id: "bigfish", h: "Fourth link: hungrier big fish",
      ps: [
        "The second way works from above. A fish is cold-blooded, and warm water speeds its body up, so, up to a point, it must eat more. The big fish of the Gulf, cod, pollock and arrowtooth flounder, eat some of the same small fish as murres, and there are millions of tonnes of them. The scientists who studied the die-off named the squeeze from both sides the \"ectothermic vise\", and they wrote \"we hypothesize\".",
        "The appetite was worked out from more than 120,000 fish sampled in three Alaskan regions between 1981 and 2011. {ev:ration} For the heatwave itself we read one close look, at Gulf cod, by Steven Barbeaux, Kirstin Holsman and Stephani Zador, using a model, stomach samples and a trawl survey. The cod fit part of it: a model says they needed more food, their stomachs were emptier, and they crashed. {ev:cod}",
        "What does not fit: no study we read shows the big fish eating more small fish; capelin in fact vanished from cod stomachs. Pollock also nearly doubled from 2013 to 2015, so more mouths, not only warmer ones, could explain heavier grazing. And the same study projects that eastern Bering Sea arrowtooth would eat 37 percent less in water 2 °C warmer."
      ],
      verdict: ["Open", "Modelled and proposed, Gulf of Alaska. A model and emptier stomachs show hungry cod; we found no test of the effect on the small fish."] },
    { id: "storms", h: "One more suspect: storms",
      ps: [
        "One more idea concerns the last push: that winter gales finished off birds already starving. A storm in April 1970 left 22,800 starved murres on a stretch of the Bering Sea coast, and in January 2016 reporters were told that storms could have played a part.",
        "Murres also crowded inshore, apparently before the worst of the dying, and some turned up on rivers and in towns, far from the sea. Boat counts along fixed lines in the northern Gulf, 2006 to 2019, caught the crowding. {ev:inshore}",
        "Researchers think storms were the final blow for a smaller seabird, the Cassin's auklet, the winter before. From 9,148 carcasses counted from central California to British Columbia, set against plankton and weather, they concluded that poorer food was the underlying cause and storms the immediate one.",
        "What does not fit: we found no test of it for the murres, and the dying began months before the storms. The auklet researchers add a warning about the beaches: where birds were when they died may matter as much as how many died in explaining what washed up. Murres close to shore may likewise have been easier to find."
      ],
      verdict: ["Open", "Proposed for the murres; the test we found was on another bird, California to British Columbia, the winter before. That murres moved inshore is measured, northern Gulf of Alaska."] },
    { id: "after", h: "Afterwards",
      ps: [
        "Renner's team later compared 13 colonies before the heatwave and up to 2022. From the drop they calculated that about four million murres had gone from Alaska. That is an estimate of a different kind from the beach one, and far larger. {ev:colonies} By 2022 the birds had not come back.",
        "Recovery can be slow. After a crash in the Barents Sea in 1986, murre colonies took two decades to recover."
      ] },
    { id: "settle", h: "What would settle it",
      ps: [
        "The missing observation is simple to state, and we found no study that made it: what the big fish, the small fish and the small fish's food were doing in the same water at the same time, with the small fish counted by a survey built to count them. Without it, neither warm-water link is shown.",
        "Early on, one of the scientists doubted the exact cause would ever be known. In January 2016, while the birds were still coming ashore, Heather Renner of the Alaska Maritime National Wildlife Refuge said the best guesses so far were that the starvation was linked to food and to warm water. \"What the exact mechanism is, we'll probably never know,\" she added.",
        "What is known is that they starved, and that in the northern Gulf their fish were scarce or poor. What is not known is why the food failed, so it is hard to say whether the next warm spell will do the same."
      ],
      exhibit: { type: "table", title: "The ideas, one by one", head: ["Idea", "Verdict", "Scope and evidence"],
        rows: [
          ["The birds starved", "Holds", "Measured, this event. The birds starved."],
          ["Disease killed them", "Not found", "No disease was found that explains it."],
          ["Algal toxins killed them", "Weakened", "In Alaska poison was probably not the main cause; a part for it, there or in California, is not excluded."],
          ["Their fish were scarcer and poorer", "Holds", "Measured, northern Gulf of Alaska, this event. The murres' fish were scarcer and poorer. Why the fish failed is the next question."],
          ["Poorer plankton thinned the fish", "Open", "Plankton measured, its effect on the fish proposed, northern Gulf of Alaska, this event. The plankton turned smaller and krill fell; that this thinned the fish is not shown."],
          ["Warm water made big fish eat more of the small", "Open", "Modelled and proposed, Gulf of Alaska. A model and emptier stomachs show hungry cod; we found no test of the effect on the small fish."],
          ["Storms finished weak birds", "Open", "Proposed for the murres; the test we found was on another bird, California to British Columbia, the winter before. That murres moved inshore is measured, northern Gulf of Alaska."]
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
    ["von Biela et al. 2019, Marine Ecology Progress Series: sand lance", "https://pubs.usgs.gov/publication/70203367"],
    ["Van Hemert et al. 2020, Harmful Algae: the toxins", "https://doi.org/10.1016/j.hal.2019.101730"],
    ["Gibble et al. 2018, Journal of Wildlife Diseases: murres in California, 2015 (abstract)", "https://doi.org/10.7589/2017-07-179"],
    ["Suryan et al. 2021, Scientific Reports: the ecosystem after the heatwave", "https://europepmc.org/articles/PMC7973763"],
    ["Holsman and Aydin 2015, Marine Ecology Progress Series: how much fish eat as water warms (abstract)", "https://int-res.com/abstracts/meps/v521/p217-235"],
    ["Barbeaux, Holsman and Zador 2020, Frontiers in Marine Science: the cod", "https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00703/pdf"],
    ["Jones et al. 2018, Geophysical Research Letters: the auklets, the winter before", "https://www.sfu.ca/biology/wildberg/NewCWEPage/papers/JonesetalGeophysResLet2018.pdf"],
    ["University of Washington, January 2020: the die-off study and the Whittier count", "https://www.washington.edu/news/2020/01/15/the-blob-food-supply-squeeze-to-blame-for-largest-seabird-die-off/"],
    ["Inside Climate News, January 2020: the die-off study", "https://insideclimatenews.org/news/15012020/seabird-death-ocean-heat-wave-blob-pacific-alaska-common-murre/"],
    ["Anchorage Daily News, 6 January 2016: the Whittier beach", "https://www.adn.com/wildlife/article/massive-murre-die-leaves-prince-william-sound-beaches-lined-seabird-bodies/2016/01/06/"],
    ["Peninsula Clarion, 8 January 2016: Cook Inlet beaches", "https://www.peninsulaclarion.com/2016/01/08/huge-seabird-die-off-seen-on-cook-inlet-beaches/"],
    ["CNN, 21 January 2016: David Irons on the count", "https://www.cnn.com/2016/01/21/us/alaska-bird-die-off/index.html"]
  ]
};
