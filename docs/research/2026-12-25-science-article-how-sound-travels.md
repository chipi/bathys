# Science article "How sound travels": source pack

> Source pack for the science article `how-sound-travels` in the science
> section Sound, gathered on 25 December 2026. Marks: [read] the page or
> paper was opened and the words seen; [abstract] only a paper's abstract
> was read; [searched] the text was searched for the passage and not read
> through; [snippet] a search result only; [single] one source carries the
> figure; [computed] worked out here, with the method stated. Keys in
> brackets point to "Source keys".

## Source keys

| Key | Source |
|---|---|
| WEBB | Webb, Introduction to Oceanography, section 6.4: <https://geo.libretexts.org/Bookshelves/Oceanography/Book%3A_Introduction_to_Oceanography_(Webb)/06%3A_Physical_Oceanography/6.04%3A_Sound> |
| DSPD | Discovery of Sound in the Sea, how fast sound travels: <https://dosits.org/science/movement/how-fast-does-sound-travel/> |
| SB81 | Smith and Baker 1981, clearest natural waters: <https://frouingroup.ucsd.edu/Aw_Chl/REFRENCES/Smith-Baker-1981.pdf> |
| MACK | Mackenzie 1981, as transcribed: <https://gorbatschow.github.io/SonarDocs/sound_speed_sea_mackenzie.en/> |
| WOA23 | NOAA World Ocean Atlas 2023, one-degree annual means: <https://www.ncei.noaa.gov/products/world-ocean-atlas> |
| AM98 | Ainslie and McColm 1998, as written in echopype: <https://github.com/OSOceanAcoustics/echopype/blob/main/echopype/utils/uwa.py> |
| MAC20 | Macaulay and others 2020, absorption measurements: <https://repository.library.noaa.gov/view/noaa/53948/noaa_53948_DS1.pdf> |
| LIEGE | Raick, University of Liège, a short introduction to acoustic propagation: <https://orbi.uliege.be/bitstream/2268/312035/1/Introduction%20to%20acoustic%20propagation%20in%20the%20ocean.pdf> |
| NOAAAC | NOAA Ocean Explorer, acoustics: <https://archive.oceanexplorer.noaa.gov/explorations/sound01/background/acoustics/acoustics.html> |
| OEMB | NOAA Ocean Exploration, multibeam sonar: <https://oceanexplorer.noaa.gov/technology/sonar/multibeam.html> |
| NOSSON | NOAA Ocean Service, sonar: <https://oceanservice.noaa.gov/facts/sonar.html> |
| GEBFAQ | GEBCO, questions and answers: <https://www.gebco.net/about-us/faq> |
| GEBGRID | GEBCO, how the grid is developed: <https://www.gebco.net/data-products/gridded-bathymetry-data/grid-development> |
| TON20 | Tønnesen and others 2020, Biology Letters: <https://europepmc.org/articles/PMC7480161> |
| HIFT | University of Washington, Heard Island test: <https://staff.washington.edu/dushaw/heard/index.shtml> |
| BOW94 | Bowles and others 1994: <https://pubmed.ncbi.nlm.nih.gov/7963037/> |
| SIR07 | Širović and others 2007: <https://pubmed.ncbi.nlm.nih.gov/17672667/> |
| HES08 | Hester and others 2008: <https://doi.org/10.1029/2008GL034913> |
| JC10 | Joseph and Chiu 2010: <https://doi.org/10.1121/1.3425738> |

## In one line

Sound is a pressure wave that goes through the sea at about 1,500 m/s,
and its low notes lose so little to the water that they carry very far.

For a seven-year-old: under water light soon fades, but sound goes a
long way; it goes faster than in air; deep notes go farthest; ships and
some whales listen for echoes.

## What it is

1. Sound is energy carried by pressure (compression) waves; water
   molecules move to and fro along the direction of travel [read] (WEBB).
2. About 1,500 m/s in seawater [read] (DSPD, NOAAAC) and about 340 m/s
   in air [read] (NOAAAC); WEBB gives about 330.
3. A 20 Hz wave is 75 m long in water [read] (NOAAAC). Not printed.
4. Light: in the clearest natural water about 1 % of blue light (475 nm)
   remains at 249 m and of red (650 nm) at 13 m [computed] (SB81, as
   ln 100 / K; taken from the table in the
   [opener pack](2026-12-25-science-openers.md), not recomputed here).

