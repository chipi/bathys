# UXS-007 — Science

> **Status** · Draft v0.15 · 2026-12-27  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/science.html`, `science-section.html`,
> `science-article.html`, `science.js`, `science-data.js`, `science-article-data.js`, the glossary in `mockup.js`,
> `base.css`, `flavors.css`, all read as code)  
> **IA anchor** · IA §surfaces/science · IA §url-structure · IA §navigation · IA §shared-tokens  
> **Related PRD** · PRD-005, PRD-006 (the light and pressure instruments)  
> **Related ADRs** · ADR-002, ADR-008 (the two illustration styles), ADR-011  
> **Related RFC** · RFC-004 (the files), RFC-012 (search lands on a term), RFC-015 (the web application), RFC-018 (the
> instruments' figures)

## Why this UXS exists

Science is an encyclopedia for readers from 7 to 77 (D60). This contract fixes how its three levels look, the landing,
a science section and a science article, so that some sixty science articles written by different hands read as one
work (D61, D64, D177).

## Principles

- The landing goes down: the first thing on it is the water, darker with every zone.
- A science section starts with its 101, the first lesson, and then lists its science articles.
- Every science article has one shape: the same parts in the same order.
- A picture says what it is. A diagram drawn by code says it is not a measurement.
- One word has one meaning, in one place.
- Long reading stays narrow: no paragraph is wider than 68 characters.

## Scope

In scope · the landing (head, ocean in section, the eleven science section cards, the glossary); a science section (rail,
101 with its instrument, rows of science articles, neighbours); a science article in its one shape, with its figures,
side column and sources; the "short piece" and "planned" states; the glossary and the page as it looks on arrival at a
term or zone.  
Non-goals · the top bar, bottom bar, footer and the Science Lens (UXS-003); an instrument's own appearance (UXS-008);
the writing of a 101, a science article or a term; how a picture is made (the
[science article recipe](../recipes/science-article.md)).  
Boundary note · Behaviour rules belong in an RFC, not here. How an old address reaches its new page belongs to
RFC-015, what search finds to RFC-012, and what an instrument computes to RFC-018.

Not drawn, so not specified:

- an instrument inside a science article (the kit allows one; the mock-up draws instruments only in the 101s);
- a photograph or a chart from Bathys's data inside a science article (D63, D66);
- a link from a data view back to its science article (D63);
- the Lens on a Science page, which marks nothing there (UXS-003);
- the six pillars of BA-02 §7 (after V1, D5);
- a mark on a science article reached by its address, and a way back to the top from the glossary.

## Theme

Dark only. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds stay (D46). The ground is
the Atlas's: `#061626` at the top through `#050b14` to `#030913`, fixed behind the page, with a faint amber glow at
the upper right and a faint green one at the lower left.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--rule`, `--link`, `--gutter`, and the display, text and mono families of IA
§shared-tokens/type-tokens. Headings are the display family at weight 300.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| zone 1 to 4 grounds | `linear-gradient` from `#0d4a66` to `#0b3550`, `#0b3550` to `#08213a`, `#08213a` to `#040f1f`, `#040f1f` to `#000` | Sunlit, Twilight, Midnight, Abyss and trenches |
| sunlit text | `#d3e7ee` | Depth and line on zone 1, where `--muted` is too weak |
| card ground | `rgba(10, 24, 38, 0.7)` | A science section card |
| lesson ground | `rgba(10, 24, 38, 0.5)` | The box of a 101 |
| second text | `#cfe3ea` | The one line on a card or a row |
| lead text | `#d7e3ea` | The line under a science article's title |
| short-version ground | `rgba(242, 184, 75, 0.06)` | "The short version" |
| placeholder | `rgba(255, 255, 255, 0.04)` | A row with no picture |
| badge ink | `#1a1206` on `--accent` | The "101" badge |
| mark | `#1d1b17` disc, `#f4efe4` numeral and 2px ring | A numbered mark on an explainer |
| diagram | ground `rgba(5, 11, 20, 0.6)`; usual curve `#9db3bf`; threshold `--accent`; daily line `#e8f1f5`; event fill `rgba(255, 122, 89, 0.55)`; peak `#ff7a59` | The diagram drawn by code |
| light colours | `#ff5a4a`, `#ff9a3c`, `#ffd84a`, `#5ef2a0`, `#3fa0ff` | The five bars of the light picture, red to blue |
| bar text | `#03131c` | A colour's name on its bar |

