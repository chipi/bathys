# Review: the story "Two ships, one dig"

This is the independent review of the story's science and form, dated 25 December 2026. Of 83 rows in its full table,
82 carry a mark: 60 supported, 18 overstated, 2 unsupported and 2 wrong. It recommends withdrawing the story and making
it a feature article with an Atlas entry for the site. The owner then made the material a feature article. The review
describes the story as it stood.

Independent review, 25 December 2026. No repository file was changed.

**Verdict.** Science: not publishable as it stands. The frame (two wrecks) holds and the translations are sound; several sentences do not, and the page wrongly says it has been reviewed. Form: recommend withdrawing it as a story and making it a feature article.

Marks: **S** supported, **O** overstated, **U** unsupported, **W** wrong.

How sources were read. Long 1987: the text of all 28 pages (9 to 36) from Persée's page views, and the image of fig. 16. Benoit 1954: Persée page views pp. 35-36, 38, 42, 44-45 and some others, mostly through a summarising fetch tool with short verbatim quotes. Atlas PALM Grand Congloué 1 and 2: full page (2) and summary (1). Pomey, ADLFI notice "Dendrochronologie et dendromorphologie des épaves antiques de Méditerranée" (online 2023, <https://journals.openedition.org/adlfi/135381>): short quotes through the fetch tool.

## Rows that are not S, with replacements

