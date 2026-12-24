# UXS-006 — Stories: index, story and tour player

> **Status** · Draft v0.1 · 2026-12-24  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/stories-index.html`, `stories.html`,
> `tour.js`, `mockup.js`, `base.css`, `flavors.css`)  
> **IA anchor** · IA §surfaces/stories · IA §url-structure · IA §shell-regions · IA §shared-tokens  
> **Related PRD** · PRD-003  
> **Related ADRs** · ADR-002, ADR-011  
> **Related RFC** · RFC-008 (episodes, stages, narration and resume), RFC-007 (credits)

## Why this UXS exists

Stories is where Bathys is read from start to end, and the tour is where it is watched. Both need a player that leaves
the thing being told in view, and a page that shows its sources while it tells.

## Principles

- One column of reading. Nothing competes with the text beside it.
- A claim can be checked where it is made.
- A player is small, always reachable and never the subject of the screen.
- Depth is literal: a collection's mark says how deep its subject lies.
- What was drafted by a machine says so where it is heard.

## Scope

In scope · the Stories index, one story page with its player, and the tour player that runs over the Globe, on desktop
and phone.  
Non-goals · the "Take the tour" button's place on the Globe (UXS-004); the evidence drawer and the shell
(IA §shell-regions, UXS-003); the feature article (UXS-001); the dated story inside an Atlas entry (UXS-002); how a
story or a script is written.  
Boundary note · Behaviour rules belong in an RFC, not here. What a player does over time, how stages drive the Globe,
keyboard sequences, voice and resume are RFC-008 content.

Not drawn yet, so not specified: a collection's own page and its list of stories; the end of a story and its list of
sources; captions, transcript and pause states of the story player; a page for an episode's transcript; a speed
control; the Cousteau collection's own look.

Science Lens · the story's headings, linked names and chart captions, and the tour's caption box, leave room for one
annotation of the Lens. UXS-003 draws it.

## Theme

Dark only. The index sits on the ground of the Atlas pages; a story sits on the Register 2 ground, `#040e1b`.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--rule`, `--link`, `--gutter`, `--ui-bg`, `--ui-blur`, `--radius-ctl`, `--chart`,
`--chart-fill`, `--c-place`, `--c-species`, and the display, text, name, label and mono families of IA
§shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| label text | `#7fa2b2` | Upper-case labels |
| depth bar | `linear-gradient(#f2b84b, #0b2a3a 50%, #000)`, 10px wide | A story's or a collection's depth |
| depth dot | 14px glow, white into `#8fd17a` | Where on the bar it lies |
| `--radius-img` | `14px` | The story's opening photograph |
| player ground | `#071322` | The tour player |
| caption ground | `rgba(255, 255, 255, 0.05)` | The tour's current line |
| transcript ink | `#cfe3ea` | The tour's transcript |

## Layout