## Layout

The page is at most 1240px wide, with `--gutter` at each side and 72px at its foot.

```text
THE LANDING, 960px and up
┌────────────────────────────────────────────────────────────┐
│ Science                                                    │
│ An encyclopedia of how the ocean works …                   │
│ ┌ Sunlit              0–200 m          one line          ┐ │  each band
│ │ Twilight            200–1,000 m      one line          │ │  taller than
│ │ Midnight            1,000–4,000 m    one line          │ │  the one above
│ └ Abyss and trenches  4,000–10,935 m   one line          ┘ │
│ zone depths are conventional bands …                       │
│ Science sections                                           │
│ ┌ 01 Light ───┐ ┌ 02 Pressure ┐ ┌ 03 … ──────┐ ┌ 04 … ──┐ │  eleven cards
│ │ one line    │ │             │ │            │ │        │ │
│ │ 4 science … │ │             │ │            │ │        │ │
│ Glossary · A B C … · term (240px)  definition              │
└────────────────────────────────────────────────────────────┘

A SCIENCE SECTION
┌────────────────────────────────────────────────────────────┐
│ Science / Light                                            │
│ (Light)(Pressure)(Temperature) … the rail of 11 sections   │
│ Light                                                      │
│ one line                                                   │
│ ┌ [101] Light, the first lesson │ light picture          ┐ │
│ │ two paragraphs                │ TRY IT: light at depth │ │
│ └───────────────────────────────┴────────────────────────┘ │
│ Science articles · 4 science articles                      │
│ [96px] Title               one line            [to write]  │
│ ← previous section                        next section →   │
└────────────────────────────────────────────────────────────┘

A SCIENCE ARTICLE, 1000px and up
┌────────────────────────────────────────────────────────────┐
│ Science / Temperature / Marine heatwaves                   │
│ SCIENCE ARTICLE · TEMPERATURE                              │
│ Marine heatwaves                                           │
│ one line                                                   │
│ [ opening picture, 21:9, full width ]                      │
│ caption                                                    │
│ │ THE SHORT VERSION              │ ┌ SEE IT NOW ┐ (300px) │
│ heading, paragraphs, figure      │ └────────────┘         │
│ heading, paragraphs, quotation   │ IN THE ATLAS           │
│ heading, table of cases, note    │ WORDS USED HERE        │
│ heading, list                    │ GO ON IN SCIENCE       │
│ Sources · numbered list · checked line                     │
│ ← article before                          article after →  │
└────────────────────────────────────────────────────────────┘
```

### The landing

| Region | Rule |
|---|---|
| Head | "Science" at `clamp(2.3rem, 5vw, 3.6rem)`; one line in `--muted`, at most 60 characters wide. |
| Ocean in section | Four bands in one block with 18px corners, each a link, padding 26px by 24px, at least 110, 140, 170 and 200px high. Zone name in the display family at 1.5rem; depth in mono; one line. From 760px the columns are 16rem, 10rem and the rest; below, name and depth share a row and the line runs under both. A stamp under the block says that the bands are conventional. All four bands lead to the science section on light. |
| "Science sections" | Heading 1.6rem, 56px above; one line in `--muted`. |
| Section cards | A grid of cards at least 230px wide, 14px apart. Each card: its number, 01 to 11, in mono `--accent`; the name at 1.3rem; its line in second text; a stamp "N science articles", with "· M written" where not all are. Padding 18px, radius 14px, card ground, hairline border. The whole card is the link. |
| Glossary | Heading 1.8rem, one line in `--muted`, 72px above it. A letter index in mono, wrapping. Each letter a heading in `--accent`, display family 1.3rem. |
| Term | From 700px a 240px column for the term, weight 600, and the definition at most 66 characters wide, 22px apart; below, one above the other. Terms 14px apart. "See also" ends a definition in `--muted`, each term named a link to it. Under the definition, where a science article or section explains the term, a line that links to it; then, where the record names sources for the term, a stamp "Source:" with each as a link that opens in a new tab. |

The eleven science sections are Light, Pressure, Temperature, Currents, Chemistry, Sound, The seafloor, Life: how it
works, Coral reefs, Life: journeys and dives, and How we know (D177). The list is `content/order.json` (ADR-019); the
mock-up's `science-data.js` draws ten, without Coral reefs. The final list of sections and science articles is open.

