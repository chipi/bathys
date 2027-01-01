# UXS-007 — Science

> **Status** · Draft v0.31 · 2027-01-01  
> **Visual fidelity** · Drafted from textual descriptions. The mock-up no longer shows the way in: it draws the
> landing with section cards and the glossary, and a rail of pills, and the tree of Science is not drawn in it. The
> science section's 101 and rows and the science article's own parts were verified against the prototype (the mock-up:
> `web/mockup/science-section.html`, `science-article.html`, `science.js`, `science-data.js`,
> `science-article-data.js`, `base.css`, `flavors.css`, all read as code).  
> **IA anchor** · IA §surfaces/science · IA §url-structure · IA §navigation · IA §shared-tokens  
> **Related PRD** · PRD-005, PRD-006 (the light and pressure instruments)  
> **Related ADRs** · ADR-002, ADR-008 (the two illustration styles), ADR-011, ADR-032  
> **Related RFC** · RFC-004 (the files), RFC-012 (search lands on a term), RFC-015 (the web application), RFC-018 (the
> instruments' figures)

## Why this UXS exists

Science is an encyclopedia for readers from 7 to 77 (D60). This contract fixes how its three levels look, the landing,
a science section and a science article, so that some sixty science articles written by different hands read as one
work (D61, D64, D177).

## Principles

- An encyclopedia: the reader learns it once, then reaches any science article from a tree that stays at their side.
- The landing is an introduction. The first thing under it is the water, darker with every zone.
- A science section starts with its 101, the first lesson, and then lists its science articles.
- Every science article has one shape: the same parts in the same order.
- A picture says what it is. A diagram drawn by code says it is not a measurement.
- One word has one meaning, in one place.
- Long reading stays narrow: no paragraph is wider than 68 characters.

## Scope

In scope · the landing (head, ocean in section, "Also here"); the tree of Science; the glossary's page; a science
section (101 with its instrument, rows of science articles, neighbours); a science article in its one shape, with its
figures, side column and sources; the "short piece" and "planned" states; the page as it looks on arrival at a term or
zone; the reading list and the watch list.  
Non-goals · the top bar, bottom bar, footer and the Science Lens (UXS-003); an instrument's own appearance (UXS-008);
the writing of a 101, a science article or a term; how a picture is made (the
[science article recipe](../recipes/science-article.md)).  
Boundary note · Behaviour rules belong in an RFC, not here. How the tree opens, sticks and reads from a keyboard, and
how an old address reaches its new page, belong to RFC-015, what search finds to RFC-012, and what an instrument
computes to RFC-018.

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
| lesson ground | `rgba(10, 24, 38, 0.5)` | The box of a 101 |
| second text | `#cfe3ea` | The one line on a row |
| lead text | `#d7e3ea` | The line under a science article's title |
| short-version ground | `rgba(242, 184, 75, 0.06)` | "The short version" |
| placeholder | `rgba(255, 255, 255, 0.04)` | A row with no picture |
| badge ink | `#1a1206` on `--accent` | The "101" badge |
| mark | `#1d1b17` disc, `#f4efe4` numeral and 2px ring | A numbered mark on an explainer |
| diagram | ground `rgba(5, 11, 20, 0.6)`; usual curve `#9db3bf`; threshold `--accent`; daily line `#e8f1f5`; event fill `rgba(255, 122, 89, 0.55)`; peak `#ff7a59` | The diagram drawn by code |
| light colours | `#ff5a4a`, `#ff9a3c`, `#ffd84a`, `#5ef2a0`, `#3fa0ff` | The five bars of the light picture, red to blue |
| bar text | `#03131c` | A colour's name on its bar |

## Layout

A page with the tree is at most 1320px wide, with `--gutter` at each side and 72px at its foot; the list of every
science article stays at 1240px.

```text
THE LANDING, 960px and up
┌──────────────┬─────────────────────────────────────────────┐
│ Science      │ Science                                     │
│ ▸ Light    7 │ one line, or the introduction               │
│ ▸ Pressure 4 │ Start with light →                          │
│ ▸ …          │ [ the ocean in section: four bands ]        │
│              │ Also here                                   │
│ Every sci…   │ Every science article                       │
│ Glossary     │ Glossary · A B C …                          │
│   230px      │ the three instruments                       │
└──────────────┴─────────────────────────────────────────────┘

A SCIENCE ARTICLE, 1200px and up
┌──────────────┬─────────────────────────────────────────────┐
│ Science      │ Science / Temperature / Marine heatwaves    │
│ ▸ Light    7 │ kicker, title, line, opening picture        │
│ ▾ Tempera… 7 │ ┌ text, 68 characters ─────┐ ┌ side 260px ┐ │
│    101 · …   │ │ short version, parts     │ │ See it now │ │
│  ▌ Marine …  │ └──────────────────────────┘ └────────────┘ │
│ ▸ Currents 6 │ sources, neighbours                         │
└──────────────┴─────────────────────────────────────────────┘
```

| Width | Landing | Section page and science article |
|---|---|---|
| 1200px and up | tree 230px, then the landing | tree 230px, then the text and, on a science article, a 260px side column |
| 960 to 1199px | tree 230px, then the landing | tree 230px and one column; the side blocks follow the text |
| Below 960px | one column; under the introduction the tree as "Contents", open, its sections closed | under the breadcrumb, one bar "Contents · Temperature, 3 of 7" that opens the tree in the flow of the page |

The space between the tree and the page is 32px.

### The tree

| Part | Rule |
|---|---|
| "Science" | A link to the landing, display family 1.15rem. |
| Section | A row between hairlines: the marker that says open or closed, the name in `--ink`, the number of its science articles in mono `--muted` at the right. It holds no link. |
| Items | First "101 · The first lesson", the section's own page, or "Overview" where the section has no 101; then its science articles by title. `--muted`, 0.9rem. |
| Current | The current section is open and its name is `--accent`. The current page's link has a 3px `--accent` left edge, `--ink`, weight 600. |
| Planned | The title in `--muted` with its TODO note, not a link. A release leaves it out, and the count follows. |
| Foot | "Every science article" and "Glossary", weight 600, under a hairline. The current one is marked as an item is. |
| Skip | "Skip to the article" on a science article and "Skip the contents" elsewhere, shown when it has the focus, above the tree. |
| Heights | Rows at least 32px from 960px and 44px below. |

### The landing

| Region | Rule |
|---|---|
| Head | "Science" at `clamp(2.3rem, 5vw, 3.6rem)`. The introduction, one paragraph after another from the content's `science.json`, 1.08rem at line height 1.65, 68 characters at most; where there is no record with a review, one line in `--muted`. |
| "Start with light" | A 44px link in weight 600 to the first lesson of Light. |
| Ocean in section | Four bands in one block with 18px corners, each a link, padding 26px by 24px, at least 110, 140, 170 and 200px high. Zone name in the display family at 1.5rem; depth in mono; one line. From 760px the columns are 16rem, 10rem and the rest; below, name and depth share a row and the line runs under both. A stamp under the block says that the bands are conventional. All four bands lead to the science section on light. |
| "Also here" | Heading 1.6rem, then rows between hairlines, 68 characters at most: "Every science article"; "Glossary" with its letters in mono under it, each at least 44px, wrapping; then each instrument by its own title, leading to the 101 that holds it. A release lists no instrument whose 101 is unwritten. |

The eleven science sections are Light, Pressure, Temperature, Currents, Chemistry, Sound, The seafloor, Life: how it
works, Coral reefs, Life: journeys and dives, and How we know (D177). The list is `content/order.json` (ADR-019). No
science section takes the id `glossary` or `articles`.

### The glossary's page

One page at `/science/glossary`, with the tree: a crumb "Science / Glossary", the title "Glossary" and one line in
`--muted`, a letter index in mono that wraps, then each letter as a heading in `--accent`, display family 1.3rem, over
its terms.

| Part | Rule |
|---|---|
| Term | From 700px a 240px column for the term, weight 600, and the definition at most 66 characters wide, 22px apart; below, one above the other. Terms 14px apart. "See also" ends a definition in `--muted`, each term named a link to it. Under the definition, where a science article or section explains the term, a line that links to it; then, where the record names sources for the term, a stamp "Source:" with each as a link that opens in a new tab. |

### A science section

| Region | Rule |
|---|---|
| Crumb | "Science / Name" at 0.85rem in `--muted`; "Science" is a link. |
| Head | The name as the page title and its one line. |
| 101 | A box with 18px corners, 24px padding, lesson ground. A heading at 1.5rem with the badge "101": the section's name without "Life: " or "The ", then ", the first lesson". Paragraphs at most 60 characters wide. Where the section has an instrument, from 1200px two equal columns, 28px apart; below, the instrument under the text. |
| Instrument column | Light: the light picture, then the instrument "Try it: light at depth". Pressure: "Try it: pressure at depth". Sound: "Try it: time an echo". A small heading in mono capitals 0.72rem weight 600, `--muted`, 10px under it. All three stand in one kind of card, as UXS-008 draws it. |
| Light picture | Five bars 8px apart, each as long as the depth at which about 1% of its colour is left (15, 20, 45, 70 and 250 m; 5, 7, 15, 23 and 83% of the width, never under 70px), flat colour, its right corners those of a control, the colour's name in bar text at 0.85rem. A mono axis, 0, 150 and 300 m, and a stamp with the wavelengths and the source. |
| Science articles | Heading 1.6rem and a stamp with the count. One row per science article, 10px apart, the whole row a link: a 96px thumbnail at 16:10, radius 8px (a placeholder where there is none); the title at 1.15rem with its one line in second text; a chip at the right, "short piece" or "to write", where it is not full. A planned title is in `--muted`. Below 520px the thumbnail is 64px and the chip stands under the title. |
| Neighbours | A hairline, 48px above: "← name" of the section before at the left, "name →" of the one after at the right, in `--accent`. The first and last have one side. |

### A science article

| Part | Rule |
|---|---|
| Crumb | "Science / Section / Title"; the first two are links. |
| Kicker | "Science article · Section" in mono capitals 0.72rem, letter-spaced 0.1em, `--accent`. |
| Title and line | The page title; one sentence at 1.25rem in lead text, at most 56 characters wide. |
| Opening picture | A good photograph, the owner's own first, or else our drawing (D200). Full width at 21:9, radius 16px, cropped to cover; the focal point of a photograph or a drawing stays in view. The caption, as a stamp, says what the picture shows. A drawing's caption also says what it simplifies; the page ends it "Bathys illustration." unless it names that already; a drawing of ours is luminous on a navy ground where its subject is dark (D65, D67). A photograph's caption ends with its credit line: author, licence and a link to the source. A photograph is never called an illustration. The text alternative says what is in the picture. |
| Columns | From 1200px the text and a 260px side column, 40px apart, the side column staying 16px from the top as the page scrolls. Below, one column with the side column after the text. |
| Text | 1.08rem at line height 1.65; parts 34px apart; paragraphs at most 68 characters wide, 12px apart. |
| "The short version" | Three sentences a child can follow, as one paragraph at 1.18rem, in a block with a 3px `--accent` left edge, the short-version ground and rounded right corners, under a small mono heading in `--accent`. |
| Part | A plain heading at 1.5rem, then paragraphs and, where the part has one, a figure, a quotation, a table or a list. |
| List | Bulleted, at most 66 characters wide, 6px apart. |
| Table of cases | Four columns, the first as the row's heading, cells aligned to the top, then a stamp that says what the rows share and do not. On a phone the table scrolls inside its box and fades at its right edge. |
| Quotation | Display family at 1.3rem with a hairline left edge, and who said it, where and when as a stamp. It stands after the paragraph it belongs to. |
| "See it now" | A box with an `--accent` border, radius 14px: a small heading in `--accent`; each row a label in mono capitals, a value at 1.5rem, and a stamp with its date, source and baseline, and no mark when the value is real; a list of links with arrows; a stamp on what the reader should know. A sample value carries a "sample" chip and no state mark. A row Bathys measures nothing for stays, marked unavailable, with a TODO note of category data under the mark, once in each row (D209). |
| "In the Atlas" | Links to the entries that show the subject. |
| "Words used here" | Plain links in a wrapping line, one per glossary term, each leading to the term on the glossary's page. |
| "Go on in Science" | Links to other science articles. |
| Sources | A hairline, 40px above, heading 1.2rem, a numbered list of titles that open the source in a new tab, marked with an arrow. No page says how or when a text was drafted, reviewed or checked. |
| Cite this page | Under the sources: a small heading, then in mono `--muted` the title, "Bathys" and the page's address, as one line of text that a press selects whole. No button. |
| Neighbours | As on a science section: the science article before and after it in the same science section, by title. |

### Every science article

One page at `/science/articles`: a crumb, the title "Every science article" and one line, then each science section's name as a heading that links to it, over a list of its science articles, each the title as a link and its one line, 68 characters at most, with a hairline between. A planned title is in `--muted` with its TODO note and no link; a release names none.

The page is reached by the link "Every science article": at the foot of the tree, under "Also here" on the landing, and at the foot of every science article after its neighbours. On the landing and the article it is a 44px line in weight 600.

### The reading list and the watch list

Two pages, `/science/reading-list` and `/science/watch-list`, in one shape, with no tree and no drawings. At most
1200px wide, one left edge for the crumb, the title, the shelves and the foot. A crumb, the title and two lines of
introduction.

**The shelf.** Each section is a shelf: its name and line, then the works standing on a thin line with much air, 200px
high (160px below 1024px), each with its title before the colon and its first maker under it. Two sections of one or two
works that follow each other share a line where there is room. A book keeps its own proportions; on the watch list a
film stands 2 by 3, a still cut to the same form round its subject and named "Still", a podcast, channel or camera picture square. Where there is no cover, a
plain cloth binding in one of six calm colours carries the title and the maker in our type; two bindings side by side
never share a colour.

**The chosen work.** Choosing a work raises it 10px and opens its text: the title, the maker and year and, where there
is something to say, who it is for; two or three sentences; the link named for what it offers, a free edition as a
second link, what a visitor needs; and "Goes with". Where 400px are free beside the shelf it stands there, in the
shelf's height, and nothing below moves; otherwise under the shelf. Nothing is open at first. One stands open on the
page, under its own address (`#shark-drunk`); Escape or a second press closes it and focus stays. Without script every
text stands under its shelf.

Below 1024px a shelf scrolls sideways within itself, the next work cut as the hint, snapping, and the arrow keys walk
it. With reduced motion nothing rises.

**The foot.** Where the facts come from, with the Library; that the small pictures only identify each work, with the
way to Credits; and the other list.

The pages are reached from "Also here" on the Science landing, from the Library and from search.

### Figures

| Kind | Rule |
|---|---|
| Photograph | A figure may be a photograph, where the thing itself can be photographed. It takes the figure's place at its own proportions, uncropped. Its caption stamp says what it shows and ends with its credit line, as the opening picture's does. |
| Map | A figure whose picture record says it is a map (ADR-026) is whole, as a photograph is, with "Open at full size" under it in mono 0.72rem, the picture and the words one link to the stored file, which opens beside the article; its caption and credit line stay under it. Hover underlines the words; focus is the 2px accent outline round picture and words. |
| Interactive figure | A part that names one shows the card of UXS-012: the still, the title, one line and a link to the figure's page. The figure is never inside the article. |
| Generated explainer | An encyclopedia cutaway on flat cream paper, with no text in the picture (D65). The page sets numbered marks on it, 24px discs, and a numbered key under it, two columns from 700px. A caption stamp says what it shows and ends "Bathys illustration; not to scale." At most two in a science article (D66). |
| Diagram drawn by code | Lines on the diagram ground with a hairline border and 12px corners, labels in the page's type, months and values on its axes. Its caption says where it comes from and, when it is a formula, that it is not a measurement. |
| Week-by-week diagram | Over 20 weeks of a made-up reef: the sea temperature as steps, with a dashed line at the hottest usual month, a solid line 1 °C above it where adding starts, and the HotSpot shaded, stronger in the weeks that count; under it the degree heating weeks, with a line at each alert level the series reaches. Week numbers stand where the weeks end. It says on itself that the reef is made up and not a measurement, and its numbers are worked out by the code from the programme's rule. Text alternative: that the reef is made up, then the hottest usual month, where adding starts, the temperature of each week, the degree heating weeks at each week's end and the levels marked. |
| Snell's window | A flat surface, an eye under it, and rays from a sun 0, 30, 60 and 90 degrees high bending into the cone the eye sees, its arc marked. One dashed line of sight outside the cone turns back off the surface to the sea floor. Labels: "sky", "mirror", "Snell's window, about 97 degrees", "sea floor". Every angle is worked out from a refractive index of 1.34. Text alternative: the index, the width of the window, how many times the eye's depth its circle is, each sun height with the angle under water, and where the outside line ends. |
| Blue light with depth | The share of blue light (475 nm) left against depth, 0 to 250 m, on a logarithmic axis from 100 to 1%: three straight lines, open ocean types I and III and coastal type 1, each ending in a ring at its 1% depth, with a key that names the type and that depth. It says on itself that it is blue light only. Text alternative: the wavelength, that the lines are calculated, each type's share at 10 m and its 1% depth. |
| Lamp and lens | Two views from above, side by side, of a camera, its view, a lamp, its beam and a subject: the lamp beside the lens, and the lamp held to the side. Where beam and view overlap is shaded, and only the specks there are bright; one key names the shading. No distance and no angle is printed. Text alternative: that the views are not measured or to scale, and where each overlap begins. |
| Temperature diagrams | Temperature across the top, depth down, linear; the points of the part's own table joined by straight lines, a ring at each figure, one colour for a place and a dashed line for its second month, and a key above. The layers diagram starts at 0 °C and ends at the deepest depth of its table; the columns diagram starts at −2 °C, so that water below nothing stays inside, and reaches 4,000 m with the real table. Grid lines at 0, 10, 20 and 30 °C. No layer is ruled or bracketed. A part with no table that the code can read stops the build. Text alternative: that it is drawn from the table, and every place, month, depth and temperature in the table's own figures. |
| Colours at depth | Five bands of coloured light, one a colour, each going down to where about 1 part in 100 is left, on a depth axis in metres; the part of blue past 200 m is faded. Text alternative: what the bands show, each colour's depth, and that blue could end nearer 200 m. |
| Balloon at depth | One balloon at 0, 10, 30 and 40 m, the depths to scale, each circle's width set so that the round balloon it stands for holds the air's volume there. Text alternative: the litres at each depth. |
| Shares of a gas | Two bars for dry air at 1 bar and at 4 bar, each split into nitrogen, oxygen and the rest, with a dashed line at 1 bar. Text alternative: that it is worked out for dry air, and nitrogen's and oxygen's pressure in each bar. |
| A hundred squares | A hundred squares in four groups, 55, 27, 7 and 11, with a key that names each. Text alternative: the parts of the extra heat of 1971 to 2020 in each group. |
| Deepest places | Six depths as bars from nothing, to one scale with the height of Everest, which is drawn as an outline. Text alternative: each place and its depth, and Everest's height. |
| Deepest recorded dives | Four records as bars to one scale, and where a sea lion's lungs collapsed as a mark of another shape. Text alternative: each animal and its depth, which figure is one study's, and that the mark is not a record. |
| Two hammerhead heads | Two sharks from above at one length, their outlines schematic, with a measure of each head's width above it, the range dashed. Text alternative: each head's width in per cent of the shark's length. |
| Two eyes' overlap | Two sharks from above, each with the wedge both eyes see at its own angle, starting ahead of the snout, and a key. Text alternative: the two angles, and which of the two ordinary sharks is drawn. |
| Crew spheres | Four spheres cut through to one scale, each wall as a ring, the Trieste's range faded, equal arrows pointing inward, and under each its width inside and wall. Text alternative: each craft's width inside and wall, and which width is a subtraction. |
| Air and water squeezed | Two cubes whose volumes are what is left of 1,000 litres of air at 10 m and of cold sea water at about 10,935 m, each inside a dashed outline of the 1,000. Text alternative: both volumes and depths, and that the water's is a calculation. |
| Pulls that raise tides | Above, the Moon's pull on the far side, the centre and the near side as arrows of rising length; below, what is left with the centre's taken away, and two heaps of water. Text alternative: the order of the pulls and the two heaps on a smooth Earth covered in deep water. |
| Water under a wave | A wave no more than an eighth as high as it is long, and under two crests and a trough circles that shrink with depth to about half a wavelength. Text alternative: the circle at the surface, the way the water goes and that the circles shrink. |
| Sound paths | A curve of sound speed against depth with no scale, and two paths that weave about the slowest layer from one source. Text alternative: where sound is faster and which way each path is turned back. |
| A day of one layer | Depth against the hour, with lines at sunrise and sunset, one layer's way down and up, the day depths shaded between them, and the speeds under the axis. Text alternative: the hours assumed, the minutes from sunrise and sunset, both speeds and the day depths. |
| Deepest dives of two rays | Two bars to one scale, each named as one study. Text alternative: each ray's deepest recorded dive. |
| Bump over a mountain | A mountain on the floor, a broad bump in the surface above it, arrows of water drawn towards it and a satellite measuring down. Text alternative: the sizes as "a few" kilometres and metres, and how the height is measured. |
| Two deep waters | A schematic section from Antarctica to the Labrador Sea and the Nordic seas: surface water flowing in, one deep water sinking in the north, flowing south and rising short of Antarctica, another sliding underneath it from Antarctica's edge. Arrows only, no shaded layer. Text alternative: where each water forms and goes. |
| A gyre's crowded side | Two square model oceans side by side, loops turning clockwise: even in one, bunched against the west in the other. Sketched, not computed. Text alternative: what differs between the two and what each gives. |
| Sinking sea floor | The four depths the science article gives, each against its age, to one scale from the sea surface, with no line between them. Text alternative: each depth and age, and that they are computed averages. |
| Light bounced off | The six shares of the article's table as bars to one scale, three sun heights, flat calm filled and high wind outlined. Text alternative: every height and share, and whose calculation. |
| Magnetic stripes | A plan view of a ridge with bands of two tones in mirror image and an arrow to the older floor on each side. Widths and number made up. Text alternative: that the bands alternate, roughly match and grow older away from the crest, and that their widths and number are made up. |
| Three baselines | Three small graphs of one made-up series, a steady warming with swings of one size, with the chosen years shaded and the values above each line marked: a flat line, a line that steps every ten years, a line that climbs with the warming. No number on an axis. Text alternative: that the numbers are made up, and what each line does. |
| Two atoll drill holes | Two columns on one depth axis: limestone, that no volcanic rock was found, and basalt fading out; a bracket for the depths where the corals do well. Depths to scale, widths not. Text alternative: how deep each hole went and what it met. |
| Reach of four pitches | Four bars on a logarithmic distance axis, where absorption alone has halved a sound's energy; a "less than" figure as a dashed outline. Text alternative: the water, the four pitches and distances, and that the scale is logarithmic. |
| Upwelling at a coast | A section across a west coast with the wind shown by a circle and dot, surface water leaving the shore and colder water rising. Used by two science articles. Text alternative: the case drawn and each movement. |
| Upwelling at the Equator | A section looking west: the trade winds as circles and crosses, surface water parting and colder water rising between. Text alternative: each movement. |
| The reef belt | A world map in the Equal Earth projection centred on 155° E, with lines at about 35 degrees north and south and a dashed one at the Equator, each labelled in open water, and no shading of the belt. It stands on the map tokens below; the page ends its caption with the projection, what is left out and "Base map: Natural Earth". Text alternative: what the lines cross, in words. |
| Instrument | One card with one control, one answer and the rule it rests on (UXS-008). |

The week-by-week diagram and those below it in the table share one frame: the diagram ground with a hairline border, at
most 480px wide and centred, drawn 360 units wide so that it never scrolls sideways, and a caption stamp under it that
says what it is drawn from. Each has one static state, and nothing in it moves. Their colours are those of the diagram
token, with `--accent`, `--muted`, the lead text and white at 0.36 for rules and 0.6 of the event colour for a shading
that has to be read.

A map drawn by code ([the maps recipe](../recipes/maps.md)) stands in the same frame with tokens of its own, since the
water carries the information: water `#0a2233`; land `#5f7480`, 3.3:1 against the water; a line that carries the
subject `--accent` over a 4.5-unit casing of water; a reference line `--ink`, dashed; a label in water, with a casing
of water round its letters. On paper a map is light, unlike the other diagrams: white water, `#8a8a8a` land, black
words and `#5a3f00` for the subject's line.

A science article has one opening picture, up to two explainers, a live figure where Bathys measures the subject and one
instrument where one fits. It may also show a chart or a map of ours, stored as a picture and linked at its full size;
there are at most three figures in all. The opening picture and each figure are a photograph or a drawing; at most three pictures are
generated (D66).

### Arriving from somewhere else

| Arrival | Address | What the reader sees |
|---|---|---|
| A science section | `/science/{section}` | The section from its top, open in the tree. |
| A science article | `/science/{section}/{article}` | The science article from its top. |
| A term | `/science/glossary#gl-…` | The term near the top of the screen inside a 1px `--accent` outline, 6px off it, radius 4px. |
| A zone | `/science#sunlit` and the others | The landing scrolled to that band. It looks no different. |

The addresses are the V1 scope note's proposal (IA §url-structure).

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout, from the top. The current page is marked in the tree. The light and pressure instruments open at 10 m, all five colours lit and "2 bar"; the echo timer at 1,000 m, "1.3 s". |
| Hover | A zone's name turns `--accent`. A link turns `--accent`. A row's border turns `--accent`. A section's name in the tree turns `--accent`. |
| Active | A term that is the target of the address is outlined. A slider being dragged and a colour that is gone look as in UXS-008. |
| Focus | A 2px `--accent` outline, offset 3px, on zones, links and the sliders, and inside the edge of a row of the tree; a row of articles also takes the `--accent` border. |
| Disabled | No control is drawn disabled. |
| Diagram drawn by code | One static state: no hover, focus, loading or empty appearance. |
| Loading | A row's thumbnail and the explainer load as they come near; no placeholder is drawn for them. The opening picture loads with the page. The instruments wait for no data. The loading of "See it now" is not drawn (RFC-015). |
| Empty | What is not written or not drawn is a TODO note (UXS-003): a planned science article in its section's list and under "Go on in Science", a science section with no 101, a science article with no opening picture, an explainer with no drawing, a draft nobody has reviewed. A release build lists no planned title and prints no note, and a science section with no 101 has no 101 box and no heading for it. A release treats a 101 with no recorded review as no 101: no box and no instrument, "Overview" in the tree, no link under "Also here", nothing in search and no source cited; the section still lists its science articles. |
| Error | Not drawn: a failed picture, an address that names no science section or science article, a failed "See it now". |

## Accessibility

- `--muted` is above 5.8:1 on zones 2 to 4; on zone 1 the sunlit text is used and is above 7:1. Bar text is above 6:1
  on each of the five colours.
- The ocean in section has a heading that is not shown and is read as a list of four links. The tree and the
  neighbours are named for what they hold. The tree is drawn twice, for wide and narrow screens, and one is displayed,
  so one is read aloud.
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
- Rows of the tree, rows of articles and side links are at least 44px to touch on a phone.
- Text inside a diagram is at least 12px at 390px and at 1240px, and in the diagrams of the shared frame at 320px too. The mock-up's diagram is drawn 760 units wide and
  does not meet this at 390px (computed from the stylesheet, not rendered).
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] The landing shows the four zones with the names and depths of Home, each band taller than the one above, and
  no glossary term and no section card.