| # | Mark | Statement | Why, in the source's words | Replacement |
|---|---|---|---|---|
| A | W | The page footer says "reviewed by an independent scientific reviewer" | The story file has no `reviewed: false`; `story.js` then prints that sentence and drops "a draft". Seen on the screenshot | Add `reviewed: false` now |
| B | W | "When the site was opened again in 1991 and 1992 to sample timber, the remains had decayed, and the fragments of the two ships could not be told apart." | PALM says so (1991-92, "dégradation"). Pomey, who reports the sampling, gives 1-18 August 1994 and another cause: "nous n'avons pu que constater la disparition de ces deux épaves victimes d'un pillage endémique". Nearly 100 fragments were recovered. The story prints neither the looting nor the conflict | "Timber was sought again in the 1990s (1991-92 by one account, 1994 by another). The archaeologist Patrice Pomey found both wrecks gone, victims of repeated looting. Of nearly a hundred fragments recovered, which ship each came from is uncertain." |
| C | O | Evidence `wood`: "could not be divided between the two wrecks"; verdict and scorecard "could not be divided" | Pomey: membership of one or other wreck "est incertaine"; dendrochronology with shape may "at best" group them in two sets | Claim: "Timber recovered in the 1990s has not been securely divided between the two wrecks." Verdict: "Open. Timbers were sampled here, after looting, and have not been securely divided between the two ships." Add Pomey to `sources` |
| D | O | "The divers worked from Jacques-Yves Cousteau's ship Calypso" (and link text "the ship the dig was worked from") | PALM: "Une infrastructure, installée sur l'îlot, sert de base ... La Calypso sert aussi parfois de base flottante." Long says the Calypso was the floating base. Sources differ | "The divers worked from a base on the islet and from Jacques-Yves Cousteau's ship Calypso," / "Calypso, one of the dig's bases" |
| E | U | "A folded ship and two ships predict different things on the seabed ... Two ships should leave, somewhere, a patch of one without the other." | No source frames the 1980 work so. One ship carrying two cargoes in two places would also leave such patches: the logbook's own answer on 6 May 1953 was "emplacements différents des cargaisons" | "Separate patches alone would not settle it, since one ship can stow two loads apart. What would count is older cargo lying with timbers of its own." |
| F | O | Verdict: "Holds. Measured at this site, by quick soundings ... Older and later material lay partly in separate places." | The consensus is fair; this scope is not what carries it. Long argues from the logbook, the hull timbers, the dates, and then the soundings ("confirmèrent s'il en était besoin") | "Holds. Read from this dig's logbook and 1980 soundings by one author, with dates from types found elsewhere. Older cargo lies with hull timbers below and apart from the later." (and the scorecard row) |
| G | O | Table row "Tableware: ... About 15 of another black glaze (Campanian B)" for the later group | Long p. 14 and PALM also list about 40 pieces of common pottery "étroitement associées aux amphores Dressel 1 A", plus Campanian C, relief bowls, fine beakers. The row reads as 7,000 against 15 for all tableware | "About 15 black-glazed (Campanian B), about 40 plain pots and dishes, a few others" |
| H | O | Verdict: "The main jars and tableware fall into two groups" | The later group has no large tableware lot | "The jars and pottery fall into two groups about a century apart, which a single voyage does not easily explain." (and scorecard) |
| I | O | Caption: "some that fit neither date" | Long's third series is "sans grande précision chronologique": not datable, not misfitting | "and some that cannot be dated closely" |
| J | O | "The later one is 1,200 to 1,500 Roman wine jars" | One of several counts: Benoit 1954 has 1,700 Sestius jars (p. 42), PALM "plus d'un millier" | "By Long's count the later one is 1,200 to 1,500 Roman wine jars" |
| K | O | "Under water, on a steep slope, the same order could also mean an upper deck come to rest on a lower hold." | No source ties this to the slope. Cargo stowed in layers gives the same order | "In a single wreck it can also mean one ship's cargo stowed in levels, with an upper deck come to rest on a lower hold." |
| L | O | "The wood itself says otherwise." | Contradicts the verdict "Weakened", and Dumas reported a large deck area with no sheathing (below) | "A later sketch points the other way." |
| M | O | "Frames, a doubled skin and a sheet of lead make the outside of a hull" | This is Long's inference ("rend indubitable leur appartenance à un fond de carène"). Cousteau in 1954, quoted by Long p. 23, held that hull **and decks** were sheathed in lead | "Long argues that frames, a doubled skin and lead sheet belong to the bottom of a hull, the part that keeps out the sea and its shipworms. Cousteau had thought decks were sheathed too." |
| N | O | "Benoit's report of 1961 said exactly that: the wood was a fallen side" | Benoit: "Une partie du bordé (à bâbord ?), reconnue en 1954 vers le milieu du gisement" | "Benoit's report of 1961 said as much of the part found in 1954: a fallen side, once mistaken for the deck." |
| O | O | "notes by people who found the structure hard to understand" | Long: "il est vraisemblable que les plongeurs éprouvaient des difficultés" | "notes by people who, Long suggests, found the structure hard to understand" |
| P | O | Evidence `one`: "set Rhodian stamps dated 220 to 180 BC against later pottery and a carbon date from the wood" | Benoit moved the Rhodian date later to suit the pottery; the carbon date (terminus ante quem 228 BC) shows the wood's age, not the wreck's | "The 1961 report, which moved the Rhodian stamps' date of 220 to 180 BC later to suit other pottery, and took a carbon date to mean the ship was already old" |
| Q | U | "The dating of black-glazed pottery and of Dressel jars was refined at other sites, and three later authors returned to two wrecks" | Long note 11 says only that many works "permet aujourd'hui d'affiner davantage les datations". Nothing says where, or that this moved the three | "Later work went against the compromise. These wares are now dated more closely, and three later authors returned to two wrecks," |
| R | O | "We found no test of any of these." | The 1952 idea (Sestius jars taken on at a later call) is what the dating chapter tests: a century cannot lie between two calls | "The dates tell against the second; we found no test of the others." |
| S | O | Dates-table caption: "Dates given to the site as one wreck" | Long p. 15: "des dates assignées au gisement" | "Dates given to the deposit, mostly by writers who took it for one wreck, as listed in the notes of Long 1987; ..." |
| T | O | Dek: "the Calypso's divers emptied what was published as one ancient ship ... which piece of wood belonged to which ship cannot." | Remains were still there in 1961 and 1980. Long does assign some timber groups | "the Calypso's divers dug what was published as one ancient ship ... which ship much of the wood belonged to cannot." |

## Full table