## Why it happens

### What sets the speed

- Speed rises with temperature, salinity and pressure [read] (WEBB, DSPD).
- Rounded sizes: +4.0 m/s per 1 °C, +1.4 per unit of salinity, +17 per
  km of depth [read] (DSPD).
- Mackenzie's equation, T in °C, S salinity, D depth in metres [read]
  (MACK, a transcription; the paper was not opened):

  ```text
  c = 1448.96 + 4.591 T - 0.05304 T² + 0.0002374 T³ + 1.340 (S - 35)
      + 0.0163 D + 1.675e-7 D² - 0.01025 T (S - 35) - 7.139e-13 T D³
  ```

  Stated limits on that page: -2 to 30 °C, salinity 25 to 40, 0 to
  8,000 m. All sixteen example values on the page between 0 and 30 °C
  are reproduced by the code used here at salinity 30 [computed].
- At 10 °C and salinity 35: +3.6 m/s per °C, +1.24 per unit of salinity,
  +16.3 per km of depth near the surface [computed] (derivatives of
  MACK).

### Absorption

- Three parts: pure water, boric acid, magnesium salts; boric acid
  matters only below about 10 kHz [read] (MAC20).
- The Ainslie and McColm formula, f in kHz, T in °C, S salinity, z depth
  in km, result in dB/km [read] (AM98, a code implementation):

  ```text
  f1 = 0.78 √(S/35) e^(T/26);  f2 = 42 e^(T/17)
  a  = 0.106 f1 f²/(f1² + f²) e^((pH - 8)/0.56)
     + 0.52 (1 + T/43)(S/35) f2 f²/(f2² + f²) e^(-z/6)
     + 0.00049 f² e^(-(T/27 + z))
  ```

- At 10 °C, S 35, z 0, pH 8 [computed]; distance for a loss of 3 dB
  (half the energy) from absorption alone:

| Frequency | dB per km | Half the energy lost in |
|---|---|---|
| 100 Hz | 0.0010 | about 3,000 km |
| 1 kHz | 0.061 | about 49 km |
| 10 kHz | 0.99 | about 3.0 km |
| 100 kHz | 34 | about 90 m |

- The Francois and Garrison formula, computed from the same file, agrees
  within 3 % at these points [computed]. 100 Hz is the lower end of the
  range for which the simplified formula is stated to hold.
- Spreading and contact with surface and floor weaken sound too.
  Sound also loses strength by spreading and by reflection, and
  absorption is typically a minor factor beside spreading [read] (LIEGE).

### Bending

- Waves are refracted towards the region of lower speed [read] (WEBB,
  NOAAAC). Sound speed is high at the surface (warmth) and at depth
  (pressure), with a minimum between [read] (WEBB, NOAAAC).
- The mechanism printed ("the side in faster water gets ahead") is the
  standard wavefront account of refraction [computed, from first
  principles]; none of the pages opened words it that way. The reviewer
  should check it.

### How it is used

- An echo sounder times a pulse to the floor and back [read] (NOSSON,
  GEBFAQ). Depth straight below is speed × time / 2 [computed].
- Survey ships measure the speed of sound in the water to turn travel
  time into depth [read] (OEMB).
- 4,000 m at 1,500 m/s takes 5.33 s there and back; a 1 % error in speed
  is 40 m of depth [computed].
- Single-beam echo sounders came in during the 1930s; multibeam from the
  late 1970s [read] (GEBFAQ). Not printed.
- GEBCO's grid combines measured soundings with depths predicted from
  satellite altimetry [read] (GEBGRID, GEBFAQ).
- Passive sonar only listens; several devices together can locate a
  source [read] (NOSSON).

## How it is known

Speed is computed from measured temperature, salinity and depth (MACK)
or measured in place (OEMB). Absorption formulas rest on field and
laboratory measurements; MAC20 found them good below about 200 kHz
[read]. Not known from any of these: the speed at a given place and hour
without measuring it there.

## Cases