- [ ] With scripts off, every released science article is a link in the tree on the landing, the glossary, every
  science section and every science article; one link in it is current, and only the current section is open.
- [ ] One tree is displayed at any width.
- [ ] Every science section has its 101 (D60) and lists its science articles.
- [ ] No V1 page shows a short piece, a planned title, a missing-picture note or a "sample" figure.
- [ ] Every science article has its parts in the order of this contract: kicker, title, line, opening picture,
  short version, parts, side column, sources, neighbours.
- [ ] Every picture says what it is and every diagram drawn by code says whether it is a measurement.
- [ ] Each diagram of the shared frame has a text alternative with all its numbers, marks at 3:1 or more, labels at
  12px or more at 320px, and no sideways scroll.
- [ ] A science article has at most three generated pictures, at most two of them explainers (D66).
- [ ] A science article on a subject Bathys measures leads to where it can be seen (D63).
- [ ] Every science article names its sources, and no page says when it was checked.
- [ ] The instruments are in the 101s of Light, Pressure and Sound, and no page leads to the Lab (D44).
- [ ] Every science section and every science article has its own address; an old address into the single page reaches
  its page.
- [ ] At 390px a science article reads text, then side column, and a table scrolls inside its box.
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each drawn state of the parts verified against the mock-up matches it.

