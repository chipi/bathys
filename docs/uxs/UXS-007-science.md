# UXS-007 — Science

> **Status** · Draft v0.2 · 2026-12-25  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/science.html`, the glossary in
> `mockup.js`, `base.css`, `flavors.css`)  
> **IA anchor** · IA §surfaces/science · IA §url-structure · IA §navigation · IA §shared-tokens  
> **Related PRD** · PRD-005  
> **Related ADRs** · ADR-002, ADR-011  
> **Related RFC** · RFC-012 (search lands on a term), RFC-015 (the web application)

## Why this UXS exists

Science is where every "why" on Bathys ends. This contract fixes how the ocean in section, a chapter's article and a
glossary term look, so that each reads as an explanation with its source and none as a textbook.

## Principles

- The page goes down: the first thing on it is the water, darker with every zone.
- An article is a picture, a paragraph, where the facts come from, and a way onward.
- One word has one meaning, in one place.
- Long reading stays narrow: no paragraph is wider than 66 characters.

## Scope

In scope · the Science page: head, the ocean in section, the row of six words, "Light, 101", the chapter index, the
four chapters and their articles, the glossary and its letter index, and the page as it looks on arrival at a chapter,
article, zone or term.  
Non-goals · the top bar, bottom bar, footer and the Science Lens (UXS-003); the Lab's instruments (UXS-008); the
writing of an article or a term.  
Boundary note · Behaviour rules belong in an RFC, not here. How the page moves to an anchor belongs to RFC-015, and
what search finds here to RFC-012.

Not drawn, so not specified: the six pillars of BA-02 §7 and their live charts (after V1, D5); what five of the six
words under the section open (open: O62); a mark on an article reached by its address; a way back to the top from the
glossary.

## Theme

Dark only. The ground is the one the Atlas uses: `#061626` at the top through `#050b14` to `#030913`, fixed behind the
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
│ (Light) (Pressure) (Temperature) (Currents) (Chemistry) (Life)
│ Light, 101                   │ ████ red                    │
│ two paragraphs               │ ████████ orange …           │
│ Try it in the Lab            │ 0 m ─ 50 m ─ 100 m          │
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
| Word row | Six pills at least 40px high, 6px apart, wrapping, hairline border, `--muted`; the current one, Light, in `--ink` with an `--accent` border. |
| Light, 101 | Heading 1.8rem, paragraphs at most 60 characters wide, a link to the Lab. From 960px two equal columns, text left; one column below. |
| Light picture | Five bars 8px apart, each as long as the depth its colour reaches (5, 15, 30, 50 and 100% of the width, never under 70px), flat colour, rounded at the right end, the colour's name in bar text at 0.85rem. A mono axis, 0, 50 and 100 m, and a stamp with the source. |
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

A Lens note, a search result, a Home zone and a link in an article all name a place on this page.

| Arrival | Address | What the reader sees |
|---|---|---|
| A term | `/science#gl-…` | The term near the top of the screen inside a 1px `--accent` outline, 6px off it, radius 4px. |
| A chapter or article | `/science#…` | The page scrolled so that it starts at the top edge. It looks no different from its neighbours. |
| A zone | `/science#sunlit` and the others | The page scrolled to that band. It looks no different. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout, from the top. "Light" is the current word. |
| Hover | A zone's name turns `--accent`. A link turns `--accent`. |
| Active | The current word has `--ink` text and an `--accent` border. A term that is the target of the address is outlined. |
| Focus | A 2px `--accent` outline, offset 3px, on zones, words and links. |
| Disabled | No control is drawn disabled. |
| Loading | A picture loads as it comes near; no placeholder is drawn. |
| Empty | Not drawn: the page is written, and has no empty case. |
| Error | Not drawn: a failed picture, an address that names no chapter or term. |

## Accessibility

- `--muted` is above 5.8:1 on zones 2 to 4; on zone 1 the sunlit text is used and is above 7:1. Bar text is above 6:1
  on each of the five colours.
- The section has a heading that is not shown and is read as a list of four links.
- The light picture and both diagrams have a text alternative that states their numbers; the light picture also names
  each colour in words.
- Headings step down without a gap: page, section, chapter, article.
- Words in the row, letters in the index and links under an article are at least 44px to touch on a phone, though the
  mock-up draws the words at 40px and the letters at the height of one line.
- Text inside a diagram is at least 12px at 390px and at 1240px.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] The four zones carry the names and depths of Home, and each band is taller than the one above.
- [ ] Every article names where its facts come from, and every picture who made it.
- [ ] No figure, chart or sentence reads "sample" or "to verify".
- [ ] Every glossary term has its own address, and arriving at it shows it outlined.
- [ ] Every chapter and article that the Lens or search names can be reached by its address.
- [ ] At 390px an article reads picture, then text; a term reads word, then definition.
- [ ] No turquoise is used.
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each drawn state above matches the mock-up.

## Changelog

- v0.2 · 2026-12-25 · Checked against the decisions and the mock-up as it is: the pillars' place after V1 cited (D5) and
  the word row's open question named (O62). The visual contract is unchanged. The page, script and stylesheets were
  read as code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up. The page, script and stylesheets were read as code and not opened in a
  browser. That a term built by script is outlined on arrival is therefore unchecked.
