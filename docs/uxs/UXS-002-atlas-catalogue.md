# UXS-002 — Atlas catalogue: card and panel

> **Status** · Draft v0.1 · 2026-12-24  
> **Visual fidelity** · Verified against prototype (the mock-up: `vessels.html`, `missions.html`,
> `organizations.html`, `places.html`, `species.html` in `web/mockup/`)  
> **IA anchor** · IA §surfaces/atlas · IA §url-structure · IA §topbar-patterns/global-bar · IA §shared-tokens  
> **Related PRD** · PRD-004  
> **Related ADRs** · ADR-002  
> **Related RFC** · RFC-007 (credits and image variants), RFC-010 (places of interest and tracks)

## Why this UXS exists

Every kind of thing in the Atlas except a feature article is shown one way: a page of cards under a row of kind
tiles, and a panel that opens on a card and is the whole screen on a phone. One contract for five catalogues keeps a
ship, a mission, an institute, a reef and a whale recognisably the same object.

## Principles

- One entry is one screen. The panel is sized so that on a phone it is the screen.
- The picture is the entry. A card and a panel both open on a picture of the thing itself, or on a drawing that says
  it is a drawing.
- A card answers "what is it" in a glance: a name, a kind, two figures, one curious sentence.
- Nothing is said twice. The operator is a chip, not a section; a figure is a tile or a table row, not both.
- Entries are a network. A panel links to the entries it belongs with, by name.
- Every picture and every fact says where it comes from.

## Scope

In scope · the catalogue page (head, kind tiles, count, grid of cards) and the entry panel (head, picture, tabs and
their contents), on desktop and phone, for research assets, missions, organizations, places and species.  
Non-goals · the feature article (UXS-001); the Atlas index page; the Globe's own panel for a place; how an entry is
researched and its pictures chosen (the catalogue entry and picking pictures recipes).  
Boundary note · Behaviour rules belong in an RFC, not here. How the panel opens and closes, what a thumbnail does to
the picture, when a video's player loads and how the address changes are RFC-007 content and the pages' own code.

## Theme

Dark only. The catalogue sits on the deep ground of the Globe; it does not follow the viewer's light or dark setting.
A species plate keeps its own cream paper inside the dark card.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--rule`, `--gutter`, and the display, text and mono families of IA
§shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| page ground | `#050b14` | The whole page, to its bottom edge |
| card ground | `rgba(10, 24, 38, 0.85)` | A card |
| panel ground | `#071322` | The entry panel |
| scrim | `rgba(2, 6, 12, 0.55)` | Over the page behind an open panel |
| `--org` | per organization | The operator's colour: its chip, a card's hover and selected border, a link's tint |
| soft ink | `#cfe3ea` | The curio line and tile counts |
| status active | `#8fd17a` | Active, running |
| status retired | `#ffb86b` | Retired |
| status historic | `#9db3bf` | Historic, completed |
| status caution | `#ffd166` | Status to verify; installed, not yet lived in |
| plate paper | `#f4efe4` | Behind a species plate |

The accent is amber. No turquoise appears anywhere in the interface (owner, 2026-12-24).

Type: an entry's name in the display family, 1.25rem on a card and 2rem in the panel; chips, figures, tab labels,
counts and every reference line in the mono family, upper case where they are labels, letter-spaced 0.06em to 0.08em.

## Layout

```text
┌────────────────────────────────────────────────────────────┐
│ Atlas / Research assets                                    │
│ Title                                                      │
│ one or two lines on what the list is                       │
│ ┌─All──┐ ┌─Ships┐ ┌─Crewed┐ ┌─Robots┐ ┌─Habitats┐          │  kind tiles
│ │ ▚▚   │ │ photo│ │ photo │ │ photo │ │ photo   │          │
│ └──────┘ └──────┘ └───────┘ └───────┘ └─────────┘          │
│ 32 RESEARCH ASSETS                                         │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       ┌────┴─────────────┐
│ │ picture 16:10│ │             │ │             │       │ [ORG] [KIND] [×] │
│ │ Name    years│ │             │ │             │       │ Name             │
│ │ [ORG][STATUS]│ │             │ │             │       │ curio            │
│ │ fig  fig  fig│ │             │ │             │       │ picture 16:10    │
│ │ curio        │ │             │ │             │       │ credit line      │
│ └─────────────┘ └─────────────┘ └─────────────┘       │ OVERVIEW STORY … │
│                                                        │ three tiles      │
│                                                        │ paragraphs       │
│                                                        │ links to entries │
└────────────────────────────────────────────────────────┴──────────────────┘
```