## As built

The pages Part 1 builds differ from this contract as listed. The list is what the builders reported (commit messages
of 2026-12-25) and the code shows; the document has not been verified against the built pages.

- A science article's title still to be written is named without a link; a release names none (ADR-019).
- A row's thumbnail of a photograph keeps its focal point in view; the thumbnail carries no credit, and the Credits page lists
  the photograph.
- "See it now" fills its two global sea surface temperature rows, its heatwave share row and its two coastal rows
  (off northern California and off central Peru) from route 1 in the browser; every other row is marked
  unavailable. No sample figure is shown. Under a coastal value stand its area and how the coast is taken, and
  under Peru's that the box is not NOAA's Niño 1+2 region.
- The light, pressure and echo instruments are built on the section pages.
- No picture zoom.

## Changelog

- v0.31 · 2027-01-01 · "See it now" dates a value and does not mark it current or late (UXS-003).
  The words of an article are plain links, not pills (IA §shared-tokens/the-control).
- v0.30 · 2026-12-31 · No stamp says when a text was checked: not under the sources, not in "Cite this page", not at
  the foot of the two lists.
- v0.29 · 2026-12-30 · The reading list and the watch list, as shelves.
- v0.28 · 2026-12-29 · A third figure: a chart or a map of ours, linked at full size; at most two generated
  explainers.
