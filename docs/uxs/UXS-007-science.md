# UXS-007 — Science

> **Status** · Draft v0.4 · 2026-12-25  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/science.html`, the glossary in
> `mockup.js`, `base.css`, `flavors.css`)  
> **IA anchor** · IA §surfaces/science · IA §url-structure · IA §navigation · IA §shared-tokens  
> **Related PRD** · PRD-005, PRD-006 (the light and pressure instruments)  
> **Related ADRs** · ADR-002, ADR-011  
> **Related RFC** · RFC-012 (search lands on a term), RFC-015 (the web application), RFC-018 (the instruments' figures)

## Why this UXS exists

Science is where every "why" on Bathys ends. This contract fixes how the ocean in section, an opener with its
instrument, a chapter's article and a glossary term look, so that each reads as an explanation with its source and
none as a textbook.

## Principles

- The page goes down: the first thing on it is the water, darker with every zone.
- An article is a picture, a paragraph, where the facts come from, and a way onward.
- One word has one meaning, in one place.
- An instrument stands with the words that explain it.
- Long reading stays narrow: no paragraph is wider than 66 characters.

## Scope

In scope · the Science page: head, the ocean in section, the row of seven words, the seven openers and the three
instruments placed in them (D44, D45, D58), the chapter index, the four chapters and their articles, the glossary and
its letter index, and the page as it looks on arrival at an opener, chapter, article, zone or term.  
Non-goals · the top bar, bottom bar, footer and the Science Lens (UXS-003); an instrument's own appearance (UXS-008);
the writing of an opener, article or term.  
Boundary note · Behaviour rules belong in an RFC, not here. How the page moves to an anchor belongs to RFC-015, what
search finds here to RFC-012, and what an instrument computes to RFC-018.

Not drawn, so not specified: the six pillars of BA-02 §7 and their live charts (after V1, D5); a current word in the
row; a mark on an article reached by its address; a way back to the top from the glossary.

## Theme

Dark only. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds stay (D46). The ground is
the one the Atlas uses: `#061626` at the top through `#050b14` to `#030913`, fixed behind the
page, with a faint amber glow at the upper right and a faint green one at the lower left.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--rule`, `--link`, `--gutter`, `--radius-ctl`, and the display, text and mono
families of IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| zone 1 ground | `linear-gradient(#0d4a66, #0b3550)` | Sunlit |
| zone 2 ground | `linear-gradient(#0b3550, #08213a)` | Twilight |
| zone 3 ground | `linear-gradient(#08213a, #040f1f)` | Midnight |
| zone 4 ground | `linear-gradient(#040f1f, #000)` | Abyss and trenches |
| sunlit text | `#d3e7ee` | Depth and line on zone 1, where `--muted` is too weak |
| light colours | `#ff5a4a`, `#ff9a3c`, `#ffd84a`, `#5ef2a0`, `#3fa0ff` | The five bars of the light picture, red to blue |
| bar text | `#03131c` | A colour's name on its bar |
| diagram ground | `#061626` | Behind the two drawn diagrams |

## Layout

```text
960px and up (page up to 1240px)
┌────────────────────────────────────────────────────────────┐
│ Science                                                    │
│ How the ocean works, zone by zone …                        │
│ ┌ Sunlit              0–200 m          one line          ┐ │  the section,
│ │ Twilight            200–1,000 m      one line          │ │  each band
│ │ Midnight            1,000–4,000 m    one line          │ │  taller than
│ └ Abyss and trenches  4,000–10,935 m   one line          ┘ │  the one above
│ zone depths are conventional bands …                       │
│ (Light)(Pressure)(Temperature)(Currents)(Chemistry)(Life)(Sound)
│ Light, 101                   │ █ red                       │
│ two paragraphs               │ ██ orange …                 │
│ ┌ TRY IT: light at depth ┐   │ 0 m ─ 150 m ─ 300 m         │
│ └────────────────────────┘   │ source                      │
│ ────────────────────────────────────────────────────────── │
│ Pressure, 101                │ ┌ TRY IT: pressure ──────┐  │
│ two paragraphs               │ └────────────────────────┘  │
│ ────────────────────────────────────────────────────────── │
│ Temperature, 101             │ Go on: link · link · link   │
│ two paragraphs               │                             │
│ … Currents, Chemistry, Life alike                          │
│ ────────────────────────────────────────────────────────── │
│ Sound, 101                   │ ┌ TRY IT: time an echo ──┐  │
│ two paragraphs               │ │                        │  │
│ Go on: link · link           │ └────────────────────────┘  │
│ Chapters                                                   │
│ The seafloor · Ocean heat · Watching the ocean · Life      │
│ The seafloor                                               │
│ [picture 260px]  Title                                     │
│  caption         paragraph                                 │
│                  onward link    source                     │
│ Glossary                                                   │
│ A  B  C  D …                                               │
│ A                                                          │
│ Term (240px)     definition. See also: …                   │
└────────────────────────────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Head | "Science" in the display family, `clamp(2.3rem, 5vw, 3.6rem)`; one line in `--muted`, at most 60 characters wide. |
| Section | Four bands in one block with 18px corners, each a link, padding 26px by 24px, at least 110, 140, 170 and 200px high. Zone name in the display family at 1.5rem; depth in mono; one line. From 760px the columns are 16rem, 10rem and the rest; below, name and depth share a row and the line runs under both. A stamp under the block says that the bands are conventional. |
| Word row | Seven pills, Light, Pressure, Temperature, Currents, Chemistry, Life, Sound (D45, D58), at least 40px high, 6px apart, wrapping, hairline border, `--muted`. Each leads to its opener. None is marked as current. |
| Opener | One block per word, in the row's order, its heading "Word, 101" at 1.8rem, paragraphs at most 60 characters wide. From 960px two equal columns, 32px apart, both from the top; one column below. A hairline separates an opener from the one above, 56px above the line and 40px below it. |
| Light, 101 | Left: the heading, two paragraphs, then the light instrument. Right: the light picture. No "Go on" line. |
| Pressure, 101 | Left: the heading and two paragraphs. Right: the pressure instrument. No "Go on" line. |
| Temperature, Currents, Chemistry, Life | Left: the heading and two paragraphs. Right, at the top: the "Go on" line. |
| Sound, 101 | Left: the heading, two paragraphs, then the "Go on" line. Right: the echo timer. |
| "Go on" line | In the stamp style: "Go on:" and links in `--link` with a middle dot between them. Temperature: Sea surface temperature, Marine heatwaves, Below the surface. Currents: Argo, Migrations. Chemistry: Vents, Bleaching. Life: the Life chapters, Vents. Sound: Mapping the seafloor, Tracking. Each leads to a chapter or article on this page. |
| Instrument in an opener | A small heading in mono capitals 0.72rem weight 600, letter-spaced 0.08em, `--muted`, "Try it: light at depth", "Try it: pressure at depth" or "Try it: time an echo", 10px under it. The three stand in one kind of card, as UXS-008 draws it, with 18px of margin above, in either column. |
| Light instrument | "Depth" and its value, the slider, five named colour swatches and a stamp: a colour is shown while more than about 1% of it is left in the clearest ocean water; faint blue goes far deeper; coastal water differs. The colours go at 15, 20, 45, 70 and 250 m. |
| Pressure instrument | "Depth" and its value, the slider, the large figure in bar and a stamp with the rule. |
| Echo timer | "Depth of the seafloor" and its value, the slider, the large figure in seconds in the style of the pressure figure, and a stamp: down and back, straight below the ship, at 1,500 m/s. |
| Light picture | Five bars 8px apart, each as long as the depth at which about 1% of its colour is left (15, 20, 45, 70 and 250 m; 5, 7, 15, 23 and 83% of the width, never under 70px), flat colour, rounded at the right end, the colour's name in bar text at 0.85rem. A mono axis, 0, 150 and 300 m, and a stamp with the wavelengths and the source. |
| Chapter head | Heading "Chapters" at 1.8rem, one line in `--muted`, then the four chapter names as links, 22px apart, 0.95rem. 72px above it. |
| Chapter | Title in the display family at 1.45rem, one line in `--muted` at most 62 characters wide, then its articles 28px apart. |
| Article | From 700px a 260px figure column and the text, 22px apart, both from the top; below, the figure above the text. An article with no figure is text across the full width. |
| Article figure | A photograph, one of our renders or a drawn diagram, at 16:10, cropped to cover, radius 10px, with its credit or provenance in the stamp style under it. |
| Article text | Title 1.15rem, one paragraph at most 66 characters wide, then a wrapping row: the links onward in `--link`, and the source as a stamp. |
| Glossary | Heading 1.8rem, one line in `--muted`, 72px above it. A letter index in mono, wrapping. Each letter as a heading in `--accent`, display family 1.3rem. |
| Term | From 700px a 240px column for the term, weight 600, and the definition at most 66 characters wide, 22px apart; below, one above the other. Terms 14px apart. "See also" ends a definition in `--muted`, as words and not links. |

The four chapters and their thirteen articles: The seafloor (mapping, ridges and vents, wrecks as reefs); Ocean heat
(temperature and anomaly, marine heatwaves, coral bleaching, temperature below the surface); Watching the ocean (Argo
floats, research ships and their robots); Life (hammerheads, why animals migrate, how animals are followed, mantas).

### Arriving from somewhere else

A Lens note, a search result, a Home zone, a word in the row and a link in an article all name a place on this page.

| Arrival | Address | What the reader sees |
|---|---|---|
| A term | `/science#gl-…` | The term near the top of the screen inside a 1px `--accent` outline, 6px off it, radius 4px. |
| An opener | `/science#light`, `#pressure` and the others | The page scrolled so that the opener starts at the top edge. |
| A chapter or article | `/science#…` | The page scrolled so that it starts at the top edge. It looks no different from its neighbours. |
| A zone | `/science#sunlit` and the others | The page scrolled to that band. It looks no different. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout, from the top. No word is current. The light and pressure instruments open at 10 m, all five colours lit and "2 bar"; the echo timer at 1,000 m, "1.3 s". |
| Hover | A zone's name turns `--accent`. A link turns `--accent`. A word in the row does not change. |
| Active | A term that is the target of the address is outlined. A slider being dragged and a colour that is gone look as in UXS-008. |
| Focus | A 2px `--accent` outline, offset 3px, on zones, words, links and the three sliders. |
| Disabled | No control is drawn disabled. |
| Loading | A picture loads as it comes near; no placeholder is drawn. The instruments wait for no data. |
| Empty | Not drawn: an opener with no text, shown as its heading and a stub line. All seven openers have their text, and V1 does not ship this state (D45, D58). |
| Error | Not drawn: a failed picture, an address that names no chapter or term. |

## Accessibility

- `--muted` is above 5.8:1 on zones 2 to 4; on zone 1 the sunlit text is used and is above 7:1. Bar text is above 6:1
  on each of the five colours.
- The section has a heading that is not shown and is read as a list of four links.
- Each slider is named for its instrument, not "Depth" alone, and the answer it changes is announced (UXS-008).
- The light picture and both diagrams have a text alternative that states their numbers; the light picture also names
  each colour in words.
- Headings step down without a gap: page, opener, instrument, and page, section, chapter, article.
- Words in the row, letters in the index and links under an article or in a "Go on" line are at least 44px to touch on a phone, though the
  mock-up draws the words at 40px and the letters at the height of one line.
- Text inside a diagram is at least 12px at 390px and at 1240px.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] The four zones carry the names and depths of Home, and each band is taller than the one above.
- [ ] Every article names where its facts come from, and every picture who made it.
- [ ] No figure, chart or sentence reads "sample", "to verify" or "to write".
- [ ] The row holds seven words and each leads to its own opener (D45, D58).
- [ ] Every opener has its text (D45, D58).
- [ ] The light instrument is in "Light, 101" and the pressure instrument in "Pressure, 101", and no link on the page
  leads to the Lab (D44).
