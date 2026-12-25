// The story "What did not save the reef". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {})["reef-2016"] = {
  id: "reef-2016",
  title: "What did not save the reef",
  question: "Why did some parts of the Great Barrier Reef come through the bleaching of 2016 when others did not?",
  dek: "In the summer of 2016 the northern Great Barrier Reef turned white, and much of the south did not. Less heat is the main reason anyone found, and it leaves plenty unexplained. Clean water, fishing bans and earlier bleaching did not protect. Deeper water helped, but only partly.",
  collection: "Data stories",
  published: "25 December 2026",
  reviewed: true,
  hero: ["img/stories/reef-2016-open.jpg", "A drawn view from an aircraft over reefs in blue-green water, each one patched with white among brown and tan", "Bleached northern reef from the air, March 2016. Bathys illustration, not a record of particular reefs"],
  evidence: {
    flight: ["An aerial survey of more than 500 northern reefs found four with no bleaching.", "Terry Hughes of James Cook University, reporting the flights, in the research centre's release of 29 March 2016, 'Coral Bleaching Taskforce documents most severe bleaching on record'", "ARC Centre of Excellence for Coral Reef Studies, 29 March 2016"],
    escaped: ["In 2016, 8.9 percent of surveyed reefs had no bleaching, against 42.4 percent in 2002 and 44.7 percent in 1998.", "Reefs scored from light aircraft and a helicopter: 1,156 in 2016, on ten days from 22 March to 17 April; 631 in 2002 and 638 in 1998. 'No bleaching' means under 1 percent of corals", "Hughes et al. 2017, Nature (accepted manuscript)"],
    heat: ["The amount of heat predicted which reefs bleached severely in 2016 in about three cases in four, or four in five in a later analysis.", "Modelled: satellite heat on each reef set against its aerial score; severe means more than 30 percent of corals bleached, and in 2016, 57 in 100 were severe", "Hughes et al. 2017, Nature; Hughes et al. 2021, Current Biology"],
    winston: ["Wind, cloud and rain from a passing cyclone's remains cooled the southern reef; the authors argue it would otherwise have bleached.", "Daily sea temperatures: Heron Island in the south went from 1 °C cooler than Lizard Island in the north on 20 February to 4 °C cooler on 6 March 2016", "Hughes et al. 2017, Nature"],
    loss: ["Reefs with little heat lost almost no coral by November; reefs with the most lost over 80 percent.", "Underwater transects at 2 m depth on 63 reefs in March and April and again eight months later; curves fitted against satellite heat", "Hughes et al. 2018, Nature (accepted manuscript)"],
    quality: ["Water quality and fishing zones made little or no difference to bleaching in 2016.", "Statistical models of aerial scores across the Marine Park: heat with satellite chlorophyll; separately, heat with fished or protected zone. The chlorophyll coefficient on severe bleaching was −0.520 (standard error 0.185, P = 0.005): more chlorophyll, less severe bleaching at the same heat. In the remote north, no-entry reefs bleached badly too", "Hughes et al. 2017, Nature (published paper, Extended Data Table 1)"],
    macneil: ["Over two decades, reefs in poorer water resisted bleaching better, recovered more slowly, and came out worse on balance.", "A composite water quality index, southern and central reefs; only the abstract was read", "MacNeil et al. 2019, Nature Ecology and Evolution"],
    paluma: ["After the 2016 heat, 1.5 percent of coral colonies on a muddy nearshore reef complex showed any bleaching.", "11,374 colonies on video at Paluma Shoals in early August 2016, compared with surveys of 2013 and 2014; satellites showed as much heat there as offshore, but the team reports no thermometer readings from the reefs", "Morgan et al. 2017, Frontiers in Marine Science"],
    past: ["Reefs that had bleached harder in 1998 or 2002 did not bleach less in 2016.", "171 reefs scored from the air in all three years, after allowing for each reef's heat in 2016", "Hughes et al. 2017, Nature"],
    hardened: ["In 2017, reefs that had been hot in 2016 were less likely to bleach at a given heat.", "A statistical model of aerial scores; the 2002 heat made no difference to the fit for 2016", "Hughes et al. 2021, Current Biology (accepted manuscript)"],
    depth: ["At 40 m, 40 percent of colonies were bleached, against 60 to 69 percent from 5 to 25 m.", "Video transects by divers at six outer reefs of the northern section, 14 to 23 May 2016, about ten weeks after the first reports; thermometers on two of the reefs, set against the three earlier summers they had recorded", "Frade et al. 2018, Nature Communications"],
    kinds: ["Where bleaching was light, kinds of coral differed widely; where it was extreme, few did well.", "58,414 colonies on reef crests at 2 m depth, March and April 2016", "Hughes et al. 2017, Nature"],
    losers: ["On the most bleached reefs, table-shaped and staghorn corals and two small branching species lost more than three quarters of their cover.", "The same reef crests measured again eight months later; on the worst-hit reefs, how much a kind had whitened was a poor guide to how much of it died", "Hughes et al. 2018, Nature"],
    swings: ["Reefs with larger daily swings in temperature bleached less.", "81 bleaching observations from five regions of the world, matched with thermometers on the reefs; not a test of 2016", "Safaie et al. 2018, Nature Communications"],
    warmup: ["Corals warmed gently before the peak may cope better, a 2016 study of this reef proposed.", "Its authors write that \"bleaching events of the past three decades have been mitigated by induced thermal tolerance\"; only the abstract was read", "Ainsworth et al. 2016, Science"],
    turbid: ["Elsewhere muddiness has been tested: across 3,694 sites, reefs in moderately murky water bleached less.", "Reef Check surveys in 81 countries, 2002 to 2017, pooled; not a separate test of this reef in 2016; only the abstract was read", "Sully and van Woesik 2020, Global Change Biology"]
  },
  chapters: [
    { id: "flight", h: "Four reefs",
      ps: [
        "In March 2016 Terry Hughes, a coral researcher at James Cook University, flew over the northern Great Barrier Reef, looking down at one reef after another. By 29 March the survey had covered more than 500 of them. Four had no bleaching. {ev:flight}",
        "\"Almost without exception, every reef we flew across showed consistently high levels of bleaching,\" Hughes said.",
        "A coral is an animal that lives with tiny algae inside it, and they feed it. In water that stays too hot it loses them, and its white skeleton shows through. It is starving but not yet dead. [Marine heatwaves](science-article.html?id=heatwaves) have done this before.",
        "Yet farther south many reefs kept their colour. What did they have that the northern ones lacked?"
      ],
      note: "Hughes called it the \"saddest research trip of my life\"." },
    { id: "count", h: "What was counted",
      ps: [
        "The surveyors flew at about 150 metres and gave each reef a score for the share of its corals that had turned white. Divers checked the scores underwater on 104 reefs.",
        "Across the whole Great Barrier Reef, 1,156 reefs were scored between 22 March and 17 April. Fewer than one in ten had no bleaching. In the two earlier mass bleachings, of 1998 and 2002, more than four in ten had none. {ev:escaped}",
        "The damage was lopsided. It was worst in the north, serious in the middle and light in the far south. That was new: in 1998 and 2002 the north had largely escaped. Extreme bleaching, with more than 60 percent of a reef's corals white, struck over four times the share of reefs it had in either of those years.",
        "So having escaped before was no guarantee: the remote north, spared twice before, took the worst of it. Each of the ideas below is a reason someone might give for why some reefs were spared."
      ],
      exhibit: { type: "bars", title: "Reefs that escaped, three bleachings", unit: "percent of surveyed reefs with under 1 percent of corals bleached", max: 100,
        rows: [["1998 · 638 reefs", 44.7], ["2002 · 631 reefs", 42.4], ["2016 · 1,156 reefs", 8.9]],
        caption: "Aerial scores. Each year covers a different and not randomly chosen set of reefs. Not a count of dead coral.", source: "Hughes et al. 2017, Nature" } },
    { id: "heat", h: "Less heat",
      ps: [
        "The plainest idea is that the survivors were never as hot. Heat on a reef is added up from [satellite readings of the sea's surface](science-article.html?id=sst): how far above the usual summer maximum, and for how long. The sum is called degree heating weeks: at 4 corals risk bleaching, and by 8 the sensitive ones are likely to die. In 2016 deaths began lower, at 3 to 4.",
        "Hughes's team set that sum against the score of each reef. The north had far more of it than the south. Knowing the heat alone, a model got severe bleaching right about three times in four, the team reports. {ev:heat}",
        "Part of the south's luck, the authors argue, was weather. In late February and early March the remains of Cyclone Winston brought wind, cloud and rain. Corals there that had begun to pale regained their colour, while bleaching went on farther north. {ev:winston}",
        "Heat also decided what died. Divers measured living coral on 63 reefs at the height of the bleaching and again eight months later. Reefs with little heat lost almost none, the hottest over four fifths. {ev:loss}",
        "A satellite square is wider than many reefs, and it sees only the surface. And a model that is right three times in four is wrong once. The other ideas are searches in what heat leaves unexplained."
      ],
      verdict: ["Holds", "Measured and modelled, this event. Reefs that had less heat bleached less and lost less coral."],
      exhibit: { type: "table", title: "Heat in 2016 and coral lost", head: ["Degree heating weeks", "Coral cover lost by November"],
        rows: [["0 to 3", "Almost none"], ["4", "About 40%"], ["8", "About 66%"], ["9 or more", "Over 80%"]],
        caption: "Fitted values for shallow reef crests on 63 reefs, not single reefs, which scatter widely around them. Hughes et al. 2018, Nature; the arrangement is ours." } },
    { id: "kinds", h: "Which corals",
      ps: [
        "Two reefs with the same heat may not hold the same animals. Where bleaching was light or moderate, many sturdier kinds of coral came through with little or no whitening. On the worst reefs few did, and even corals a century old turned white. {ev:kinds}",
        "Eight months on, the heavily hit reefs had lost much of their branching and table-shaped coral, the kinds that give a reef its nooks and shelter. On the worst-hit reefs, how much a kind had whitened was a poor guide to how much of it died. {ev:losers}",
        "These counts come from the shallow crest, at 2 metres. Studies do not rank every group alike: divers working down to 40 metres found Acropora, the group that includes the staghorns, among the less bleached at their sites, and so did a team on muddy reefs close to shore."
      ] },
    { id: "water", h: "Clear water and muddy",
      ps: [
        "A reef in clear water, closed to fishing, may recover better from harm. Perhaps it can also take more heat.",
        "Hughes's team added water quality to their heat model, judged from satellite measurements of the algae drifting in it. In a second model they put in whether each reef lay in a fished zone or a protected one. Protection made no difference that they could detect. In the remote north, no-entry reefs bleached badly too. Water quality made very little difference, and not the hoped-for one. Reefs in clearer water were, if anything, slightly more likely to bleach severely. {ev:quality}",
        "A separate study of two decades on southern and central reefs found the same lean: poorer water, less bleaching. That is no argument for dirt: those reefs recovered more slowly, and came out behind. {ev:macneil}",
        "Muddy water may act as a parasol, and the park-wide result leans slightly that way, though turbidity itself was not what it tested. At Paluma Shoals, a group of murky reefs close to shore, Kyle Morgan's team had filmed the corals in 2013 and 2014. They returned in early August 2016 and found hardly any bleaching and no drop in coral cover. {ev:paluma}",
        "This is one place. The visit came months after the hottest weeks, when pale corals may have recovered, and satellites showed as much heat there as offshore, but the team reports no thermometer readings from the reefs. The team suggests the mud, or that these corals were already used to rough conditions, and cannot say which.",
        "Elsewhere muddiness has been tested: across 3,694 sites, reefs in moderately murky water bleached less. {ev:turbid}"
      ],
      verdict: ["Weakened", "Measured, this event across the park, water as satellite chlorophyll; over two decades in the south and centre, as an abstract reports. Neither clearer water nor a fishing ban shielded corals from bleaching. Open. Measured at one muddy reef complex, this event, which came through; that the mud was the reason is proposed, not tested there."] },
    { id: "past", h: "Toughened by the past",
      ps: [
        "Corals that live through one hot summer might cope better with the next, and some earlier studies had found signs of it. If so, reefs that bleached in 1998 or 2002 should have done better in 2016.",
        "Hughes's team had 171 reefs scored from the air in all three years. Allowing for the heat each had in 2016, a reef that had bleached badly before did no better than one that had not. {ev:past} The authors allow that such an effect may exist and have been swamped. A later analysis, using the heat of 2002, found no effect either.",
        "Fourteen years is a long gap, and a reef's score cannot say whether the same corals were still there."
      ],
      verdict: ["Not found", "Measured, this event. No lessening showed on 171 reefs scored in all three years."] },
    { id: "depth", h: "Deeper water",
      ps: [
        "Heat comes from above, so deeper corals might be spared. Pedro Frade's team dived six outer reefs in the north in May 2016. They filmed strips of reef at 5, 10, 25 and 40 metres and judged the state of each colony. {ev:depth}",
        "Deeper was better, by less than one might hope. At 5 metres, 69 percent of colonies were bleached; at 40 metres, 40 percent. About 6 percent had recently died at the bottom of the survey, against 8 to 12 percent higher up. Thermometers left on two of the reefs showed what happened to the heat. Cool water welling up from the open ocean eased the heat at 40 metres until late March. Then it stopped, and the water there grew warmer than in any of the three earlier summers their thermometers had recorded. {ev:depth}",
        "The deep sites also held a different mix of corals, which accounts for some of the difference but, the authors judge, not all. The divers arrived weeks after the peak, and deep bleaching may not have finished."
      ],
      verdict: ["Holds", "Measured, northern outer reefs, this event. Corals at 40 m bleached less than those above, though 40 percent still did."],
      exhibit: { type: "bars", title: "Bleaching by depth", unit: "percent of coral colonies bleached, six northern outer reefs, May 2016", max: 100,
        rows: [["5 m", 69], ["10 m", 65], ["25 m", 60], ["40 m", 40]],
        caption: "Colonies over 10 cm. Averaged across sites; the paper gives no range for these shares. Outer reefs of one section only.", source: "Frade et al. 2018, Nature Communications" } },
    { id: "untested", h: "Untested ideas",
      ps: [
        "Other ideas were not tested on this event in anything read here. Corals warmed gently before the peak may cope better, a 2016 study of this reef proposed. {ev:warmup} On reefs around the world, those whose water temperature swings widely between day and night have bleached less. {ev:swings} And tides and upwelling may keep one cluster of far southern offshore reefs cool, a later analysis suggests: less heat again."
      ] },
    { id: "after", h: "Afterwards",
      ps: [
        "When 2017 brought heat again, reefs that had been hot in 2016 bleached less than the same heat would otherwise predict. {ev:hardened} In 2017 the north, where so many corals had just died, was the hardest region to bleach. It could be hardened survivors, or simply that the most sensitive were already gone.",
        "The south's turn came later: it bleached hard in 2020."
      ] },
    { id: "settle", h: "What would settle it",
      ps: [
        "The observation we did not find is a plain one: thermometers on neighbouring reefs that the satellite saw as equally hot, at the depth of the corals, with the same kinds counted on each. It would show how much of the luck was temperature that the satellite could not see.",
        "What is known is that the hottest water did the most harm, and that a fishing ban or clean water did not hold it off. What is not known is what else, if anything, spared the reefs that heat does not explain. Morgan's team left a question of its own open for its muddy reefs: is it the turbidity, or what corals there were already used to? That, they wrote, \"requires further examination\"."
      ],
      exhibit: { type: "table", title: "The ideas, one by one", head: ["Idea", "Verdict", "Scope and evidence"],
        rows: [
          ["They had less heat", "Holds", "Measured and modelled, this event. Reefs that had less heat bleached less and lost less coral."],
          ["Good care protected them", "Weakened", "Measured, this event across the park, water as satellite chlorophyll; over two decades in the south and centre, as an abstract reports. Neither clearer water nor a fishing ban shielded corals from bleaching."],
          ["Mud shaded them", "Open", "Measured at one muddy reef complex, this event, which came through; that the mud was the reason is proposed, not tested there."],
          ["Old bleaching hardened them", "Not found", "Measured, this event. No lessening showed on 171 reefs scored in all three years."],
          ["Depth sheltered them", "Holds", "Measured, northern outer reefs, this event. Corals at 40 m bleached less than those above, though 40 percent still did."]
        ],
        caption: "Our summary of the studies cited below, not a table from any one of them." } }
  ],
  follow: {
    atlas: [["places.html?id=ribbon", "The ribbon reefs"]],
    science: [["science-article.html?id=heatwaves", "Marine heatwaves"], ["science-article.html?id=sst", "Sea surface temperature and the anomaly"]],
    data: [["pulse.html", "The sea's temperature today, on Pulse"], ["explore.html", "Marine heatwaves on the Globe"]]
  },
  sources: [
    ["Hughes et al. 2017, Nature: recurrent mass bleaching (accepted manuscript)", "https://eprints.whiterose.ac.uk/id/eprint/123989/"],
    ["Hughes et al. 2018, Nature: coral deaths and the change in the mix (accepted manuscript)", "https://repository.library.noaa.gov/view/noaa/17695/noaa_17695_DS1.pdf"],
    ["Hughes et al. 2021, Current Biology: five bleachings (accepted manuscript)", "https://repository.library.noaa.gov/view/noaa/48937/noaa_48937_DS1.pdf"],
    ["Frade et al. 2018, Nature Communications: bleaching at depth", "https://europepmc.org/articles/PMC6123414"],
    ["Morgan et al. 2017, Frontiers in Marine Science: the muddy reefs", "https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2017.00224/full"],
    ["MacNeil et al. 2019, Nature Ecology and Evolution: water quality (abstract)", "https://doi.org/10.1038/s41559-019-0832-3"],
    ["Safaie et al. 2018, Nature Communications: daily temperature swings", "https://europepmc.org/articles/PMC5920114"],
    ["Ainsworth et al. 2016, Science: protective warming before bleaching (abstract)", "https://doi.org/10.1126/science.aac7125"],
    ["Sully and van Woesik 2020, Global Change Biology: turbid reefs (abstract)", "https://doi.org/10.1111/gcb.14948"],
    ["ARC Centre of Excellence for Coral Reef Studies, 29 March 2016: the aerial survey (archived copy)", "https://web.archive.org/web/20160331020308/http://www.coralcoe.org.au/media-releases/coral-bleaching-taskforce-documents-most-severe-bleaching-on-record"],
    ["NOAA Coral Reef Watch's DHW page", "https://coralreefwatch.noaa.gov/product/5km/index_5km_dhw.php"]
  ]
};
