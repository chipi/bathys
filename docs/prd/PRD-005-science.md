# PRD-005 — Science

> **Status** · Draft v0.6 · 2026-12-30  
> **Sources** · BA-02 §2, §7, §9; the mock-up (`web/mockup/science.html`, `science-section.html`,
> `science-article.html`, the Lens in `mockup.js`); the owner's decisions D5, D10, D19, D37, D43, D44, D60 to D66;
> ADR-002, ADR-011  
> **Audiences** · curious-non-specialist, diver, student-researcher (PA §audiences)  
> **Promises** · a-way-down, evidence-on-every-claim, drafting-is-disclosed (PA §promises)  
> **Principles** · science-is-primary, depth-is-literal, evidence-is-part-of-the-design (PA §principles)  
> **Why this is a PRD** · A person of any age who wonders how the ocean works finds it explained, in order, with
> pictures and evidence, and can step from the explanation to the ocean as it is today and back.

A girl of nine asks why the sea turns dark. Her grandfather, who dives on holidays, opens Science and finds the ocean
drawn in section, four bands going down from Sunlit to the abyss and trenches. Below it are eleven cards, and the first
says Light. Its first lesson says it in two short paragraphs: water takes the colours of sunlight one by one, red
first. Beside the text five coloured bars stop at five depths. Under them is a slider. She drags it down and watches
red leave. Under the lesson wait the pages that go further: colours at depth, the light zones, why deep animals are
red.

## The problem

Ocean science reaches most people as a fact without a cause. Corals bleach, a heatwave sits over the Sargasso Sea, a
float dives every ten days. The explanation lives somewhere else: in a textbook that assumes a course, or in an
encyclopaedia that knows nothing about the thing the reader was just looking at. A child's book explains and stops
being true at the edges; a journal is true and cannot be read.

## The experience

**An encyclopedia.** Science is a small encyclopedia of how the ocean works, for anyone from 7 to 77. It is cohesive
and easy to move through, and it is full of pictures. It is made of **science sections**, each opened by its **101**,
the first lesson, and each holding **science articles**. These are its only words for its parts, and they have nothing
to do with stories.

**Three levels.** The landing is the ocean, 101: the water cut from surface to trench floor, then eleven science
sections, from light and pressure to the seafloor, life, coral reefs and how we know. A science section opens with its 101, which
assumes nothing, and then lists what it holds, with a way to the section before and after. A science article is one
page about one thing. A reader can read a section through, or walk in from anywhere and go on.

**One shape.** Every science article reads the same way, so that the reader of one knows the next. A title and one
sentence that says what the thing is. A picture of the idea. "The short version": three sentences a child can follow
and that are still true. Then plain headings: what it is, why it happens, what it does, cases with their dates and
figures, whether it is changing, how we know and what we cannot see, what is still argued. A diagram where a picture
explains better than a sentence, an instrument where changing one thing shows what follows. Beside the text: where to
see it now, the entries of the Atlas that show it, the words used, where to go on. Below it, its sources.

**Some sixty of them.** V1 holds eleven science sections and some sixty science articles, working out the key ideas of
the ocean from physics down to life in it (D61, D177). Coral reefs have a section of their own (D173).

**Try it.** Three of the first lessons hand the reader a dial: the depth of light, the depth of pressure and the time
an echo takes to return. The two that were the Lab's are argued in [PRD-006](PRD-006-lab.md).

**The line with the Atlas.** Science explains how something works; the Atlas shows a particular thing that exists.
"How whales dive deep" is Science; the blue whale is the Atlas. How life works in the sea is part of this
encyclopedia: plankton and the food web, the nightly rise to feed, breathing under water. The animals themselves, and
groups of animals, are in the Atlas. Each side links to the other.

**Both ways with the data.** Science and what Bathys measures explain each other. A science article whose subject is
measured says where to see it now: marine heatwaves lead to today's heatwaves on Pulse and the Globe, sea surface
temperature to the map, coral bleaching to the alerts, Argo floats to the floats layer. In the other direction each
data view leads to the science article that explains it. A reader who starts from the data ends up reading; one who
starts from reading ends up at the data. In the first pass a science article is written text with drawn illustrations.
Charts drawn from the data Bathys collects, and what the platform's analysis of it shows, come into the articles as
the work goes on.

**The glossary** stands on the landing: the words Bathys uses for the ocean, one meaning each, with a letter index.
Each term has its own place and turns up in search, so "thermocline" typed anywhere lands on its definition.

**The way in from everywhere.** On a phone, Science is under "More". It is also reached from the things it explains.
A feature article about a journey carries a box headed "The science", leading to the science article behind it. And
the **Science Lens** carries that idea to every surface. Its button stands in the top bar, a target sign on a phone.
With it on, the things on the page that Science explains take a dashed outline and a number; one note at the side of
the screen, above the bottom bar on a phone, gives the term and two sentences from the glossary and leads on to the
science article, or to the glossary where none covers it. The reader steps through the notes with Previous and Next;
the marked link or button still does what it did. The Lens stays on as links are followed, an address copied with it
on opens with it on, and nothing is stored. On Science itself it marks nothing and says so. Every other page has at
least one note on the day Bathys goes public.