| # | Statement | Mark | Basis |
|---|---|---|---|
| 1 | Title | S | |
| 2 | Question | S | Long p. 16 |
| 3 | Dek: 1952-57, now two, a century apart, one on the other, clue in the logbook | O (row T) | PALM; Long p. 34 ("au moins partielle") |
| 4 | 5 March 1953, Benoit, Director of Antiquities, the entry | S | Long p. 23 (F.B.) |
| 5 | Translation "Under what we took for the keel, a layer of amphorae: 2 wrecks or a folded wreck? the question gets complicated" | S | "Sous ce que l'on prenait pour la quille, couche d'amphores : 2 épaves ou épave repliée ? la question se complique." |
| 6 | Calypso as base | O (D) | |
| 7 | 32 to 45 m; air-driven suction pipe; wine jars, tableware, fallen rock | S | Long p. 9; PALM. Benoit 1954 gives 36-45 m |
| 8 | Benoit did not dive; most divers knew little about excavation | S | Long p. 9 |
| 9 | "first large dig of its kind"; published answer one ship; read today as two | S | Long p. 9 (his judgement); PALM |
| 10 | Amphora description; two main sorts | S | |
| 11 | About 30 Rhodian, over 400 Greco-Italic, about 7,000 black-glazed | S | Long p. 11 |
| 12 | 1,200 to 1,500 Dressel 1A, most stamped SES | O (J) | |
| 13 | Near 200 BC and near 100 BC | S | Long p. 11 |
| 14 | One old jar against two cargoes | S | Reasoning |
| 15 | Thévenot and Will first to argue two wrecks in print | S | Long p. 10, note 3 |
| 16 | October 1952: Roman above, older rounder below | S | 19 Oct: "toupies" |
| 17 | On land two periods; under water deck and hold | O (K) | |
| 18 | Table: main jars, other jars | S | Long pp. 11, 14 |
| 19 | Table: tableware | O (G) | |
| 20 | Table: stamps; Long's dates 210-180, 110-70 | S | pp. 11, 34 |
| 21 | Caption: "fit neither date" | O (I) | |
| 22 | Caption: Benoit 1954, 1,700 Sestius jars whole or broken | S | p. 42: "1700 amphores entières ou brisées" |
| 23 | For most of the site the groups were separated by wood | S | p. 16: "pour la majeure partie du gisement" |
| 24 | Cousteau drew it and wrote "plank" | S | p. 20: "Planche" |
| 25 | 6 May two wrecks allowed; 11 May one wreck, two decks close | S | p. 25. The 6 May entry also gives a one-ship way out, which the story omits |
| 26 | Benoit 1954 rejects two ships from the cargo's position | S | Benoit p. 36: Italic jars on deck |
| 27 | Cousteau: main deck collapsing into the Greek jars | S | Long p. 23, Cousteau's English |
| 28 | 20 October 1954 sketch, order of layers; frames | S | p. 30 and fig. 16, seen |
| 29 | "The wood itself says otherwise" | O (L) | |
| 30 | Frames, skin and lead make a hull's outside | O (M) | |
| 31 | 30 October: frame between, "there would be two wrecks?!!" | S | p. 32: "varangue de quille (?) ... il y aurait deux épaves ?!!" |
| 32 | Bias: one scholar; a hull can fold | S | |
| 33 | "people who found the structure hard to understand" | O (O) | |
| 34 | Benoit 1961 said the wood was a fallen side | O (N) | |
| 35 | Verdict deck: Weakened | S | Word fair. Scope should add Dumas's counter-observation |
| 36 | Logbook table: six rows | S | Each checked. "Kientzy croit à deux épaves" |
| 37 | Its caption | S | |
| 38 | One ship needs one date; 230 to 130 BC, 1954-61 | S | p. 15 |
| 39 | Benoit 1954: 200-175 for the whole load | S | pp. 36, 38 |
| 40 | Sestius with star or palm at Cosa, not before 130 BC | S | p. 44 |
| 41 | Two men, father or grandfather | S | p. 45: "son fils ou son petit-fils" |
| 42 | Final 150-130; Rhodian 220-180 | S | Long p. 16 |
| 43 | Side by side, no sterile layer, transitions | S | p. 15 |
| 44 | 1957: "no scientific basis" (translation) | S | "ne reposent sur aucune donnée scientifique". Long p. 10 also shows Benoit in 1957 still asking "superposition de deux épaves ?"; worth a clause |
| 45 | Wares refined at other sites; three authors | U (Q) | |
| 46 | Long's figures keep them a century apart | S | |
| 47 | Bias: type dates move; far-apart jars do not prove two ships | S | |
| 48 | Verdict dates: Weakened | O (H) | Word fair; scope wording |
| 49 | Dates table: eight rows | S | Notes 29-36, all eight match |
| 50 | Its title and caption | O (S) | |
| 51 | Folded versus two ships prediction | U (E) | |
| 52 | 1980, state service, research ship, rapid soundings | S | p. 34; PALM "sous la direction de Luc Long" |
| 53 | North-east 40-42 m; no Dressel 1; 12 m south-west almost all Dressel 1 | S | p. 34. Add that hull lead lay with the Dressel 1 |
| 54 | Two more timber groups | S | "échantillonnage identique" means same timber dimensions; the upper group lay among Dressel 1: say so |
| 55 | Soundings and logbook are why it is listed as two wrecks | S | PALM |
| 56 | Bias: emptied, funnels, dynamite, 1961, quick, same author; study not found | S | pp. 9, 32, 34 |
| 57 | 1991-92 sampling, decay, not told apart | W (B) | |
| 58 | Keel, frames and planks raised; ship still hard to say | S | PALM |
| 59 | Verdict two ships: Holds | O (F) | |
| 60 | Verdict timbers: Open | O (C) | |
| 61 | Dumas: funnels and vague trenches led to confusion | S | p. 36 |
| 62 | 1952: later port of call | S | 25 Sept: "à une escale en Italie du Nord" |
| 63 | Lamboglia: late dishes from another boat | S | p. 14, note 23 (Campanian C) |
| 64 | "no test of any of these" | O (R) | |
| 65 | Closed to diving; 2010-11 several hundred; Frioul, Niolon; museums | S | PALM (about 100 + 200 + 100) |
| 66 | Missing three-dimensional plan; none can now be made | S | Reasoning |
| 67 | A fuller account might move pieces | S | Hedged. "left from 1980 and after" is unclear English |
| 68 | Known and unknown | S | |
| 69 | Dumas's wide trench | S | p. 36; he wanted small soundings first |
| 70 | Scorecard rows 1-4 | Same strings as the verdict lines (rows 2-4 inherit C, F, H) | Checked by eye |
| 71 | Evidence `log` | S | |
| 72 | Evidence `sorted` | S | |
| 73 | Evidence `layers` (69 of 113 diving days) | S | p. 16 note 43 |
| 74 | Evidence `hull` | S | |
| 75 | Evidence `deck` | S | |
| 76 | Evidence `one` | O (P) | |
| 77 | Evidence `soundings` | S | |
| 78 | Evidence `wood` | O (C) | |
| 79 | Margin note: translations are ours | S | |
| 80 | Follow link Calypso | O (D) | Opens the Calypso entry; the entry does not mention this dig |
| 81 | Follow link Cousteau's team | S | Opens the right entry |
| 82 | Three source labels and addresses | S | HAL address served a bot check to me; Persée has the same article: <https://www.persee.fr/doc/galia_0016-4119_1954_num_12_1_1361> |
| 83 | Footer "reviewed by an independent scientific reviewer" | W (A) | |

