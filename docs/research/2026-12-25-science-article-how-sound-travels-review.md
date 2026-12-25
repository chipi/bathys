# Scientific review: the science article "How sound travels in the sea"

An independent review, statement by statement, of the draft written by an agent from the recipe, against its [source pack](2026-12-25-science-article-how-sound-travels.md) and primary pages. 25 December 2026. Verdict as written: not publishable as it was (41 supported, 6 overstated, 1 unsupported, 3 wrong); the reviewer recomputed the profile's 18 points and the absorption distances and found them right. Every replacement to the text was then applied. Its faults in the briefs for pictures and the diagram stand until those are made, and the omissions it lists are not yet written.

> Independent review of the draft, statement by statement, against its source pack and primary pages. 25 December 2026. Verdict as written: not publishable yet. The numbers hold; two sentences are wrong, several claim more than the source, and the pictures and the profile diagram are not made.

## 1. Everything that is not SUPPORTED

| Where | Sentence | Mark | Why and source | Replacement |
|---|---|---|---|---|
| Part 5 | "Others listen: several hydrophones... can together place a calling whale..." | wrong | It follows "Some animals use the same trick", so "Others" reads as other animals with hydrophones. NOAA Ocean Service describes devices people use. | "People can also just listen: several hydrophones, which are underwater microphones, can together place a calling whale without making any sound." |
| Part 4 | "This layer has its own science article, 'The deep sound channel'." | wrong | `science-data.js` has `deep-sound-channel` as `state: "planned"`. No such article exists. | "A science article still to come, 'The deep sound channel', takes up this layer." (or cut until written) |
| Table, Heard Island, "How it is known" | "A planned test with a powerful source" | wrong | This does not say how the reach is known. UW HIFT page: signals "detected throughout the world's oceans" on portable and ship-towed hydrophones. | "Heard on hydrophones set out for the test" |
| Short 3 | "Low, deep notes lose the least on the way" | overstated | Low notes lose least to absorption. Spreading, floor and surface also take sound (Raick, Liège; the pack says not to claim this everywhere). | "Low, deep notes lose the least to the water itself" |
| Part 2 | "Warmer, saltier or deeper water carries sound faster." | overstated | DOSITS: speed rises with temperature, salinity and pressure, each alone. The next paragraph and the profile show deeper water carrying sound slower down to 950 m. | "Warmth, salt and pressure each make sound go faster." |
| Part 4 | "A wave that strays upwards into warmer water is turned back, and so is one that strays down..." | overstated | Only sound travelling at a shallow enough angle is turned back; steeper sound leaves the layer and reaches surface or floor (Snell's law; Webb speaks of waves "tending" to bend back). | "Sound that strays only gently upwards into warmer water is turned back, and so is sound that strays gently down." |
| Part 5 | "GEBCO, which gives the Globe its depths" | overstated | Glossary and `sources.html` data: depths come from GEBCO "and, in European and nearby seas, EMODnet". | "GEBCO, which gives the Globe most of its depths" |
| Part 7 | "A study in 2008 reported that low-pitched sounds were already being absorbed over 12 percent less" | overstated | Hester abstract (Crossref): a pH change of about -0.12 is "resulting in frequency dependant decreases in sound absorption... exceeding 12%", below about 10 kHz. It is a calculation from chemistry, not a measurement, and the baseline (before the CO2 rise) is missing. | "A 2008 study calculated that the sea already absorbs over 12 percent less low-pitched sound than before the rise in carbon dioxide, and expected a noisier ocean..." |
| Part 7 | "A modelling study of three places in 2010 found that acidity alone would change the background noise very little..." | overstated | Abstract: "for years 1960 and 2250... less than 0.21 dB". The span is missing, and so is the reason the two studies differ. | "A 2010 computer model, which also followed how sound moves and bounces, compared 1960 with 2250 at three places and found background noise changing by about a fifth of a decibel at most." |
| Part 7 | "Much is also simply not measured." | unsupported | No source says this. DOSITS says speed "varies... from place to place, season to season, morning to evening, and with water depth". | "Speed also changes with season, time of day, place and depth, so any one figure is only a sample of a moving sea." (delete the two old sentences) |

## 2. Statement by statement

S supported, O overstated, U unsupported, W wrong.

| ID | Statement | Mark | Basis |
|---|---|---|---|
| Line | Pressure wave; fast; low pitch very far | S | Webb; DOSITS; absorption recomputed |
| Sh1 | Light fades, sound goes far | S | SB81; HIFT |
| Sh2 | More than four times as fast as in air | S | DOSITS 1500 and 340 (ratio 4.4) |
| Sh3 | Low notes lose least; people and some whales use echoes | O | above; echoes: TON20, NOAA |
| P1a | Wave of pressure; squeeze passed on; 1,500 and 340 m/s | S | Webb, DOSITS, NOAA OE |
| P1b | 1 percent of blue light at 250 m; red sooner | S | SB81 K = 0.0185 per m at 475 nm gives 249 m (value from the pack and the openers review; PDF not re-read) |
| P1c | Loud low sound picked up hundreds of km and farther | S | SIR07, HIFT |
| P2a | Three things: temperature, salt, pressure | S | DOSITS |
| P2b | Warmer, saltier or deeper carries faster | O | above |
| P2c | Mackenzie 1981 takes T, S, depth | S | transcription; coefficients match the standard form |
| P2d | Per degree nearly 4; per g/kg a little over 1; per km about 16 | S | recomputed: 3.56 to 3.6; 1.24; 16.3 to 16.5 |
| P2e | Cooling slows, pressure speeds | S | DOSITS, Webb |
| P2f | South Atlantic: 1,515, 1,480 near 950 m, 1,524 at 4,000 m | S | recomputed from WOA23, see section 3 |
| P3a | Energy to heat is absorption | S | Liège |
| P3b | Water, magnesium salts, boric acid; rises steeply with pitch | S | MAC20 |
| P3c | Half energy: 3,000 km, 50 km, 3 km, under 100 m | S | recomputed: 2,990 km; 49 km; 3.05 km; 88 m |
| P3d | Spreading, surface, floor; low notes the long travellers in open ocean | S | Liège; computed |
| P4a | Not straight; bends to the slower side | S | standard wavefront account of refraction; correct |
| P4b | Slowest layer can hold sound | S | NOAA OE, Webb |
| P4c | Strays up or down is turned back | O | above |
| P4d | Has its own science article | W | above |
| Q | Nieukirk quotation | S | page opened: "Sound waves bend, or refract, towards the area of minimum sound speed." Word for word |
| P5a | Pulse, halve, multiply; 4,000 m a little over 5 s | S | NOAA; 5.33 s |
| P5b | 1 percent is about 40 m; survey ships measure speed | S | computed; NOAA OE multibeam |
| P5c | GEBCO joins soundings with satellite estimates | S | GEBCO FAQ and grid pages (it also interpolates) |
| P5d | GEBCO gives the Globe its depths | O | above |
| P5e | Sperm whale tag, echoes to 144 m | S | abstract: "organisms detected up to 144 m ahead" (one recording of three tagged whales) |
| P5f | "Others listen..." | W | above |
| T1 | Charges off Perth 1960; 19,820 km; Bermuda | S | UW HIFT page; single source |
| T2 name, place, reach | 57 Hz hum, Heard Island 1991, oceans around the world | S | BOW94 abstract: "centered on 57 Hz", 175 m; UW page |
| T2 method | "A planned test with a powerful source" | W | above |
| T3 | Blue whales, W Antarctic Peninsula, 2007, 200 km, moored | S | abstract: "Blue whales were located up to a range of 200 km"; "bottom-moored hydrophones" |
| T4 | Sperm whale clicks, 144 m, recorder on nose | S | abstract. "Where" is missing: add the place or say "place not given here" |
| Tn | Not one kind of number; echo goes out and back | S | |
| P7a | Travel time says something about temperature; 1996 to 2006, eastern North Pacific | S | UW page: "seasonal and interannual temperature variations" |
| P7b | CO2 acidifies and lowers boric acid absorption; argued | S | HES08, JC10 abstracts; recomputed direction |
| P7c | 2008, 12 percent | O | above |
| P7d | 2010, a fifth of a decibel | O | above |
| P7e | Much is not measured | U | above |
| P7f | Speed changes with season, place, depth | S | DOSITS |
| R-alt, R-K1, R-K2, R-K3, R-cap | reach figure text | S (5) | consistent with the computed absorption; caption rightly names spreading and boundaries |
| E-alt, E-K1, E-K2, E-K3, E-K4, E-cap | echo figure text | S (6) | NOAA; but see the brief, section 3 |

There is no "See it now" box, which is right: Bathys measures none of this.

## 3. Numbers recomputed

- Profile: WOA23 one-degree annual (decav) CSV files from NCEI, cell 35.5 S, 20.5 W. Temperature and salinity match the pack; Mackenzie gives 0 m 1,514.9; 950 m 1,480.3; 4,000 m 1,523.8. All 18 listed speeds agree to 0.1 m/s. The minimum over all 87 levels is at 950 m; 850 to 1,050 m are within about 0.2 m/s of it, so "about 950 m" is right. The shape (fast warm surface, minimum in cold fresher intermediate water, rise with pressure) is right for a subtropical South Atlantic site. 4,000 m is the deepest level with data in that cell.
- Absorption (Ainslie and McColm, 10 C, S 35, depth 0, pH 8): 0.00101, 0.0613, 0.987, 34.3 dB/km at 0.1, 1, 10, 100 kHz; 3 dB after 2,990 km, 49 km, 3.05 km, 88 m. Francois and Garrison agrees within 3 percent. "Travels X km" was taken to mean: the path length after which absorption alone has removed half the energy (3 dB), with no spreading or boundaries, in water held at near-surface conditions. It is not a hearing range, and the article says so. At 100 Hz the figure depends on pH (about 2,750 km at pH 8.1) and sits at the lower limit of the simplified formula.

## 4. Pictures and diagram

- Profile diagram: not drawn (`FIG` has no `profile`, so the page says "A picture goes here"). Numbers are right. The two labels suggest one cause acts at a time: use "cooling wins: slower" above the minimum and "pressure wins: faster" below. Mark the minimum as broad. Terms of redistribution of WOA23 are still unread.
- Opening picture brief: a whale emits concentric arcs and "some arcs turn back as echoes". With an unnamed whale this teaches that a blue whale echolocates; with a sperm whale it teaches that clicks spread evenly in all directions, whereas they are a forward beam. Ask for a baleen whale calling, with no echoes (leave echoes to the echo explainer). The ship has no role: cut it.
- Echo explainer brief: asks for a ship in side view with beams to each side. A multibeam fan spreads across the ship, to port and starboard, not fore and aft. Ask for the ship seen from ahead or astern. It also asks for a single cone and a fan at once: the straight-down beam should be the middle of the fan. Caption could add that real beams bend.
- Reach explainer brief: "wide, shallow-looking slice of deep open ocean" contradicts itself; ask for a long, deep slice. The third-of-picture against whole-picture contrast stands for a difference of about a thousandfold; add "distances are not to scale" to the caption itself (the page does append "not to scale").

## 5. What the article lacks

1. What pitch and "hertz" mean. "Hertz" is used throughout the article and never explained; "decibel" likewise.
2. Spreading: the main reason a sound grows faint gets half a sentence. Say that the same energy is shared over an ever wider space.
3. Shallow water and the polar seas: floor and surface change what travels far, and towards the poles the slowest water is near the surface. "The layer" is not always deep.
4. Why sound is faster in water than in air (water is much harder to squeeze); this needs a source.
5. Sound hardly crosses between air and water (a shout from a boat barely gets in).
6. Under "changing": whether warming is changing the speed of sound, and that the warming is caused by people; the Heard Island test's dispute over harm to whales is a both-sides matter, here or in "Noise in the sea".
7. "Words used here" lists SOFAR channel, Thermocline and Bathymetry, none of which the text says. Either use them once or drop the chips.

Overlap: none with an existing science article. Part 4 should stay as short as it is and leave the channel to "The deep sound channel"; the profile diagram will be wanted there too. The acidification and noise paragraph belongs mostly to "Noise in the sea" once written. The Sound opener repeats the 1960 and 200 km cases, which is acceptable for a 101.

## 6. Verdict

Not publishable as it is. After the replacements in section 1 the text can be published; the opening picture, the two explainers and the profile diagram are still to make.

Counts (statements in section 2): supported 41, overstated 6, unsupported 1, wrong 3. Total 51.

## 7. What I could not check

- Mackenzie 1981 and Ainslie and McColm 1998 papers (transcriptions only).
- Full texts of SIR07, TON20, HES08, JC10, BOW94: abstracts only (Europe PMC, Crossref). All five printed claims are stated in their abstracts.
- Where the sperm whales were tagged.
- The Smith and Baker table (no PDF text extraction here).
- A second source for Perth to Bermuda, 19,820 km.
- The rendered page in a browser.