### A science section

| Region | Rule |
|---|---|
| Crumb | "Science / Name" at 0.85rem in `--muted`; "Science" is a link. |
| Rail | Eleven pills naming the science sections, at least 36px high, 6px apart, hairline border, `--muted`; the current one in `--ink` with an `--accent` border. They wrap; below 700px they are one row that scrolls sideways to the screen edge. |
| Head | The name as the page title and its one line. |
| 101 | A box with 18px corners, 24px padding, lesson ground. A heading at 1.5rem with the badge "101": the section's name without "Life: " or "The ", then ", the first lesson". Paragraphs at most 60 characters wide. Where the section has an instrument, from 960px two equal columns, 28px apart; below, the instrument under the text. |
| Instrument column | Light: the light picture, then the instrument "Try it: light at depth". Pressure: "Try it: pressure at depth". Sound: "Try it: time an echo". A small heading in mono capitals 0.72rem weight 600, `--muted`, 10px under it. All three stand in one kind of card, as UXS-008 draws it. |
| Light picture | Five bars 8px apart, each as long as the depth at which about 1% of its colour is left (15, 20, 45, 70 and 250 m; 5, 7, 15, 23 and 83% of the width, never under 70px), flat colour, rounded at the right end, the colour's name in bar text at 0.85rem. A mono axis, 0, 150 and 300 m, and a stamp with the wavelengths and the source. |
| Science articles | Heading 1.6rem and a stamp with the count. One row per science article, 10px apart, the whole row a link: a 96px thumbnail at 16:10, radius 8px (a placeholder where there is none); the title at 1.15rem with its one line in second text; a chip at the right, "short piece" or "to write", where it is not full. A planned title is in `--muted`. Below 520px the thumbnail is 64px and the chip stands under the title. |
| Neighbours | A hairline, 48px above: "← name" of the section before at the left, "name →" of the one after at the right, in `--accent`. The first and last have one side. |

### A science article

| Part | Rule |
|---|---|
| Crumb | "Science / Section / Title"; the first two are links. |
| Kicker | "Science article · Section" in mono capitals 0.72rem, letter-spaced 0.1em, `--accent`. |
| Title and line | The page title; one sentence at 1.25rem in lead text, at most 56 characters wide. |
| Opening picture | A good photograph, the owner's own first, or else our drawing (D200). Full width at 21:9, radius 16px, cropped to cover; a photograph's focal point stays in view. The caption, as a stamp, says what the picture shows. A drawing's caption also says what it simplifies and ends "Bathys illustration."; a drawing of ours is luminous on a navy ground where its subject is dark (D65, D67). A photograph's caption ends with its credit line: author, licence and a link to the source. A photograph is never called an illustration. The text alternative says what is in the picture. |
| Columns | From 1000px the text and a 300px side column, 40px apart, the side column staying 16px from the top as the page scrolls. Below, one column with the side column after the text. |
| Text | 1.08rem at line height 1.65; parts 34px apart; paragraphs at most 68 characters wide, 12px apart. |
| "The short version" | Three sentences a child can follow, as one paragraph at 1.18rem, in a block with a 3px `--accent` left edge, the short-version ground and rounded right corners, under a small mono heading in `--accent`. |
| Part | A plain heading at 1.5rem, then paragraphs and, where the part has one, a figure, a quotation, a table or a list. |
| List | Bulleted, at most 66 characters wide, 6px apart. |
| Table of cases | Four columns, the first as the row's heading, cells aligned to the top, then a stamp that says what the rows share and do not. On a phone the table scrolls inside its box and fades at its right edge. |
| Quotation | Display family at 1.3rem with a hairline left edge, and who said it, where and when as a stamp. It stands after the paragraph it belongs to. |
| "See it now" | A box with an `--accent` border, radius 14px: a small heading in `--accent`; each row a label in mono capitals, a value at 1.5rem, and a stamp with its date, source and baseline, carrying the state mark "current" when the value is real; a list of links with arrows; a stamp on what the reader should know. A sample value carries a "sample" chip and no state mark. A row Bathys measures nothing for stays, marked unavailable, with a TODO note of category data under the mark, once in each row (D209). |
| "In the Atlas" | Links to the entries that show the subject. |
| "Words used here" | Pills, one per glossary term, each leading to the term on the landing. |
| "Go on in Science" | Links to other science articles. |
| Sources | A hairline, 40px above, heading 1.2rem, a numbered list of titles that open the source in a new tab, marked with an arrow. Then the checked line, a stamp: "Checked <date>. Drafted with a language model from these sources and reviewed by an independent scientific reviewer (ADR-002)." An unreviewed draft says "a draft, not yet reviewed" instead. |
| Cite this page | Under the checked line: a small heading, then in mono `--muted` the title, "Bathys", the page's address and "Checked <date>.", as one line of text that a press selects whole. No button. |
| Neighbours | As on a science section: the science article before and after it in the same science section, by title. |

