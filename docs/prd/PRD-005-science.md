# PRD-005 — Science

> **Status** · Draft v0.1 · 2026-12-24  
> **Sources** · BA-02 §2, §7, §9; the mock-up (`web/mockup/science.html`); the owner's decision D5 of 2026-12-24;
> ADR-002, ADR-011  
> **Audiences** · curious-non-specialist, diver, student-researcher (PA §audiences)  
> **Promises** · a-way-down, evidence-on-every-claim, drafting-is-disclosed (PA §promises)  
> **Principles** · science-is-primary, depth-is-literal, evidence-is-part-of-the-design (PA §principles)  
> **Why this is a PRD** · A person who sees something in the ocean and wonders why finds the explanation, with its
> evidence, without leaving Bathys or losing sight of what raised the question.

A man who dives on holidays is looking at his own photograph in his head: a red mask that turns grey at twenty
metres. He opens Science and finds the ocean drawn in section, four bands going down from Sunlit to the abyss and
trenches, each with its depths and one line on what lives there. Below, "Light, 101" says it in three sentences:
water takes the colours of sunlight one by one, red first. Beside the text five coloured bars stop at five
depths, the red one almost at once. A link says "Try it in the Lab". He follows it, pulls a slider down, and
watches red leave.

## The problem

Ocean science reaches most people as a fact without a cause. Corals bleach, a heatwave sits over the Sargasso
Sea, a float dives every ten days. The explanation lives somewhere else: in a textbook that assumes a course, or
in an encyclopaedia entry that knows nothing about the thing the reader was just looking at.

A site full of maps, animals and expeditions makes this worse if the science is one more room. The visitor who
wants to know why the water is warm is not looking for a science section. They are looking at the warm water.

## The experience

**The section of the ocean.** Science opens on the water cut from surface to trench floor. The four zones are
Sunlit (0 to 200 m), Twilight (200 to 1,000 m), Midnight (1,000 to 4,000 m), and Abyss and trenches (4,000 to
10,935 m). The page says these are conventional bands whose real edges move with light and season. The same four
zones stand on the Home page and lead here.

**A first lesson.** "Light, 101" is the short way in: a few paragraphs, one picture of how far each colour
reaches, and the door to the Lab.

**Chapters.** Four chapters follow, each a set of short articles about things Bathys already shows. *The
seafloor* covers how the floor is mapped, ridges and hydrothermal vents, and wrecks as reefs. *Ocean heat*
covers sea surface temperature and the anomaly, marine heatwaves, coral bleaching and temperature below the
surface. *Watching the ocean* covers Argo floats and research ships with their robots. *Life* covers
hammerheads, why animals migrate, how animals are followed, and mantas. An article is a picture and a
paragraph, a line naming where the facts come from, and a way onward: to the globe, to Pulse, to an event, to a
place, a species or a journey. A reader who has read what a degree heating week is, on a scale drawn in three
steps, goes straight to the bleaching alerts.

**The glossary.** At the end stand the words Bathys uses for the ocean, one meaning each, with a letter index.
Each term has its own place on the page and turns up in search, so "thermocline" typed anywhere on the site
lands on its definition.

**The way back in.** Science is reached from the things it explains. A feature article about a journey carries a
box headed "The science" that leads to the chapter behind it: the sardines to why animals migrate, the
hammerheads to hammerheads.

**The Science Lens.** The Lens carries that idea to every surface. A reader looking at something turns the Lens
on and the science behind what is shown appears beside it, in place, with a way through to the full explanation
on Science. It is a layer the reader chooses, and it goes away again. The concept package describes it as an
overlay on which each surface renders its own annotations (BA-02 §2, §9).

**The Lens has no screens yet.** The mock-up does not draw it. Nothing here says where its switch sits, what an
annotation looks like, how it behaves on a phone, what each surface annotates or what it shows where there is
nothing to say. These are drawn in the mock-up before the visual contract is written.

## Why now

V1 shows temperatures, anomalies, zones, vents and tracked animals, and each of them invites "why". The
chapters are written around what the site already shows, so they have something to stand beside from the first
day. The Lens is in V1 with them (owner, 2026-12-24): without it, Science is a page a reader has to think of
visiting.

The prose may be drafted with a language model. The owner reviews it before it ships, the Colophon says how it
was made, and no claim or number about the ocean comes from a model (ADR-002).

## Success looks like

- A visitor looking at a heatwave reads why it counts as one, and returns to the same heatwave without searching
  for it.
- A student follows a sentence in a chapter to the dataset or paper behind it.
- A reader who meets an unfamiliar word anywhere on Bathys finds one definition of it, the same everywhere.
- No figure, chart or sentence on Science reads "sample" or "to verify".

## Out of scope

- The six pillars of BA-02 §7, with their live charts, sound speed profile, conveyor belt, sea level
  projections and tool diagrams. They come after V1.
- A course: no lessons in order, no quizzes, no progress. Nothing is saved.
- An encyclopaedia. A chapter explains what Bathys shows.
- Diving physiology and decompression. See [PRD-006](PRD-006-lab.md) for what the Lab holds.
- Species, places and vessels as objects. Their facts live in the Atlas (PRD-004).

## The sharpest threat

The Lens assumes that what is on a screen has an explanation waiting for it. If thirteen articles and a glossary
speak to only a few of the things Bathys shows, the reader turns the Lens on, finds nothing about the ship or
the wreck in front of them, and does not turn it on again. Science then stays what it is without the Lens, one
page among seven, and the idea that science runs through the whole site is not true.

## Open threads

- The Lens: draw it in the mock-up, then UXS-007 or a UXS of its own.
- The row of six words under the section (Light, Pressure, Temperature, Currents, Chemistry, Life) leads only to
  Light in the mock-up; what the other five open is undecided.
- The climatology baseline named for the anomaly and for heatwaves is under research.
- How a phone reaches Science: the bottom bar has no way to it.
- UXS-007, Science: a chapter and the glossary.

## Links

- [PA](BA_PA.md), [IA §surfaces/science](../uxs/BA_IA.md)
- [ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md),
  [ADR-011](../adr/ADR-011-v1-scope.md)
- [PRD-006](PRD-006-lab.md), [PRD-007](PRD-007-sources-and-credits.md)
