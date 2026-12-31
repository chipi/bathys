# UXS-020 — Pulse, slow changes

> **Status** · Draft v0.2 · 2026-12-30  
> **Visual fidelity** · Verified against prototype (the owner's drawings of the page and the working cut, compared with
> the built page at 1440 and 390 px)  
> **IA anchor** · IA §surfaces/pulse · IA §url-structure · IA §shared-tokens  
> **Related PRD** · PRD-002  
> **Related ADRs** · ADR-002  
> **Related RFC** · RFC-023 (the slices, the month and the records), RFC-014 (their sources), RFC-022 (the bundle's
> routes)

## Why this UXS exists

A change too slow to see has to be drawn so that a reader can tell what is an average of many years, what is one
month, and what was hardly measured. This contract fixes that, and the cut through the sea that carries it.

## Principles

- The sea is shown from the surface to the floor, along a line the reader may choose.
- Grey is water that was hardly measured. No colour is invented for it.
- Every number beside a comparison is of the same kind as what it is compared with, and the value itself is given
  with the difference.
- A filled area stands on zero, and the zero is named.
- The newest month is named with its month and year.

## Scope

In scope · the page at `/pulse/slow-changes`, desktop and phone.  
Non-goals · the Heat and Ice views; how the numbers are computed (RFC-023).  
Boundary note · Behaviour rules belong in an RFC, not here.

## Theme

Dark only, on a blue ground that pales towards the sea's surface.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--gutter`, and the text family of IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| oxygen | from deep violet (none) to pale blue (rich) | The cut and the maps |
| temperature | from deep blue (cold) to red (warm) | The cut |
| salt | from pale green (fresher) to pink (saltier) | The cut |
| difference | blue (cooler), bone (none), orange to dark red (warmer) | The change and the month |
| unmeasured | `#3a546a` | Hardly measured |
| floor | near black, lit at its edge | The sea floor in the cut |

## Layout

```text
900px and up
┌────────────────────────────────────────────────────────────┐
│ Heat  Ice  Slow changes                        [world map] │
│ The sea is changing too slowly to see.                     │
│ ~~~~~~~~~~~~~~~~~~ surface ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ │
│            the sea cut open, 550px, with captions          │
│ cuts                                       what the colour │
│ colours of the cut                      floor · upper 500  │
│ the sentence about this cut                         legend │
│ three figures                                              │
│ Four slow changes, then one stripe a year                 │
│ Where the sea can hardly breathe: a map at 400 m           │
└────────────────────────────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Map | 330px wide at the upper right, the line of the cut and its two ends. A reader draws on it, drags an end, or moves an end with the arrow keys. Below 900px it stands under the headline at full width. |
| Cut | 550px high, 420px below 900px. The depth scale is stretched near the surface. Depth lines, the Equator and the southern capes above the surface, the oceans' names, our places near the line (at most seven, with the count where more are near), the names of the two ends. |
| Path and captions | Around the world, oxygen, to the floor: a dotted path of the deep water with three captions, and the words that it is simplified. The oceans carry two captions each. Below 900px the captions are a list under the picture. |
| Choices | Words with an amber rule under the chosen one: the cuts, the colours, the depth. |
| Headline | "The sea is changing too slowly to see." over the four lasting colours. Over the newest month, its own: far warmer or far cooler than usual below the surface where the cut holds 3 °C or more either way at 50 m or deeper, otherwise the month's name. The opening sentence under the picture follows the depth chosen. |
| Sentence | What this cut holds, worked out from it, with the value where a difference is said. |
| Four changes | One axis of years: heat and sea level filled from the level of their first year, acidity as each voyage with the line through them, oxygen as two ends with dots between, no fill and nothing read between them. |
| Map at 400 m | Full width, with its key. |
| Sources | At the foot: each source, what its numbers are and how far they reach. |

## Reading and looking closer

| Part | Rule |
|---|---|
| Moment | A finger, the pointer or the arrow keys set one upright line in all four charts. Each says its value, the date as fine as its source, and the difference from the first value of the years shown; "not measured yet" before a series begins. Lifting the finger, or leaving, gives the newest values back. A sideways finger reads; up or down scrolls the page. |
| Years | All, Since 1993, 20 years, 10 years, as words with an amber rule. The scale follows, with round numbers; a filled area keeps its zero. |
| Look closer | One chart opens in place to 320px and the others fold to their headings. It draws the finest record its source gives: heat by quarter, sea level about every ten days, each voyage. |
| Under it | At the start, at the end, change, pace over ten years, the fastest ten years where the stretch is long enough, highest and lowest, all of the years shown; for oxygen the margin of the study and why no year is drawn. Two or three sentences, the science article where there is one, and for the sea level two numbered marks, each with its source. |
| Depth | The atlas holds nothing below 5,500 m: water deeper is grey, the key says so, and no figure is read from there. |
| Heat | Said first as years of the world's energy use, to one figure; the joules second. |

The chart that is read (`LineChart`) and the sums of a series (`series.ts`) are shared, for other charts of Pulse.

## Component states

| State | Appearance |
|---|---|
| Default | The chosen word white with an amber rule; others pale blue |
| Hover | The pointer over the cut shows depth, the water there and the position |
| Active | A line being drawn follows the pointer, the cut painted at half its fineness |
| Focus | An amber outline on words and on the cut; an amber ring on an end of the line |
| Disabled | None: a colour with no data is not named |
| Loading | "Loading." on the picture until what is drawn is what was chosen; every word, key and mark speaks of what is drawn |
| Empty | A record that is not shown leaves no row and no figure |
| Error | "The data could not be loaded." with "Try again"; what was drawn stands, with its own words |

## Touch and return

- A finger moving up or down over the map scrolls the page; a line is drawn by a sideways movement or by an end. A
  tap draws nothing.
- The last line a reader drew is what "Your own cut" brings back; before one it crosses the open North Pacific.
- The rows of choices are named Cut, Colour and Depth. Below 900px they stand directly under a lower picture.
- The open chart, the years chosen and the reader's line are there again on the way back from another page.
- Escape puts a reading away, and a second closes the opened chart.
- A newest month that is past its time says so.

The key of the cut's colours stands directly under the cut. Under the three figures the line all views share says
the newest month, that it is preliminary and what usual means. Above the last row one quiet line leads to the page of the floats under What we watch (UXS-022). The last row leads
to a science article and a story.

## Accessibility

- The cut, the map's ends and every choice work by keyboard; arrow keys read the water at a place, said aloud.
- Each drawing has words: the captions, the sentence about the cut, the key, a table behind the stripes.
- Text on the pale surface is dark ink; on the sea it is white with a dark edge, at least 4.5:1.
- Targets of 44px for every word that is pressed. Nothing moves by itself.

## Acceptance criteria

- A cut across the Challenger Deep reads about 10,900 m.
- Each cut, colour and depth has an address, and opening it shows the same view.
- The page's first load stays within 700 KB.
- No horizontal scroll at 390px.