| Region | Rule |
|---|---|
| Kind tiles | One row of up to six equal tiles, 108px high at least, each a photo of that kind under a dark gradient with the kind's name and its count. "All" is first and shows four pictures in a square. A tile exists only for a kind that has an entry. Three across below 1000px, two below 600px. |
| Count | The number in ink at 1.4rem, the noun in mono capitals beside it. |
| Grid | Cards at least 260px wide filling the row, 16px apart. |
| Card | A picture at 16:10, cropped on its recorded focal point; then the name with its years at the right; chips for the operator, where there is one, and the status; a row of figures over a hairline (three for assets, two elsewhere); the curio line. Corner radius 14px, one hairline border. |
| Stand-in picture | An entry with no picture at the bar shows the blueprint drawing of its kind, with a caption in the panel saying it is a typical one and not the entry itself. Places and species never show one. |
| Panel | Fixed to the right edge, full height, 520px wide or the viewport if narrower, scrolling inside itself, over a scrim. Below 600px it is the whole screen with no left border. |
| Panel head | Chips first: the operator, linking to its own entry, then the kind and the status. Then the name, the curio line, and a square close button at the top right. No copy-link button and no "Run by" section. |
| Panel picture | One picture at 16:10 (16:9 below 560px), radius 12px, with its credit line under it in the reference style. |
| Tabs | One row, never wrapping: Overview, Story, Missions, Pictures, Data, Sources. Story and Missions exist only when the entry has one; Pictures carries its count. The chosen tab is in the accent with a 2px underline. Below 560px the labels tighten to fit six, each at least 44px high, and the row fades at its right edge if it still overflows. |
| Overview | One row of exactly three tiles (for an asset: depth, built, in service), then the overview paragraphs, then links to related entries as tinted pills, then a "Read" block when a feature article exists. |
| Story | For an expedition or a dive: one drawing in a story style with its caption, then six to eight dated beats, each a date in mono, a short title and two or three sentences. |
| Missions | One row per mission, when an entry has any. |
| Pictures | Thumbnails only: the entry's own, then those of what it links to, then videos marked with a play sign. Five items at most. |
| Data | A table of every figure, label left and value right. |
| Sources | The pages the facts were read on, as links, then a note on how they were read. |
| Reference style | Every credit, caption source and note on sources is one style wherever it sits: mono, 0.72rem, `--muted`, breaking anywhere. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. "All" is the chosen tile; no panel is open. |
| Hover | A card rises 2px and its border takes `--org`. A tile's picture brightens. Links underline. |
| Active | The chosen tile has an accent border. The card whose panel is open has a border and a 1px ring in `--org`. The chosen tab is in the accent with its underline. The chosen thumbnail is outlined. |
| Focus | A 2px outline in the accent, offset 3px, on every tile, card, tab, link and the close button. A focused card also takes the hover appearance. |
| Disabled | No control is shown disabled: a tile for a kind with no entry, and a Story or Missions tab with nothing behind it, are absent. |
| Loading | A picture holds its 16:10 box on the card ground until it arrives. A video shows its poster until the reader chooses it. |
| Empty | A filter cannot be empty, because a tile exists only for a kind with entries. An entry with no pictures keeps its Pictures tab, which reads "No openly licensed picture yet." One with no source links shows only the note on how its facts were read. |
| Error | A picture that fails leaves its box and its credit line. An address that names no entry shows the catalogue with no panel. |

A status says what is true today and takes one of four colours. An entry not yet checked against a source is not
shown in the first release (owner, 2026-12-24); the mock-up's "to verify" mark has no place in the product.

## Accessibility

- Tiles, cards, tabs and the close button are buttons or links with visible focus; a card is one control with one name.
- The tab row is a tab list; each panel section is labelled by its tab.
- The open panel holds focus, closes on Escape and returns focus to its card. The page behind does not scroll.
- Every picture has a text alternative that names the thing; a stand-in drawing says it is a drawing of a typical one.
- Status is given in words on the chip; colour only repeats it.
- Touch targets in the tab row are at least 44px high on a phone.
- No horizontal page scroll at 390px, in the page or in the open panel.

## Acceptance criteria

- [ ] The page ground is dark to the bottom edge at every width.
- [ ] A tile exists for every kind that has an entry and for no other; "All" shows four pictures.
- [ ] No two cards on a page show the same picture.
- [ ] The panel's first row of figures is exactly three tiles on one row.
- [ ] The operator appears once in a panel, as the first chip.
- [ ] All tabs are reachable at 390px, and none is covered by the picture.
- [ ] Every picture carries author, licence and a link to its source; every drawing says it is ours.
- [ ] Every reference line uses the reference style.
- [ ] No turquoise is used.
- [ ] The pages have no horizontal scroll at 390px and no console errors.
- [ ] Each of the eight states above matches the mock-up.

## Changelog

- v0.1 · 2026-12-24 · Written from the mock-up after the owner's reviews of the card, the panel, its tabs, the
  tiles, the stand-in drawings and the phone layout. Not yet checked in the mock-up: that the open panel holds focus
  and returns it; that no two cards share a picture on the Organizations page, where ten entries still borrow one.