```text
index (up to 1240px)            story, 960px and up
┌──────────────────────────┐    ┌────────┬───────────────────────────┐
│ Stories                  │    │ photo  │ Title                     │
│ one line                 │    │ 300px  │ STORY · chapters · sources│
│ ├─●  LABEL               │    │ credit │ standfirst · published    │
│ │    Featured title      │    ├────────┴───────────────────────────┤
│ │    standfirst · date   │    │ 1 name  2 name  3 name  4 name     │
│ Collections              │    ├────────────────────────────────────┤
│ ├─●  name                │    │          text column, 700px        │
│ │    line · count        │    │          heading, text, note,      │
│ │    credit              │    │          chart and caption         │
│ …                        │    │   ( ▶  ──|──|──|──  1:12 / 6:40 )  │
└──────────────────────────┘    └────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Index head | Title `clamp(2.3rem, 5vw, 3.6rem)`; one line in `--muted`, at most 60 characters wide. |
| Featured story | One link between two hairlines: the depth bar in a 70px column, then the label (collection, chapters, sources), the title at `clamp(1.8rem, 4vw, 2.8rem)`, the standfirst in `--muted` 1.1rem at most 58 characters wide, and a date stamp. |
| Collections | Heading 1.4rem, then one link row per collection over a hairline: depth bar, name at 1.35rem, one line with the story count in `--muted`, a credit stamp. Four collections: Cousteau, Living under the sea, The deep, Data stories. |
| Story opening | Photo at 3:2 with `--radius-img`, its lower third fading into the ground, never wider than 300px, the credit under it in `--muted` 13px. From 960px it stands left of the title, bottom-aligned; below, above it. Title `clamp(2.4rem, 5.6vw, 4.4rem)`; a label line; standfirst 1.2rem `--muted`; a publication stamp. |
| Chapter row | Between two hairlines, wrapping: numbered names at 0.92rem `--muted`, each at least 44px to touch; the current one in `--ink`. |
| Text column | 700px, centred, 1.15rem with a 1.7 line height; chapter headings 1.7rem with 48px above. Names of species and places are italic linked names with a kind dot; a sourced claim ends in a round 24px evidence marker. |
| Note | In the column after its paragraph: the label "Note" and a sentence in `--muted` 0.95rem. |
| Chart | Full column width, 120px high, axis in mono 12px, then a stamp with region, measure, baseline and product. |
| Story player | A pill fixed to the bottom centre, at most 640px wide with 12px clear each side, `--ui-bg` with `--ui-blur`: a 46px round play button, a 4px track filled in `--accent` with a 12px mark at each chapter, and elapsed over total time in mono. 76px up below 900px, 20px above. The page keeps 120px clear under its text. |
| Tour player, wide | Fixed bottom right, 16px in, 360px, on the player ground with a hairline border, 16px corners and a shadow; it scrolls inside when taller than the screen. In order: "Episode n of 6" in mono with a shrink button and a stop button; the episode title 1.3rem; the current line in the caption box at 1rem; a full-width scrubber; a row of buttons; the transcript when opened, at most 200px high; a stamp on what the tour is doing and how its script was made. |
| Tour buttons | Previous, Play or Pause, Next, CC, Voice, Transcript: rounded squares (8px) with a hairline border; Play is filled with `--accent` and wider. |
| Tour player, small | One row: the episode count, expand, stop and Play or Pause. |
| Tour player, phone | Below 700px: 8px from each side, 72px up to clear the phone bar, at most 46% of the screen's height. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. The first chapter is current. The story player shows a play triangle and an empty track. The tour player is absent until the tour is started; a shared address shows it paused. Captions are on and Voice is off. |
| Hover | The featured story's title and a collection row's name turn `--accent`. A link turns `--accent`. A linked name's underline takes its kind's colour. An evidence marker fills with `--accent`. |
| Active | The current chapter is in `--ink`. The tour's playing control shows a pause sign. CC and Voice, when on, have an `--accent` border and text. |
| Focus | A 2px outline in `--accent`, offset 3px, on rows, chapter names, markers and every player control. |
| Disabled | No control is drawn disabled. |
| Loading | Not drawn. The photo's box keeps its 3:2 shape. |
| Empty | Captions off removes the caption box; the player closes up. An empty collection is not drawn. |
| Error | Not drawn: narration that fails to load, a browser with no voice, an address that names no story or episode. |

## Accessibility

- `--ink` and `--muted` are above 6:1 on the story ground; the label text is above 6:1.
- The story player and the tour player are named regions; the current caption line is a polite live region.
- Every player button has a name in words, and CC and Voice carry a pressed state.
- The chapter row is a navigation list; the current chapter is marked as current for assistive technology.
- Every chart and photo has a text alternative.
- Touch targets are at least 44px, including the tour's buttons.
- A player never covers the last line of the page or the footer.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] Every collection row shows its name, its line, its count and its credit.
- [ ] A story's photo carries its author; a chart carries region, baseline and product.
- [ ] Each chapter named in the chapter row exists in the text.
- [ ] The current chapter is distinguishable from the others.
- [ ] Both players sit above the phone bar at 390px and leave the footer readable.
- [ ] The tour player states that its script was drafted with AI and reviewed (ADR-002).
- [ ] No "sample" mark and no "Spot an error?" link is on these pages.
- [ ] No turquoise is used.
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each of the eight states above that is drawn matches the mock-up.

## Changelog

- v0.1 · 2026-12-24 · Written from the mock-up. The pages, scripts and stylesheets were read as code and not opened
  in a browser. Loading and error states are not drawn.
