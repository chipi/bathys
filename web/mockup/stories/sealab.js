// The story "Slow hands at 205 feet". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {}).sealab = {
  id: "sealab",
  title: "Slow hands at 205 feet",
  question: "How much of a day's work could divers do while living on the seabed?",
  dek: "In 1965 the US Navy put three teams of divers in a house on the floor of the Pacific off California, and timed some of what they did. The men could live there. Their hours outside were short and their timed handwork was slower, and why it was slower was never separated out.",
  collection: "Living under the sea",
  published: "25 December 2026",
  reviewed: false,
  evidence: {
    plan: ["The plan for Monday 20 September 1965 listed 17 diving jobs, and it often took ten hours to get five pairs of divers into the water.", "A printed Plan of the Day and an aquanaut's own account of the routine, with an average dive of about 45 minutes", "M. S. Carpenter, chapter 26 of the Project Sealab Report"],
    support: ["Getting ready for a dive on the main breathing set took 45 minutes on average, and cleaning up another 30 to 40.", "Debriefing interviews and questionnaires after each team surfaced; the same passage puts a dive at 30 to 40 minutes", "Chapter 36 of the Project Sealab Report"],
    team2: ["Team 2 logged some 98 hours 50 minutes of diving in 13 diving days.", "The team's own total for its ten men, given while reporting on one of the breathing rigs", "Arawak evaluation, Team 2, in the Project Sealab Report"],
    ocean: ["Two of the aquanauts wrote that research needs at least four hours of diving a day, and that even two were hard to get.", "A judgement from their own stay, much of whose diving time went to supply and housekeeping", "W. H. Tolbert and G. B. Dowling, chapter 39 of the Project Sealab Report"],
    triangles: ["Each of four forms of a bolted steel triangle took longer to assemble from Sealab than on land or in shallow water.", "Mean seconds over 7 to 21 trials in each cell; trials, not divers, and no margin of error is given", "Table 27, chapter 36 of the Project Sealab Report"],
    steer: ["On a two-handed steering test the mean time was 125.1 seconds on land, 144.3 in shallow water and 150.8 at Sealab.", "45, 14 and 6 trials on one track; faults in the equipment and its timer cut the data", "Table 28, chapter 36 of the Project Sealab Report"],
    shallow: ["The shallow-water trials were made in clear fresh water at 70 °F, 20 feet down, at Panama City, Florida.", "Baseline trials in May and June 1965, with about half of the 28 divers introduced to the programme", "Chapter 36 of the Project Sealab Report"],
    cold: ["In colder water divers lose manual skill.", "Bowen: dry land against water from 44 to 72 °F, hands bare. Davis and colleagues: 15 divers at 5 and 20 °C, manual dexterity 17 percent worse in the colder. Abstracts only", "Bowen 1968, Human Factors; Davis, Baddeley and Hancock 1975, Undersea Biomedical Research"],
    depth: ["At 200 feet in the open sea, divers on a helium mix worked a screw-plate test 31.8 percent more slowly, and added 14.8 percent more slowly, than at 10 feet.", "Eight divers; in a dry chamber at the same pressure both tests slowed by 10 percent. Abstract only", "Baddeley and Flemming 1967, Ergonomics"],
    sums: ["In the habitat the divers got more multiplication sums right in two minutes than they had on land: 27.78 against 24.31.", "66 tests in Sealab and 55 before; the authors put the gain down to practice and say it was not statistically significant", "Table 29, chapter 36 of the Project Sealab Report"],
    fear: ["Divers who reported more fear spent less time in the water.", "Mood checklists filled out underwater by 28 men, set against daily diving time (correlation −0.50) and number of sorties", "R. L. Helmreich, Prolonged Stress in Sealab II, University of Texas report to the Office of Naval Research"],
    weeks: ["Every team spent more time in the water per day in its second week than in its first.", "Daily diving times of the three teams", "Chapter 36 of the Project Sealab Report"],
    body: ["No short-term physical harm was found that lowered the divers' condition, though signs of stress were raised for the first three to five days.", "Blood, urine, lung and heart checks, some on only two or three men from each of two teams", "Chapters 2 and 28 of the Project Sealab Report"]
  },
  chapters: [
    { id: "jobs", h: "Seventeen jobs",
      ps: [
        "On Monday 20 September 1965 the plan of the day, 205 feet down off La Jolla, California, listed seventeen diving jobs: set up a light meter for glowing animals, check a current meter, rig the lamps, haul supplies. Ten men were to do them from a house on the seabed.",
        "One of them was Commander Scott Carpenter, an astronaut turned aquanaut. \"It often required ten hours to get five two-men teams in the water during the day,\" he wrote of the routine, \"even though the average duration of our dives was in the neighborhood of 45 minutes.\" {ev:plan}",
        "The point of the house was that its men stayed at the pressure of the depth, and so could go out day after day without decompressing each time. So how much work did they get done?"
      ],
      note: "Sealab II held three teams of ten for about 15 days each, from late August to October 1965. There were 28 men, because two served twice." },
    { id: "hours", h: "How long they were out",
      ps: [
        "Not much of the day was spent in the water. Team 2, the one with the list, logged some 98 hours 50 minutes of diving in 13 diving days. {ev:team2} Shared among ten men, that is about three quarters of an hour each per day. The division is ours.",
        "Much of the rest went on getting in and out. On the main breathing set it took 45 minutes on average to get ready and 30 to 40 more to clean up, around a single entry hatch crowded with men and gear. {ev:support}",
        "Two aquanauts who did the oceanography, W. H. Tolbert and G. B. Dowling, wrote that such research needs at least four hours in the water a day, and that in Sealab II even two were hard to get. {ev:ocean} The Navy's behaviour team reported that most of the divers were disappointed with how much they had done.",
        "Yet the same report calls man's ability to work at this depth \"more than amply proved\". To see what both can mean, take that short spell outside apart: how fast the hands went, what slowed them, whether the head kept up, and who went out."
      ],
      exhibit: { type: "table", title: "Where the day went", head: ["What", "Time", "Who says"],
        rows: [
          ["One dive", "about 45 minutes; elsewhere 30 to 40", "Carpenter; behaviour team"],
          ["Getting ready", "45 minutes on average", "Behaviour team"],
          ["Cleaning up", "30 to 40 minutes", "Behaviour team"],
          ["Five pairs into the water", "often ten hours", "Carpenter"],
          ["Team 2, per man per diving day", "about 46 minutes", "Our division of the team's total"],
          ["Needed for oceanography", "at least 4 hours", "Tolbert and Dowling"]
        ],
        caption: "Times from four places in the Project Sealab Report (1967), arranged by us. The two figures for one dive are both printed there." } },
    { id: "hands", h: "Slower hands",
      ps: [
        "The first idea is that the work itself slows down on the bottom. A team led from the Office of Naval Research tested it with three jobs a diver could time: bolting three steel strips into a triangle, steering a peg along a track with a knob in each hand, and, once, four men building a frame of pipes.",
        "The men did the triangle on dry land, in shallow water and from Sealab, in four forms that differed in the size of the bolts and in whether the ends were interchangeable. Every form took longer on the bottom. The easiest went from 58.7 seconds on land to 105.2; the fiddliest, small bolts and ends that fitted only one way, from 85.9 to 159.0. {ev:triangles}",
        "Steering slowed too, from 125.1 seconds on land to 150.8, but only six trials could be timed below. {ev:steer} The pipe frame took one team 12 minutes 20 seconds; the best practised team on land had needed six.",
        "These are rough numbers. They average trials, not men, so the divers in one column need not be those in another. No margin of error is given. Some triangles were bolted on top of the shark cage outside the hatch, with the habitat listing six degrees, and many steering times came from wristwatches."
      ],
      note: "The report calls the triangle result a 37 percent change. That is the extra time as a share of the slower, Sealab time. Counted from the land time, the average of the four forms rose by more than half.",
      verdict: ["Holds", "Measured, this experiment: the timed jobs took longer from Sealab than on land. No margin of error is given, and the steering result rests on six trials."],
      exhibit: { type: "bars", title: "Bolting a triangle together", unit: "mean seconds; shorter is better", max: 159,
        rows: [
          ["Big bolts, any end · land", 58.7], ["· shallow water", 78.5], ["· Sealab", 105.2],
          ["Small bolts, any end · land", 83.1], ["· shallow water", 97.3], ["· Sealab", 110.7],
          ["Big bolts, fixed ends · land", 77.6], ["· shallow water", 87.1], ["· Sealab", 108.2],
          ["Small bolts, fixed ends · land", 85.9], ["· shallow water", 103.3], ["· Sealab", 159.0]
        ],
        caption: "Land 12 to 21 trials per form, shallow water 13, Sealab 7 to 10. Trials, not divers; no margin of error was published.", source: "Project Sealab Report, Table 27" } },
    { id: "why", h: "Cold, or depth?",
      ps: [
        "Why were they slower? The obvious answer is cold. The water outside was somewhere between 46 and 55 °F, about 8 to 13 °C, depending on which account one reads. Men came back shaking.",
        "Sealab's own numbers cannot say. The shallow water used for comparison was clear, fresh and 70 °F, in Florida. {ev:shallow} Between it and the Pacific floor the cold changed, and so did the light, the depth, the gas in the men's lungs and how tired they were, all at once.",
        "Elsewhere the pieces have been pulled apart, a little. Hugh Bowen, one of the authors of the Sealab tests, later tried divers with bare hands against dry land at water temperatures from 44 to 72 °F, and reported that manual skill fell as the water cooled. Another experiment, with 15 divers, found dexterity 17 percent worse at 5 °C than at 20. {ev:cold}",
        "Depth alone may also do it. Alan Baddeley and Nicholas Flemming put eight divers in the open sea on a helium mix, at 10 feet and at 200. At 200 a screw-plate test went 31.8 percent slower; in a dry chamber at the same pressure, still 10 percent slower. {ev:depth}",
        "What does not fit a simple story: the men worked in mittens, in gloves or bare-handed, and the report does not split the triangle times that way. Nor does it give a water temperature for each trial."
      ],
      verdict: ["Open", "No test in Sealab separated cold from depth, dark or tiredness. Tests elsewhere found that cold slows divers' hands, and one found that depth does too."] },
    { id: "head", h: "Sums in the warm",
      ps: [
        "If depth can slow the hands without the cold, it might slow the head. The idea has a basis: air breathed under pressure dulls thought. So Sealab's gas was mostly helium, about 78 percent, with 16 percent nitrogen and 4 percent oxygen.",
        "The test was plain: multiply a two-digit number by one digit, as many times as possible in two minutes. The divers did it on land before the dive and three times in the habitat. They did better below, averaging 27.78 right against 24.31. {ev:sums}",
        "The authors do not claim the depth sharpened anyone. They read the gain as practice, and add a warning: the data do not show there was no mental loss, only that any loss was too small for this test to catch.",
        "There is a second catch. The sums were done indoors, in the warm. Baddeley and Flemming's divers added in the water at 200 feet, and there they were 14.8 percent slower than at 10 feet. {ev:depth} A man outside Sealab, holding a tool, was in their position more than in the habitat's.",
        "A drill is not judgement, either. There were reports of short memory lapses and silly mistakes. The behaviour team points to the sheer load of details and to lost sleep as much as to stress, and did not measure any of them against the errors."
      ],
      verdict: ["Not found", "No loss in multiplication sums done inside the habitat. A test elsewhere, in the water at about the same depth, did find slower addition."],
      exhibit: { type: "bars", title: "Sums right in two minutes", unit: "mean number correct per test", max: 30,
        rows: [["On land, before (55 tests)", 24.31], ["In the habitat (66 tests)", 27.78]],
        caption: "Sums done indoors, not in the water. The authors read the rise as practice and report that it was not statistically significant.", source: "Project Sealab Report, Table 29" } },
    { id: "fear", h: "Who went out",
      ps: [
        "Slower work counts only for men who go out to do it. The men chose largely for themselves how often and how long to dive, and they did not choose alike.",
        "Robert Helmreich, a psychologist working on the project, had all 28 fill out mood checklists before the dive and on the bottom. All 28 reported more fear underwater. There was reason: the water was dark, a lost diver could not surface, and the hatch was the only way to safety.",
        "Helmreich then set each man's fear against the log. Those who reported more of it spent less time in the water each day and made fewer sorties. The correlation with diving time was −0.50, where 0 would mean no link and −1 a perfect one. {ev:fear}",
        "What could bias it: fear was what a man ticked about himself, the sample is 28, and a correlation cannot say which way it runs. A diver kept inside by a headache, a scorpionfish sting or an indoor job might feel differently about the water for that reason. Fear also showed no clear link with a third measure, the number of test tasks a man completed."
      ],
      verdict: ["Holds", "Measured here, as a correlation over 28 men: those who reported more fear spent less time outside. Which caused which is not shown."] },
    { id: "untried", h: "Left untried",
      ps: [
        "A bigger hatch and less chore work would probably have bought time; the men said so, and nobody compared. Practice may help: every team dived longer in its second week than in its first. {ev:weeks} The timed tests were too few to show whether hands sped up as well.",
        "The body held up better than the schedule. No short-term physical harm that lowered the men's condition was found, though signs of stress ran high in the first days. {ev:body}"
      ] },
    { id: "settle", h: "What would settle it",
      ps: [
        "The missing experiment has the same divers doing the same jobs on land, in warm shallow water, in cold shallow water, at depth in a chamber and on the bottom, often enough to put a margin on each. Then cold and depth could each be given its share of the slowing. A second would set a team living on the bottom against a team diving from the surface on one long job, and count what each finished. Comparing the two was among the project's stated aims; we found no such count in its report.",
        "What is known is that men lived at 205 feet for a fortnight and worked, for short spells, more slowly with their hands than on land. What is not known is how much of that was the cold, and how much a better house would have won back."
      ],
      exhibit: { type: "table", title: "The ideas, one by one", head: ["Idea", "Verdict", "Scope and evidence"],
        rows: [
          ["The hands slow down on the bottom", "Holds", "Measured, this experiment: the timed jobs took longer from Sealab than on land. No margin of error is given, and the steering result rests on six trials."],
          ["Cold is what slows them", "Open", "No test in Sealab separated cold from depth, dark or tiredness. Tests elsewhere found that cold slows divers' hands, and one found that depth does too."],
          ["The head slows too", "Not found", "No loss in multiplication sums done inside the habitat. A test elsewhere, in the water at about the same depth, did find slower addition."],
          ["Fear keeps some men in", "Holds", "Measured here, as a correlation over 28 men: those who reported more fear spent less time outside. Which caused which is not shown."]
        ],
        caption: "Our summary of the studies cited below, not a table from any one of them." } }
  ],
  follow: {
    atlas: [["organizations.html?id=navy", "The US Navy"], ["missions.html?id=conshelf-two", "Conshelf Two, Cousteau's village on a Red Sea reef, 1963"], ["vessels.html?id=aquarius", "Aquarius Reef Base, an underwater laboratory in use off Florida"]],
    science: [],
    data: []
  },
  sources: [
    ["Pauli and Clapper (eds) 1967, Project Sealab Report, Office of Naval Research: the plan of the day, the diving, the tests", "https://archive.org/details/projectsealabrep00paul"],
    ["Helmreich, Prolonged Stress in Sealab II, University of Texas technical report (archive copy)", "https://web.archive.org/web/20240714181513/https://apps.dtic.mil/sti/pdfs/AD0651974.pdf"],
    ["Bowen 1968, Human Factors: divers and cold (abstract)", "https://pubmed.ncbi.nlm.nih.gov/5717310/"],
    ["Davis, Baddeley and Hancock 1975, Undersea Biomedical Research: divers and cold (abstract)", "https://pubmed.ncbi.nlm.nih.gov/15622739/"],
    ["Baddeley and Flemming 1967, Ergonomics: divers on helium at depth (abstract, read in the OpenAlex index)", "https://pubmed.ncbi.nlm.nih.gov/6077519/"]
  ]
};