## Missing from the literature as told

1. **Dumas's counter-observation**, in the same Long extracts (p. 29, end of June 1953): "Une vaste partie du pont ou entrepont, sans trace de doublage bien sûr, recouvre plusieurs couches d'amphores gréco-italiques." A deck-like area with no sheathing over the older jars is the strongest thing against the hull reading, and the story does not have it. Suggested for "What could bias this": "Frédéric Dumas also described a wide deck, unsheathed, over the older jars, which Long's reading does not remove."
2. Dumas, not only Benoit in 1961, read the sheathed wood as a folded piece of hull ("un morceau de coque plié", June 1953).
3. The looting (row B).
4. The keel: the opening turns on "what we took for the keel" and never says what it was. On 27-28 April 1953 the logbook re-read that squared timber as deck; Benoit in 1965 (quoted, p. 29) said the same.

## Source pack errors

- "228 BC ... a lower bound": Long quotes "terminus ante quem de 228", a latest date for the wood.
- "No search turned up a later challenge": I also found no published defence of one ship after 1987. But the pack misses Pomey's ADLFI notice, which changes the timber story, and Olmer and others, "Histoire d'épave" (on the Grand Congloué 2 cargo, 2015 by a search result), which says it contests some earlier hypotheses and which I could not open (403). Search them before publishing.

## Translations

All logbook translations match the French as Long prints it (rows 5, 24, 25, 31, 36, 44, 62). Dumas and Lamboglia are fair paraphrases. No mistranslation found.

## Exhibits

- Heap table: right idea; fix the tableware row and caption (G, I). Stacks readably at 390 px.
- Logbook table: honest, the best exhibit. It could add 6 May, which the paragraph leans on.
- Dates table: accurate, but eight dates for a point made in one sentence. It is the weakest.
- Missing: the one picture the argument needs, the 20 October 1954 section redrawn (Sestius jars, frames, two planks, lead, older jars), and a plan of the 1980 zones with distances and depths. Today the page asks the reader to hold both in their head.
- Scorecard: at 390 px the idea column wraps to two or three words a line. Readable, not good.

## Picture brief: what it would teach that is not true

