// The story "The short day at 205 feet". A story follows one question through its evidence; see docs/recipes/story.md.
(window.STORIES = window.STORIES || {}).sealab = {
  id: "sealab",
  title: "The short day at 205 feet",
  question: "Why did the men living in Sealab II get less done than they hoped?",
  dek: "In 1965 the US Navy put three teams of divers in a house on the floor of the Pacific off California, so that they could work outside day after day. Most came home disappointed with how much they had done. Some of the reasons can be tested from what was measured there, and some still cannot.",
  collection: "Living under the sea",
  published: "25 December 2026",
  reviewed: true,
  hero: ["img/stories/sealab-open.jpg", "A white steel cylinder on a frame on a murky seabed, cut open to show four men in a cramped lit room; a diver climbs from a cage into the hull, and two divers in gloves bolt a small triangle together at a table", "Sealab II on the seabed, with the hull cut open. The inside, the divers' breathing sets and the place of the cage are simplified: the cage hung under the hull, and the sets had breathing bags, not the cylinders drawn. Bathys illustration"],
  evidence: {
    plan: ["The plan for Monday 20 September 1965 listed 17 diving jobs, and it often took ten hours to get five pairs of divers into the water.", "A printed Plan of the Day and an aquanaut's own account of the routine, with an average dive of about 45 minutes", "M. S. Carpenter, chapter 26 of the Project Sealab Report"],
    team2: ["Team 2 logged some 98 hours 50 minutes of diving in 13 diving days.", "The team's own total for its ten men, given while reporting on one of the breathing rigs; the share per man is our division", "Arawak evaluation, Team 2, in the Project Sealab Report"],
    sorties: ["The teams averaged 1.05, 1.38 and 1.69 dives per man per day, lasting 41, 44 and 62 minutes.", "Averages for 10 men a team over 15 days; teams may not have counted sorties alike; the minutes per day are our product of the two.", "Bowen, Andersen and Promisel 1966, Table 4; Project Sealab Report, chapter 27"],
    support: ["Carpenter wrote that preparing, repairing and supplying took too much of the divers' time.", "His own account: the work of support was far out of proportion to the useful work done", "M. S. Carpenter, chapter 26 of the Project Sealab Report"],
    answer: ["The testers put the shortfall down to the difficulties of working in water, not to any direct effect of pressure or gas.", "Their judgement from tests, sortie reports and interviews; they call their data hardly conclusive", "Bowen, Andersen and Promisel 1966, pages 43 to 45"],
    gas: ["The main breathing set gave about an hour in the water, often less than the 70 minutes expected, and a dive was to use no more than two thirds of the supply.", "Endurance as the testers and the project report give it, and a written diving rule that allowed an exception in emergency", "Bowen, Andersen and Promisel 1966, page 3; Project Sealab Report, diving chapters and operating rules"],
    door: ["Getting ready on the main breathing set took 45 minutes on average and cleaning up another 30 to 40, and this sometimes kept divers from going out.", "Debriefing interviews and questionnaires after each team surfaced; recall, not timing", "Chapter 36 of the Project Sealab Report"],
    hose: ["Team 3 could refill its bottles inside the habitat, and spent considerably more time in the water than Teams 1 or 2.", "A line from the surface ship, installed for the third team only; the report's authors name it as an advantage and did not test it", "Chapters 26 and 27 of the Project Sealab Report"],
    heated: ["Three divers of Team 2 found that an electrically heated suit lengthened their dives significantly.", "The suit maker's account of what three divers found; no temperatures or oxygen use measured. The behaviour team found leaking fits limited its use.", "Heated wet suit chapter of the Project Sealab Report; chapter 36"],
    fear: ["Divers who reported more fear spent less time in the water.", "Mood checklists filled out every other day in the habitat by 28 men, set against daily diving time (correlation −0.50) and number of dives", "R. L. Helmreich, Prolonged Stress in Sealab II, report to the Office of Naval Research"],
    incidents: ["The records show at least six occasions when a diver was cut off from his gas, and one diver was carried upward by a free-flowing valve.", "Incident records and the divers' own accounts", "Bowen, Andersen and Promisel 1966, pages 39 to 42"],
    lake: ["The same eleven men took longer to bolt every one of four triangles in a lake than on dry land.", "Barehanded both times, in clear water at 70 °F, 15 or 20 feet down (the two reports differ); about 21 percent longer for all who took it; steering rose from about 125 to 144 seconds", "Bowen, Andersen and Promisel 1966, Figures 1 and 2; Project Sealab Report, Tables 27 and 28"],
    triangles: ["Each of four forms of a bolted steel triangle took longer to assemble from Sealab than on land or in the lake.", "Mean seconds over 7 to 21 trials in each cell (testers: 3 to 6 divers below); no margin of error is given", "Project Sealab Report, Table 27; Bowen, Andersen and Promisel 1966, Figure 1"],
    gloves: ["On land and in the lake the men bolted barehanded; on the bottom every man wore at least one glove, and the testers saw no sign that small temperature changes there mattered.", "Gloves from thin and skin-tight to three-finger diving gloves, with no systematic link between type and speed; bottom water 47 to 56 °F", "Bowen, Andersen and Promisel 1966, pages 3, 21 and 35"],
    cold: ["In colder water divers lose manual skill and can do worse at simple arithmetic.", "Bowen: dry land against water from 44 to 72 °F, hands bare. Davis and colleagues: 15 divers at 20 and 5 °C, manual dexterity 17 percent and arithmetic 13 percent worse in the colder. Abstracts only", "Bowen 1968, Human Factors; Davis, Baddeley and Hancock 1975, Undersea Biomedical Research"],
    depth: ["Divers on a helium mix in the open sea worked a screw-plate test 31.8 percent more slowly, and added 14.8 percent more slowly, at 200 feet than at 10.", "Eight divers; in a dry chamber at the pressure of 200 feet, speed was still impaired by 10 percent. Abstract only", "Baddeley and Flemming 1967, Ergonomics"],
    sums: ["In the habitat the divers got more multiplication sums right in two minutes than they had on land.", "The testers give 27.2 against 23.8 for 27 divers; the project report gives 27.8 against 24.3 over 66 and 55 tests, and calls the practice gain not statistically significant", "Bowen, Andersen and Promisel 1966, Table 3; Project Sealab Report, Table 29"],
    weeks: ["Every team spent more time in the water per day in its second week than in its first.", "Daily diving times of the three teams; no values are printed. The testers' five-day figures do not show it for every team.", "Chapter 36 of the Project Sealab Report; Bowen, Andersen and Promisel 1966, Table 4"],
    sleep: ["Almost all of the men had difficulty sleeping.", "Debriefing interviews; the effect on their work was not measured", "Chapter 36 of the Project Sealab Report"]
  },
  chapters: [
    { id: "jobs", h: "Seventeen jobs",
      ps: [
        "On Monday 20 September 1965 the plan of the day, 205 feet down off La Jolla, California, listed seventeen diving jobs: set up a light meter for glowing animals, check a current meter, rig the lamps, haul supplies. Ten men were to do them from a house on the seabed.",
        "One of them was Commander Scott Carpenter, an astronaut turned aquanaut. \"It often required ten hours to get five two-men teams in the water during the day,\" he wrote of the routine, \"even though the average duration of our dives was in the neighborhood of 45 minutes.\" {ev:plan}",
        "The point of the house was that its men stayed at the pressure of the depth, and so could go out day after day without decompressing each time. So why did they get less done than they hoped?"
      ],
      note: "Sealab II held three teams of ten for about 15 days each, from late August to October 1965. There were 28 men, because two served twice." },
    { id: "short", h: "Short days, slow jobs",
      ps: [
        "The project's report says man's ability to work at this depth was \"more than amply proved\". It also says that most of the divers were disappointed with how much they had accomplished.",
        "First, they were not out for long. Team 2, the one with the list, logged some 98 hours 50 minutes of diving in 13 diving days, about three quarters of an hour each per diving day. {ev:team2} Hugh Bowen and two colleagues tested the divers for the Office of Naval Research. Multiplying their averages gives that team an hour and Team 3 an hour and three quarters, but the project report's total hours suggest far less. {ev:sorties}",
        "\"Although we spent an unprecedented amount of time in the water,\" Carpenter wrote, \"the support activity presented a work load far out of proportion to the useful work done.\" {ev:support}",
        "Second, what they did outside went slowly. These testers, who set the men timed jobs to do, named as limits a short time at the work site, the diver's own slow motion and a constant need to watch for danger. They blamed the water, not the pressure or the gas. {ev:answer}"
      ],
      exhibit: { type: "table", title: "Time outside: the accounts disagree", head: ["Account", "Minutes per man per day"],
        rows: [
          ["Testers", "Team 1: 43; Team 2: 61; Team 3: 105"],
          ["Report: Team 2", "46 a diving day (ours)"],
          ["Report: all", "about 42 a day: 315 hours over 45 days and ten men (ours)"]
        ],
        caption: "All three rows are our arithmetic. Testers: dives per man per day times minutes per dive, from Table 4 of Bowen, Andersen and Promisel 1966. Team 2: 98 hours 50 minutes over ten men and 13 diving days, from the Project Sealab Report, p. 95. All: 210, 84 and 21 hours on the three breathing rigs, from the same report, p. 419. Its p. 95 also prints the 84 hours under Team 3; we read it as the total for all teams, since Team 3's average of three hose dives a man would otherwise make each dive nearly three hours long. Teams seem to have counted dives differently (chapter 27). No average here reaches the four hours a day that two aquanauts, W. H. Tolbert and G. B. Dowling, thought oceanography needed (p. 362); they wrote that even two were hard to get." } },
    { id: "gear", h: "An hour on your back",
      ps: [
        "The first suspect is the equipment. The main breathing set gave about an hour in the water, and often less than expected. The rules said to use no more than two thirds of it, except in emergency. {ev:gas}",
        "Outings on the main set also cost time at the single, crowded entry hatch. It took 45 minutes on average to get that set ready and 30 to 40 more to clean up, which the project's behaviour team says sometimes discouraged divers from going out at all. {ev:door}",
        "One difference between the teams was in the gear. The first two sent their empty bottles up to the surface to be filled. Team 3 had a line that refilled them inside the habitat. It made about 1.7 dives per man per day, against 1.1 and 1.4, averaging 62 minutes against 41 and 44, though teams may not have counted dives alike. {ev:sorties} The report says the hose let the team spend considerably more time in the water. {ev:hose}",
        "Nobody set this up as a test. Team 3 also came last, in water that had grown warmer and clearer, and a refill line explains more dives better than longer ones.",
        "Cold cut some dives short, by some men's account. Three in Team 2 said heated suits let them stay out much longer. {ev:heated}"
      ],
      verdict: ["Open", "Observed, not tested, this project: the gear and the doorway took time, and the one team with a refill line stayed out longest. Other things changed with it."] },
    { id: "fear", h: "Who went through the hatch",
      ps: [
        "Men with the same gear and hatch still did not go out equally. Injury, illness, faults and schedules played a part, but dives were also largely up to each man.",
        "There was reason to hesitate. A lost diver could not surface, and the hatch was the only way to safety. The records show at least six occasions when a diver was cut off from his gas. Once a valve ran free and carried a man by his own estimate 15 to 20 feet up before he fought his way down. {ev:incidents}",
        "Robert Helmreich, a psychologist on the project, had the divers fill out mood checklists before the dive and on the bottom. All 28 reported more fear underwater. Those who reported more of it spent less time in the water each day and made fewer dives. The correlation with diving time was −0.50, where 0 would mean no link and −1 a perfect one. {ev:fear} Age and diving experience showed no link.",
        "What could bias it: fear was what a man ticked about himself, the sample is 28, and a correlation cannot say which way it runs. Fear in one five-day spell did not predict diving in another. A man kept indoors by a headache or a scorpionfish sting might feel differently about the water for that reason. And teams differed: the third, with its refill hose, stayed out far longer than the others."
      ],
      verdict: ["Holds", "Measured here, as a correlation over 28 men: those who reported more fear spent less time outside. Which caused which is not shown."] },
    { id: "water", h: "The same bolts in a lake",
      ps: [
        "The minutes outside also bought less than they would have on land. To measure it, the testers had each man join three one-foot strips into a triangle with bolts, washers and nuts, in four versions that differed in bolt size and in whether any end fitted any other.",
        "Before judging the seabed, ask what water alone does. The men did the job on dry land and again in a lake in Florida, warm, shallow and clear for about 100 feet, barehanded both times. For the same eleven men the average time rose in the lake on all four versions; over everyone who took it, the testers put the rise at 21 percent. Times on a two-handed steering test rose too, from about 125 seconds to 144. {ev:lake}",
        "So part of the slowness seems to need no cold, dark or depth. A diver floats, the water resists every movement, and he has nothing to push against. The testers noted that a hammer could not be swung, and that turning a tool was hard without something to brace on.",
        "What could bias it: a small group, no margin of error, uneven practice, and some land trials run months after the lake. These are bench jobs, not a day's work."
      ],
      verdict: ["Holds", "Measured, this project, in a warm clear lake: bolting the triangle took longer in water than on land, barehanded both times. No margin of error is given."],
      exhibit: { type: "bars", title: "Bolting a triangle together", unit: "mean seconds; shorter is better", max: 159,
        rows: [
          ["1 · land, bare hands", 58.7], ["1 · lake, bare hands", 78.5], ["1 · seabed, gloved", 105.2],
          ["2 · land, bare hands", 83.1], ["2 · lake, bare hands", 97.3], ["2 · seabed, gloved", 110.7],
          ["3 · land, bare hands", 77.6], ["3 · lake, bare hands", 87.1], ["3 · seabed, gloved", 108.2],
          ["4 · land, bare hands", 85.9], ["4 · lake, bare hands", 103.3], ["4 · seabed, gloved", 159.0]
        ],
        caption: "1 and 2: any end fits; 3 and 4: ends fit one way. 1 and 3: large bolts; 2 and 4: small. All trials, not only the eleven men. The testers' own chart differs a little on land and lake and more on the seabed: about 101, 109, 113 and 134 seconds, from 3 to 6 divers, read by us. The report prints 37 percent for land to seabed, which is what the rise comes to as a share of the seabed time (our arithmetic).", source: "Project Sealab Report, Table 27" } },
    { id: "bottom", h: "What the bottom added",
      ps: [
        "At Sealab the same job was slower again. From the land time the rise is 58 percent on the report's means (76 to 121 seconds), and 49 percent by the testers' reckoning. Against the lake it is 23 percent for the testers, 32 on the report's means. {ev:triangles}",
        "Cold is the obvious suspect: the water was between 47 and 56 °F, about 8 to 13 °C. But much else changed with it. On the bottom every man who did the job wore at least one glove. Visibility ran from a few feet to 30, and some men bolted floating upside down to see the parts. There were also silt, scorpionfish, depth and danger.",
        "Thick gloves or thin made no clear difference, perhaps because warmer hands were also clumsier ones. The testers saw no sign that the small day-to-day changes in temperature mattered; that says nothing about 70 °F against 50. {ev:gloves}",
        "Elsewhere, Bowen set divers with bare hands in water from 44 to 72 °F and reported in 1968 that dexterity fell as the water cooled. Another experiment, with 15 divers, found it 17 percent worse at 5 °C than at 20. {ev:cold}",
        "Depth may also do it: Alan Baddeley and Nicholas Flemming put eight divers in the open sea on a helium mix, and a screw-plate test went 31.8 percent slower at 200 feet than at 10. {ev:depth}",
        "What could bias the Sealab figures: few divers did the test below, perhaps not those timed on land."
      ],
      verdict: ["Open", "No test in Sealab separated cold from gloves, murk, depth or fear. Tests elsewhere, read as abstracts, found that cold slows divers' hands, and one that depth does too."] },
    { id: "head", h: "Stupid things",
      ps: [
        "One diver wrote on his daily form, six days down: \"Today we completed only one out of 2 simple jobs.\" He had been doing \"some stupid things\", he said, and others felt the same. So were pressure and gas dulling their minds?",
        "The test was plain: multiply a two-digit number by one digit, as many times as possible in two minutes, on land before the dive and again in the habitat. The men did better below, getting about three more right. {ev:sums} The project report reads the gain as practice and warns that the test would have caught only a gross loss.",
        "The sums were done indoors, in the warm. The testers saw no reason why stepping outside should dull a mind the habitat had not, with nearly the same gas at nearly the same pressure. Elsewhere, divers at 200 feet added 14.8 percent more slowly than at 10, and 10 percent more slowly even in a dry chamber. {ev:depth} In cold water, arithmetic was 13 percent worse. {ev:cold}",
        "The project's behaviour team named stress, the load of details, unpractised routines and lost sleep, and tested none of them against the mistakes men reported."
      ],
      verdict: ["Not found", "No loss in multiplication sums done inside the habitat. Tests elsewhere, read as abstracts, found poorer addition, at about the same depth and in cold water."] },
    { id: "untried", h: "Left untried",
      ps: [
        "A bigger hatch and fewer chores were not tried. Practice may help: the report says every team stayed out longer in its second week, {ev:weeks} and the testers credited familiarity, though their five-day figures show an early rise only for Team 2. Almost all the men slept badly, and nobody measured what that cost. {ev:sleep}"
      ] },
    { id: "settle", h: "What would settle it",
      ps: [
        "We would want the same divers doing the same jobs on land, in warm shallow water, in cold shallow water, in a chamber and on the bottom, gloved alike and in like visibility, often enough to put a margin on each. Then cold and depth might each be given a share. For the short day, we would want teams alike in all but one thing, the hatch or the gas supply, with every minute logged.",
        "What is known is that men lived at 205 feet for a fortnight and worked there, that the more fearful went out less, and that water alone slows hands. What is not known is how much of the rest was cold, gloves, murk or fear, and how much more time a better house would have bought."
      ],
      exhibit: { type: "table", title: "The ideas, one by one", head: ["Idea", "Verdict", "Scope and evidence"],
        rows: [
          ["The gear and the doorway cut the day short", "Open", "Observed, not tested, this project: the gear and the doorway took time, and the one team with a refill line stayed out longest. Other things changed with it."],
          ["The more fearful went out less", "Holds", "Measured here, as a correlation over 28 men: those who reported more fear spent less time outside. Which caused which is not shown."],
          ["Water itself slows the hands", "Holds", "Measured, this project, in a warm clear lake: bolting the triangle took longer in water than on land, barehanded both times. No margin of error is given."],
          ["Cold slows them further on the bottom", "Open", "No test in Sealab separated cold from gloves, murk, depth or fear. Tests elsewhere, read as abstracts, found that cold slows divers' hands, and one that depth does too."],
          ["Pressure and gas dull the mind", "Not found", "No loss in multiplication sums done inside the habitat. Tests elsewhere, read as abstracts, found poorer addition, at about the same depth and in cold water."]
        ],
        caption: "Our summary of the studies cited below, not a table from any one of them." } }
  ],
  follow: {
    atlas: [["organizations.html?id=navy", "The US Navy"], ["missions.html?id=conshelf-two", "Conshelf Two, Cousteau's village on a Red Sea reef, 1963"], ["vessels.html?id=aquarius", "Aquarius Reef Base, an underwater laboratory in use off Florida"]],
    science: [],
    data: []
  },
  sources: [
    ["Bowen, Andersen and Promisel 1966, Studies of Divers' Performance during the Sealab II Project, report to the Office of Naval Research (archive copy)", "http://web.archive.org/web/20251207002658/https://apps.dtic.mil/sti/tr/pdf/AD0630518.pdf"],
    ["Pauli and Clapper (eds) 1967, Project Sealab Report, Office of Naval Research", "https://archive.org/details/projectsealabrep00paul"],
    ["Helmreich, Prolonged Stress in Sealab II, University of Texas technical report (archive copy)", "https://web.archive.org/web/20240714181513/https://apps.dtic.mil/sti/pdfs/AD0651974.pdf"],
    ["Bowen 1968, Human Factors: divers and cold (abstract, read in the OpenAlex index)", "https://pubmed.ncbi.nlm.nih.gov/5717310/"],
    ["Davis, Baddeley and Hancock 1975, Undersea Biomedical Research: divers and cold (abstract)", "https://pubmed.ncbi.nlm.nih.gov/15622739/"],
    ["Baddeley and Flemming 1967, Ergonomics: divers on helium at depth (abstract, read in the OpenAlex index)", "https://pubmed.ncbi.nlm.nih.gov/6077519/"]
  ]
};