### Every science article

One page at `/science/articles`: a crumb, the title "Every science article" and one line, then each science section's name as a heading that links to it, over a list of its science articles, each the title as a link and its one line, 68 characters at most, with a hairline between. A planned title is in `--muted` with its TODO note and no link; a release names none.

The page is reached by the link "Every science article": under the section cards of the Science front page, as the last item of a section page's rail, and at the foot of every science article after its neighbours. On the front page and the article it is a 44 px line in weight 600.

### Figures

| Kind | Rule |
|---|---|
| Photograph | A figure may be a photograph, where the thing itself can be photographed. It takes the figure's place at its own proportions, uncropped. Its caption stamp says what it shows and ends with its credit line, as the opening picture's does. |
| Generated explainer | An encyclopedia cutaway on flat cream paper, with no text in the picture (D65). The page sets numbered marks on it, 24px discs, and a numbered key under it, two columns from 700px. A caption stamp says what it shows and ends "Bathys illustration; not to scale." At most two in a science article (D66). |
| Diagram drawn by code | Lines on the diagram ground with a hairline border and 12px corners, labels in the page's type, months and values on its axes. Its caption says where it comes from and, when it is a formula, that it is not a measurement. |
| Week-by-week diagram | Over 20 weeks of a made-up reef: the sea temperature as steps, with a dashed line at the hottest usual month, a solid line 1 °C above it where adding starts, and the HotSpot shaded, stronger in the weeks that count; under it the degree heating weeks, with a line at each alert level the series reaches. Week numbers stand where the weeks end. It says on itself that the reef is made up and not a measurement, and its numbers are worked out by the code from the programme's rule. Text alternative: that the reef is made up, then the hottest usual month, where adding starts, the temperature of each week, the degree heating weeks at each week's end and the levels marked. |
| Snell's window | A flat surface, an eye under it, and rays from a sun 0, 30, 60 and 90 degrees high bending into the cone the eye sees, its arc marked. One dashed line of sight outside the cone turns back off the surface to the sea floor. Labels: "sky", "mirror", "Snell's window, about 97 degrees", "sea floor". Every angle is worked out from a refractive index of 1.34. Text alternative: the index, the width of the window, how many times the eye's depth its circle is, each sun height with the angle under water, and where the outside line ends. |
| Blue light with depth | The share of blue light (475 nm) left against depth, 0 to 250 m, on a logarithmic axis from 100 to 1%: three straight lines, open ocean types I and III and coastal type 1, each ending in a ring at its 1% depth, with a key that names the type and that depth. It says on itself that it is blue light only. Text alternative: the wavelength, that the lines are calculated, each type's share at 10 m and its 1% depth. |
| Lamp and lens | Two views from above, side by side, of a camera, its view, a lamp, its beam and a subject: the lamp beside the lens, and the lamp held to the side. Where beam and view overlap is shaded, and only the specks there are bright; one key names the shading. No distance and no angle is printed. Text alternative: that the views are not measured or to scale, and where each overlap begins. |
| Temperature diagrams | Temperature across the top, depth down, linear; the points of the part's own table joined by straight lines, a ring at each figure, one colour for a place and a dashed line for its second month, and a key above. The layers diagram starts at 0 °C and ends at the deepest depth of its table; the columns diagram starts at −2 °C, so that water below nothing stays inside, and reaches 4,000 m with the real table. Grid lines at 0, 10, 20 and 30 °C. No layer is ruled or bracketed. A part with no table that the code can read stops the build. Text alternative: that it is drawn from the table, and every place, month, depth and temperature in the table's own figures. |
| Instrument | One card with one control, one answer and the rule it rests on (UXS-008). |