**Reading list and watch list.** A reader who wants more than we hold finds it on two pages: books from a first
picture book to a university textbook, films from an evening with a child to a ship's live dive. Each entry says what
the work is about, who it is for and what to know before trusting it, and leads to our own page on the same thing.
Nothing there claims that we have read or watched it.

## Why now

V1 shows temperatures, anomalies, zones, vents and tracked animals, and each invites "why". Science is written around
what the site shows and around the ideas a reader needs to understand it, so it has something to stand beside from the
first day.

The prose may be drafted with a language model. Each science article is written from a source pack and reviewed by a
reviewer who did not write it, one is made and reviewed heavily first and the rest follow its recipe, the Colophon says
how, and no claim or number about the ocean comes from a model (ADR-002, ADR-031).

## Success looks like

- A visitor looking at a heatwave reads why it counts as one, and returns to the same heatwave without searching.
- A child reads "the short version" and says it back correctly; a student follows a sentence to the paper behind it.
- A reader who finished one science article opens a second.
- A reader who meets an unfamiliar word anywhere on Bathys finds one definition of it, the same everywhere.
- No figure, chart or sentence on Science reads "sample" or "to verify", and no page is a stub.

## Out of scope

- The six pillars of BA-02 §7 with their sound speed profile, conveyor belt, sea level projections and tool diagrams.
  They come after V1.
- A course: no lessons in order, no quizzes, no progress. Nothing is saved.
- Particular animals, places and vessels as objects. Their facts live in the Atlas ([PRD-004](PRD-004-atlas.md)).
- Charts from collected data in every science article that has data behind it, and the platform's analysis explaining
  one. After V1.
- The decompression simulator and dive planning, with the Lab ([PRD-006](PRD-006-lab.md)). After V1.

## The sharpest threat

The frame assumes that some sixty science articles can be written to one standard: true at every level a child
or a student reads them, sourced, reviewed, each with its pictures. If they cannot, the encyclopedia is a handful of
good pages among stubs, a reader meets an unwritten title, concludes it is unfinished and does not come back, and the
Science Lens leads to nothing. Drafting is cheap; the review and the pictures are not, and the first science article's
review found claims that each sounded right.

## Open threads

- The final list of science sections and science articles. `content/` holds eleven sections and a baseline of titles;
  most are not written.
- Four science sections, the seafloor, coral reefs, journeys and dives, and how we know, have no 101 yet.
- Whether "Wrecks as reefs" is a science article or belongs to the Atlas.
- Which science articles show a live chart in V1, and what the platform's analysis adds to one after V1.
- The data views do not link back to their science articles in the mock-up.
- The panel opened over the Globe does not carry the Lens in the mock-up.
- The mock-up's Lens and search still point at anchors of the old single page. TA §components/science-lens proposes a
  list of terms the site keeps; no RFC carries it.
- The science article on marine heatwaves says its baseline in the words Pulse uses: 1982 to 2011 or 1991 to 2020
  there, while the anomaly map keeps 1971 to 2000.
- UXS-003 is the visual contract of the Lens, UXS-007 of Science.

## Links

- [PA](BA_PA.md), [IA §surfaces/science](../uxs/BA_IA.md)
- [ADR-002](../adr/ADR-002-machine-translation-and-drafted-text.md),
  [ADR-011](../adr/ADR-011-v1-scope.md)
- [PRD-004](PRD-004-atlas.md), [PRD-006](PRD-006-lab.md), [PRD-007](PRD-007-sources-and-credits.md)
- [Science article](../recipes/science-article.md)

## Changelog

- v0.6 · 2026-12-30 · A reading list and a watch list: other people's books, magazines, films, podcasts and live
  dives, each in an order from first to furthest, with our own pages beside them. No page says when a text was
  checked.
- v0.5 · 2026-12-26 · An eleventh science section, Coral reefs; "journeys and reefs" is "journeys and dives"; some
  sixty science articles in place of D61's 30 to 50 (D173, D177).
- v0.4 · 2026-12-25 · Science is an encyclopedia of ten science sections, each opened by its 101, and 30 to 50 science
  articles for readers from 7 to 77 (D60, D61); the line with the Atlas (D62); science articles and the data views link
  both ways (D63); written and reviewed one first, then by recipe (D64); pictures in two styles and a kit (D65, D66).
  The sharpest threat restated.
- v0.3 · 2026-12-25 · An opener for each of six words (D45); the two instruments inside Science (D44); at least one
  Lens note on every page (D43); the heatwave baselines (D37).
- v0.2 · 2026-12-25 · The Science Lens described as the mock-up draws it (D5); the phone's way to Science (D10).
- v0.1 · 2026-12-24 · Created.