| Case | Figures | Source and mark |
|---|---|---|
| Perth to Bermuda, 1960 | A sequence of explosive charges off Perth detected at Bermuda, about 19,820 km | HIFT [read] [single] |
| Heard Island test, January to February 1991 | Source lowered from a ship; signals detected in oceans around the world (HIFT); 209 to 220 dB re 1 µPa, 57 Hz, 175 m depth (BOW94) | HIFT [read]; BOW94 [abstract] |
| Blue whales, Western Antarctic Peninsula, reported 2007 | Located up to 200 km with moored hydrophones; calls 25 to 29 Hz, 189 dB re 1 µPa at 1 m | SIR07 [abstract] [single] |
| Sperm whale, reported 2020 | One tag recording held echoes from organisms up to 144 m ahead | TON20 [abstract] [single] |

## Is it changing

- Changes in travel time can measure ocean temperature. A follow-on to
  the Heard Island test, 1996 to 2006, in the eastern North Pacific,
  gave basin-wide averages of seasonal and year-to-year temperature
  change [read] (HIFT). No warming trend from it is claimed.
- HES08 [abstract]: the surface pH change of about -0.12 units gives
  decreases in absorption exceeding 12 % (frequencies below about
  10 kHz); almost 40 % is anticipated by mid-century for a change of 0.3;
  noise is set to increase from this and from growing human sources
  together.

## What is argued

- How much acidification changes noise. JC10 [abstract]: model results at
  three places, for 1960 and 2250, give changes in noise level below
  0.21 dB.

## Claims printed on an abstract

1. A 57 Hz source, and its place off Heard Island (BOW94 with HIFT).
2. Blue whales located up to 200 km (SIR07).
3. Echoes from up to 144 m ahead (TON20).
4. Absorption already over 12 % less, and a noisier ocean expected
   (HES08).
5. Acidity alone changes noise by about a fifth of a decibel at most, in
   one modelling study of three places (JC10).

No printed claim rests on a search snippet.

## What a careful article must not say

- That low notes travel farthest everywhere: in shallow water the floor
  and surface change this.
- That the absorption distances are ranges at which a sound is heard.
- That a whale call has been measured crossing an ocean.
- That the diagram's profile holds everywhere or in every season.
- That the Globe's depths all come from echo sounding.
- That the deep sound channel sits at one depth.
- That warming or acidification makes the whole ocean noisy.

## Briefs for the pictures and the diagram

### The diagram: speed of sound against depth (figure key `profile`)

To be drawn by code and added to `FIG`; the part "What sets its speed"
already names it.

- Vertical axis: depth, 0 m at the top to 4,000 m at the bottom, linear.
- Horizontal axis: speed of sound, 1,470 to 1,530 m/s, linear.
- One line through these points, computed with MACK from WOA23 annual
  mean temperature and salinity in the one-degree cell centred on
  35.5° S, 20.5° W (South Atlantic) [computed]:

| Depth (m) | Temperature (°C) | Salinity | Speed (m/s) |
|---|---|---|---|
| 0 | 17.53 | 35.43 | 1514.9 |
| 100 | 15.09 | 35.45 | 1509.1 |
| 200 | 13.78 | 35.35 | 1506.5 |
| 300 | 12.69 | 35.18 | 1504.3 |
| 400 | 10.89 | 34.91 | 1499.4 |
| 500 | 8.71 | 34.63 | 1492.8 |
| 600 | 6.80 | 34.41 | 1486.9 |
| 700 | 5.45 | 34.29 | 1483.0 |
| 800 | 4.61 | 34.24 | 1481.2 |
| 950 | 3.80 | 34.25 | 1480.3 |
| 1100 | 3.33 | 34.31 | 1480.9 |
| 1300 | 2.99 | 34.43 | 1482.9 |
| 1500 | 2.86 | 34.55 | 1485.9 |
| 2000 | 2.87 | 34.78 | 1494.7 |
| 2500 | 2.78 | 34.86 | 1502.9 |
| 3000 | 2.47 | 34.87 | 1510.2 |
| 3500 | 1.90 | 34.83 | 1516.3 |
| 4000 | 1.63 | 34.79 | 1523.8 |

- A mark at the minimum: "slowest: about 1,480 m/s near 950 m".
- Two short labels beside the line: above the minimum "cooling water
  slows sound", below it "pressure speeds it up".
- Caption: "Speed of sound with depth at 35.5° S, 20.5° W in the South
  Atlantic, computed with Mackenzie's equation from the yearly average
  temperature and salinity of NOAA's World Ocean Atlas 2023. One place;
  seasons are averaged away, and other places differ."
- Wrong if: depth increases upwards; the line is smoothed into a
  different minimum; it is labelled as typical of every ocean or as a
  measurement of one day.