The week-by-week diagram and those below it in the table share one frame: the diagram ground with a hairline border, at
most 480px wide and centred, drawn 360 units wide so that it never scrolls sideways, and a caption stamp under it that
says what it is drawn from. Each has one static state, and nothing in it moves. Their colours are those of the diagram
token, with `--accent`, `--muted`, the lead text and white at 0.36 for rules and 0.6 of the event colour for a shading
that has to be read.

A science article has one opening picture, up to two explainers, a live figure where Bathys measures the subject and one
instrument where one fits. The opening picture and each figure are a photograph or a drawing; at most three pictures are
generated (D66).

### Arriving from somewhere else

| Arrival | Address | What the reader sees |
|---|---|---|
| A science section | `/science/{section}` | The section from its top, its pill current in the rail. |
| A science article | `/science/{section}/{article}` | The science article from its top. |
| A term | `/science#gl-…` | The term near the top of the screen inside a 1px `--accent` outline, 6px off it, radius 4px. |
| A zone | `/science#sunlit` and the others | The landing scrolled to that band. It looks no different. |

The addresses are the V1 scope note's proposal (IA §url-structure).

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout, from the top. The current section's pill is marked. The light and pressure instruments open at 10 m, all five colours lit and "2 bar"; the echo timer at 1,000 m, "1.3 s". |
| Hover | A zone's name turns `--accent`. A link turns `--accent`. A card's and a row's border turns `--accent`. A pill in the rail does not change. |
| Active | A term that is the target of the address is outlined. A slider being dragged and a colour that is gone look as in UXS-008. |
| Focus | A 2px `--accent` outline, offset 3px, on zones, links, pills and the sliders; a card and a row also take the `--accent` border. |
| Disabled | No control is drawn disabled. |
| Diagram drawn by code | One static state: no hover, focus, loading or empty appearance. |
| Loading | A row's thumbnail and the explainer load as they come near; no placeholder is drawn for them. The opening picture loads with the page. The instruments wait for no data. The loading of "See it now" is not drawn (RFC-015). |
| Empty | What is not written or not drawn is a TODO note (UXS-003): a planned science article in its section's list and under "Go on in Science", a science section with no 101, a science article with no opening picture, an explainer with no drawing, a draft nobody has reviewed. A release build lists no planned title and prints no note, and a science section with no 101 has no 101 box and no heading for it. |
| Error | Not drawn: a failed picture, an address that names no science section or science article, a failed "See it now". |

## Accessibility

- `--muted` is above 5.8:1 on zones 2 to 4; on zone 1 the sunlit text is used and is above 7:1. Bar text is above 6:1
  on each of the five colours.
- The ocean in section has a heading that is not shown and is read as a list of four links. The rail and the
  neighbours are named for what they hold.
- Every picture has a text alternative. A diagram drawn by code states its numbers, and what they are worked out or
  read from, as **Figures** gives for each (the diagram of a year in words); the light picture's states its numbers and
  names each colour.
- In the diagrams of the shared frame a line, a ring, a rule or a shading that carries meaning is at least 3:1 against
  the ground, and text at least 4.5:1. Colour is never the only difference where two lines could be confused: the key,
  a dash or the position tells them apart. The lighter shading of the week-by-week diagram, for weeks that do not count,
  carries nothing its temperature line does not.
- A numbered mark is read with its key: the key stands in the same order as the marks.
- Headings step down without a gap: page title, then section and part headings, then the instrument's.
- Each slider is named for its instrument, not "Depth" alone, and the answer it changes is announced (UXS-008).
- Pills, cards, rows and side links are at least 44px to touch on a phone; the mock-up draws the pills at 36px.
- Text inside a diagram is at least 12px at 390px and at 1240px, and in the diagrams of the shared frame at 320px too. The mock-up's diagram is drawn 760 units wide and
  does not meet this at 390px (computed from the stylesheet, not rendered).
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] The landing shows the four zones with the names and depths of Home, each band taller than the one above, then
  eleven science section cards, then the glossary.
- [ ] Every science section has its 101 (D60) and lists its science articles.
- [ ] No V1 page shows a short piece, a planned title, a missing-picture note or a "sample" figure.
- [ ] Every science article has its parts in the order of this contract: kicker, title, line, opening picture,
  short version, parts, side column, sources, neighbours.