- v0.27 · 2026-12-29 · §Figures: the card of an interactive figure; the landing lists the figures (ADR-027).
- v0.26 · 2026-12-29 · §Figures: a map figure links to its full size (ADR-026).
- v0.25 · 2026-12-28 · The first map drawn by code, the reef belt on a world map, and the map tokens.
- v0.24 · 2026-12-28 · "As built": the two coastal rows of "See it now" and the words under them.
- v0.23 · 2026-12-28 · Five more diagrams drawn by code: three ways to choose a baseline, the depths two atoll
  drill holes reached, how far four pitches go, and upwelling at a coast and at the Equator.
- v0.22 · 2026-12-28 · A release prints a 101 only once its review is recorded, as it does every other piece.
- v0.21 · 2026-12-28 · Five more diagrams drawn by code: the two deep waters of the Atlantic, a gyre's crowded western
  side, the sinking of the sea floor, the light a flat and a rough sea bounce off, and magnetic stripes beside a ridge.
- v0.20 · 2026-12-28 · The page labels a drawing only where its caption does not name the illustration already. A
  drawing may record a focal point.
- v0.19 · 2026-12-28 · Eight more diagrams drawn by code: the walls of four crew spheres, air and sea water
  squeezed, the pulls that raise two tides, the water under a wave, sound paths in the slowest layer, a day of one
  scattering layer, the deepest dives of two rays and the bump in the sea over a mountain. A schematic says on itself
  that it is not to scale or not a measurement. **Figures** gains a row for each of the sixteen diagrams of this and
  the last version.
- v0.18 · 2026-12-28 · Eight more diagrams drawn by code, all 360 units wide: the depth each colour reaches, a
  balloon at four depths, the share of each gas in air, the deepest places beside Everest, a hundred squares of extra
  heat, the deepest recorded dives, two hammerhead heads and the overlap of a shark's two eyes.
- v0.17 · 2026-12-28 · The landing's introduction comes from the content's `science.json` and shows once its review is
  recorded.
- v0.16 · 2026-12-27 · The way into Science: a tree of sections and science articles replaces the rail of pills and
  the section cards; the landing is an introduction with "Also here"; the glossary has a page of its own; the side
  column is 260px from 1200px. Drafted from textual descriptions: the mock-up does not draw it.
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