- To settle first: these are a few derived numbers from a NOAA climate
  atlas, not a data file; its terms of redistribution were not read.

### Opening picture

"A luminous scientific cross-section illustration of sound crossing the
open sea, on a deep navy, almost black ground. Side view cut through the
water: a thin bright surface, sunlight fading away within the top
quarter, a small ship at the far left on the surface, a whale at middle
depth, and wide concentric arcs of sound spreading from the whale far
across the picture to an uneven seafloor, where some arcs turn back as
echoes. Fine luminous linework with soft painted glows, like a modern
planetarium or science-museum illustration; restrained palette of navy,
indigo, amber and coral; precise, calm, beautiful, readable at a glance.
No text, no letters, no numbers, no labels, no arrows, no border, no
logo."

Alt: "A cross-section of the open sea: light fades near the surface
while arcs of sound from a whale spread far across the water and echo
from the floor". Caption: "Sunlight stops near the top; sound goes on.
The arcs show the idea: real sound bends and weakens, and the whale and
ship are not to scale."

### Explainer `reach`

"A classic illustrated-encyclopedia cutaway painting on flat cream paper
(#f4efe4), showing a wide, shallow-looking slice of deep open ocean with
one small underwater source at the left; from it two sets of ripples
travel right: tightly spaced coral-coloured ripples that fade to nothing
within the first third, and widely spaced deep-blue ripples that carry on
to the right edge, growing fainter. Detailed, realistic gouache and
airbrush painting in the tradition of twentieth-century natural-history
encyclopedias: soft even light, natural colour, crisp edges. No text, no
letters, no numbers, no labels, no arrows, no border, no logo."

Alt, marks, key and caption are in `figs.reach`; place the marks again on
the finished picture.

### Explainer `echo`

"A classic illustrated-encyclopedia cutaway painting on flat cream paper
(#f4efe4), showing a research ship on the sea surface in side view,
sending one pale cone of sound straight down and a spread of thinner
beams to each side, down to an uneven seafloor with a seamount; faint
return ripples rise from the floor towards the hull. Detailed, realistic
gouache and airbrush painting in the tradition of twentieth-century
natural-history encyclopedias: soft even light, natural colour, crisp
edges. No text, no letters, no numbers, no labels, no arrows, no border,
no logo."

Alt, marks, key and caption are in `figs.echo`; place the marks again.

## What it should lead to on Bathys

- Atlas: Blue whale (`species.html?id=blue-whale`).
- Science articles: The deep sound channel, Echolocation, Noise in the
  sea, and the mapping article in The seafloor.
- No "See it now": Bathys measures none of this. The Globe's depths rest
  partly on echo soundings, which the article says in a sentence.
- Glossary terms used: SOFAR channel, Thermocline, Bathymetry, GEBCO.
  Terms to add for this article: absorption, refraction, echo sounder,
  hydrophone, decibel. "Multibeam sonar" is in BA-00 and was not found in
  the mock-up's glossary list.
- Links back: from the echo timer and the Sound 101, from the Blue whale
  entry, and from the Globe's depth note.

## Quotations

- "Sound waves bend, or refract, towards the area of minimum sound
  speed." Sharon Nieukirk, NOAA Ocean Explorer [read] (NOAAAC). Printed.
- "Scientists onboard the ship take measurements of the speed of sound in
  the water where they are surveying so they can translate the two-way
  travel time from the ship to the seafloor and back as a depth
  measurement." NOAA Ocean Exploration [read] (OEMB). Not printed.

## What the site says today, and what this pack does not cover

The entry `how-sound-travels` is a planned title with no text. The Sound
101 and the echo timer were read and no new fault was found; the timer
takes 1,500 m/s throughout and says so.

Not covered:

- Mackenzie's paper and the Ainslie and McColm paper were not opened; both
  formulas come from transcriptions.
- Pages of Discovery of Sound in the Sea other than the speed page refused
  an automated fetch and were not used.
- No source for why sound is faster in water than in air is printed.
- No shallow-water propagation, scattering, bubbles, reverberation,
  shadow zones or decibels.
- No observed lowest and highest speed of sound.
- Animal hearing and echolocation beyond one sperm whale study, and noise,
  belong to other science articles and were not researched.
- HES08 and JC10 were read as abstracts only; later work on acidification
  and noise was not reviewed.