- A neat three-layer sandwich across the whole heap. The superposition is "at least partial", parts are mixed, and in May 1953 the Sestius jars lay by the rock with no Greek jars under or over them. Show the layers in one place and jumble elsewhere; say so in the caption.
- "Planking sheathed in lead": the lead must be on the **underside**, with frames on top, or the picture shows a deck.
- The suction pipe rising to the ship, with no base on the islet: sources differ (D). Show the islet base too, or caption it.
- "Rounder jars": Greco-Italic jars are top-shaped with a pointed foot (the logbook's "toupies"), not round pots.
- A schematic section of "summer 1953" that already shows two clean cargoes shows what the team did not then see clearly. The caption should say it is the present reading.

## Part B: form

**1. Gate.**

| Condition | Met? |
|---|---|
| One question of cause or measure, open or surprising | Narrowly. Settled since the 1980s; the surprise is modest |
| Three to five named ideas | On paper. The question asks **how** they were misled; ideas 1-3 ask **whether** there were two ships; idea 4 (which timber is whose) answers neither |
| Two tested here with a result, one open | Generously. The re-reading and the soundings are two methods but one author, one paper, one conclusion, and the soundings alone do not separate one ship from two (E). I count one investigation with two lines of evidence. The "open" idea was tested and failed, which is not the runbook's "Open" |
| At most one test chapter prints another article's result | Yes, none |
| No article asks the question | Yes |
| At most a fifth of facts shared | Yes: 0 of roughly 60. Counted by searching `articles-data.js`, `science-article-data.js` and `science-articles/*.js` for Grand Congloué, Cousteau and Calypso: no article has them. The nearest is therefore none |

The runbook says that when the gate is met only on a generous count, the writer stops after the pack and leaves it to the owner. The pack says "narrowly" and the story was written anyway. That decision is the owner's and is still to be taken.

**2. Chapters.** Keel, cargoes, deck, dates, return do follow one another, better than a list. "Back to the reef" is the weakest: its opening logic is not sound (E), it carries two ideas (the runbook's "one idea to a chapter"), and it ends on timber rather than on the question. "Ideas nobody tested" is a list, and one item in it is a remark on method, not an idea.

**3. Read.** The first chapter is very good: a date, a person, a puzzled line. It is followable to the deck chapter. It drags in the dates chapter, a run of figures and authors. A twelve-year-old meets Campanian A and B, Greco-Italic, Dressel 1A, mortised, doubling, sheathing, frames and funnels, mostly unexplained. The central picture, what lay on what, is never made visible. "What misled its readers" in the dek does not say which readers.

**4. Exhibits.** Honest apart from the tableware row. Three tables and no drawing for an argument about position. See above.

**5. Evidence markers.** They say that almost everything is Long, which is right and useful. They do not say "as quoted" for Cousteau's and Thévenot's words, give no page numbers, and no marker covers the Cosa stamp, Benoit 1954's rejection, the three later authors or the dates table. No marker for Dumas. A sceptic needs the pages: Long 16, 20, 25, 30, 32, 34.

**6. Series.** Yes in shape: scene, chapters, verdicts, scorecard, same voice. No in kind: the murre story asks a question whose links are still partly untested; this one tells how a known answer was once missed. It has no chart and no picture yet.

**7. Recommendation: withdraw it as a story and make it a feature article** on the Grand Congloué dig, with an Atlas entry for the site. The answer has stood for forty years, both site tests are one man's one paper, and the good material (the logbook, Benoit's doubt in private and certainty in print, the deck that was a hull, the looted remains) is narrative, which a feature article holds well without forcing verdict words onto a historiography. Most of the text can be carried over after the corrections above. If the owner keeps it as a story instead, the conditions are: rows A to F fixed, the question changed to match the ideas, the timber idea moved to "What would settle it", and a section drawing added.

## Counts by mark

Of the 83 rows in the full table, row 70 (the scorecard string check) carries no mark. 82 marked: **S 60, O 18, U 2, W 2.** Some findings cover two rows, so the list at the top has 20 entries (A to T).

## Could not check

- Benoit 1961, Benoit 1957 and 1965, Cousteau 1954, Dumas, Lamboglia, Will, Thévenot, Grace, Roman, Morel, Stöckli: only as Long quotes or lists them.
- The logbook itself. Long's figures other than fig. 16.
- Benoit 1954 in full: selected pages, mostly as short quotes through a summarising tool; HAL copy not opened (bot check, not bypassed).
- Persée's PDF of Long (bot check, not bypassed); page text used instead.
- Olmer and others on the Grand Congloué 2 cargo; the 2019 residue paper (403; search summary only); the culture ministry's page (loads empty; search summary only); the full 1991-94 timber study.
- Whether PALM's 1991-92 and Pomey's 1994 are two campaigns or one date error.
- A claimed third and fourth wreck at the islet (one search summary, unverified).
- Keyboard and evidence-drawer behaviour, screen readers, light theme.