- [ ] The echo timer is in "Sound, 101", in the same kind of card as the other two.
- [ ] Temperature, Currents, Chemistry, Life and Sound each end with a "Go on" line whose links land on this page.
- [ ] Every glossary term has its own address, and arriving at it shows it outlined.
- [ ] Every chapter and article that the Lens or search names can be reached by its address.
- [ ] At 390px an article reads picture, then text; a term reads word, then definition.
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each drawn state above matches the mock-up.

## Changelog

- v0.4 · 2026-12-25 · All seven openers written: the regions of each, the three instruments, the echo timer among
  them, and the "Go on" line; the light picture's axis, bars and cut-offs; the stub is left only as the Empty state,
  not drawn. The page and stylesheets were read as code and not opened in a browser.
- v0.3 · 2026-12-25 · Seven words, each with an opener (D45, D58); the two instruments inside the openers on light and
  pressure, and no link to the Lab (D44); the stub as the Empty state V1 must not ship; the colour rule reworded (D46).
  O62 is closed. The page and stylesheets were read as code and not opened in a browser.
- v0.2 · 2026-12-25 · Checked against the decisions and the mock-up as it is: the pillars' place after V1 cited (D5) and
  the word row's open question named (O62). The visual contract is unchanged. The page, script and stylesheets were
  read as code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up. The page, script and stylesheets were read as code and not opened in a
  browser. That a term built by script is outlined on arrival is therefore unchecked.