- [ ] Every picture says what it is and every diagram drawn by code says whether it is a measurement.
- [ ] Each diagram of the shared frame has a text alternative with all its numbers, marks at 3:1 or more, labels at
  12px or more at 320px, and no sideways scroll.
- [ ] A science article has at most three generated pictures, at most two of them explainers (D66).
- [ ] A science article on a subject Bathys measures leads to where it can be seen (D63).
- [ ] Every science article names its sources and says when it was checked.
- [ ] The instruments are in the 101s of Light, Pressure and Sound, and no page leads to the Lab (D44).
- [ ] Every science section and every science article has its own address; an old address into the single page reaches
  its page.
- [ ] At 390px a science article reads text, then side column, and a table scrolls inside its box.
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each drawn state above matches the mock-up.

## As built

The pages Part 1 builds differ from this contract as listed. The list is what the builders reported (commit messages
of 2026-12-25) and the code shows; the document has not been verified against the built pages.

- A science article's title still to be written is named without a link; a release names none (ADR-019).
- A row's thumbnail of a photograph keeps its focal point in view; the thumbnail carries no credit, and the Credits page lists
  the photograph.
- "See it now" fills its two sea surface temperature rows and its heatwave share row from route 1 in the browser;
  every other row is marked unavailable. No sample figure is shown.
- The light, pressure and echo instruments are built on the section pages.
- No picture zoom.

## Changelog

- v0.15 · 2026-12-27 · The link to the list of every science article: front page, section rail, article foot.
- v0.14 · 2026-12-27 · A glossary term shows its sources where its record names them, links to what explains it, and its "see also" terms are links. A science article offers its citation. One page lists every science article. Not drawn in the mock-up.
- v0.13 · 2026-12-27 · Five more diagrams drawn by code: Snell's window, blue light with depth, lamp and lens, and two
  of temperature with depth, drawn from the article's own table. The week-by-week diagram: stronger rules and shading,
  week numbers at the weeks' ends, "made up" in the text alternative, 12px labels at 320px; the contract states its one
  state, its contrast and its text alternative.
- v0.12 · 2026-12-27 · The week-by-week diagram of heat stress on a reef, the third diagram drawn by code. Its labels
  are at least 12px on a phone by being drawn narrow, not by scrolling.
- v0.11 · 2026-12-26 · A science article opens as every page does (D200): a photograph or a drawing, for the opening
  picture and for a figure, each photograph with its credit line and never called an illustration. A release omits the
  101 box of a science section with no 101.
- v0.10 · 2026-12-26 · Every note of something unfinished is a TODO note (D213); a "See it now" row with nothing measured
  carries one (D209).
- v0.9 · 2026-12-26 · "As built": "See it now" also fills the share of the ocean in a marine heatwave.
- v0.8 · 2026-12-26 · Eleven science sections: Coral reefs added, "Life: journeys and reefs" renamed "Life: journeys
  and dives", and more science articles than D61's 30 to 50 (D173, D177). The list is `content/order.json`; the
  mock-up draws ten.
- v0.7 · 2026-12-26 · "As built": "See it now" reads route 1 for its two sea surface temperature rows.
- v0.6 · 2026-12-26 · "As built": where Part 1's pages differ. The contract is unchanged.
- v0.5 · 2026-12-25 · Rewritten for Science as an encyclopedia on three levels: the landing, a science section opened
  by its 101, a science article in one shape with its kit of pictures and two styles (D60 to D66). The word row and
  the four chapters are gone; "short piece" and "planned" are the Empty states. The pages, scripts and stylesheets
  were read as code and not opened in a browser.
- v0.4 · 2026-12-25 · All seven openers written: the regions of each, the three instruments, the echo timer among
  them, and the "Go on" line; the light picture's axis, bars and cut-offs; the stub is left only as the Empty state,
  not drawn.
- v0.3 · 2026-12-25 · Seven words, each with an opener (D45, D58); the two instruments inside the openers on light and
  pressure, and no link to the Lab (D44); the colour rule reworded (D46).
- v0.2 · 2026-12-25 · Checked against the decisions and the mock-up as it was (D5).
- v0.1 · 2026-12-24 · Written from the mock-up.
