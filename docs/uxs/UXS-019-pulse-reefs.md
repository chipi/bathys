# UXS-019 — Pulse, reefs

> **Status** · Draft v0.1 · 2026-12-30  
> **Visual fidelity** · Verified against prototype (the owner's drawing of the whole page, compared with the built page
> at 1440 px; the drawing has no phone page, so 390 px is as built)  
> **IA anchor** · IA §surfaces/pulse · IA §url-structure · IA §shared-tokens  
> **Related PRD** · PRD-002  
> **Related ADRs** · ADR-002  
> **Related RFC** · RFC-023 (the reef heat product), RFC-014 (its source), RFC-022 (the bundle's routes)

## Why this UXS exists

Heat at a reef is a number nobody can see. This contract fixes how forty years of it are drawn, and which sentence the
page says of it.

## Principles

- The view has a light of its own: turquoise shallows and a real ocean blue at the top, sinking into the deep as the
  page is scrolled. Peach, coral and pink are heat.
- This is heat, not observed bleaching. The page says so.
- Every sentence is worked out from the day's numbers, or not said.

## Scope

In scope · the page at `/pulse/reefs`, desktop and phone.  
Non-goals · how the numbers are computed (RFC-023); a thread on a reef's own page.  
Boundary note · Behaviour rules belong in an RFC, not here.

## Theme

Dark only, on a ground of its own.

## Tokens

### Inherited from IA

`--accent`, `--gutter`, and the text family of IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| ground | `#0a4a78` to `#050f1c`, top to foot | The page |
| `--muted` | `#d3e8f1` | Quiet text on the blue |
| shallows | `#70deda` | Water under 260 m on the map |
| heat | aqua `#7edcde`, peach `#eeceb2` and `#ffb896`, coral `#ff847a`, pink `#f2587c`, `#b03a94` at 20 and more | A reef's heat weeks |
| no heat now | `#a5f1ea` | A tentacle or a dot under four heat weeks |
| plate | `rgb(6 52 86 / 0.74)` | The display |

## Layout

```text
Pulse, reefs, 900px and up
┌────────────────────────────────────────────────────────────┐
│ Heat  Ice  Reefs                                 [display] │
│            map of the world, the Pacific in the middle     │
│ headline                                              key  │
│ three figures                                              │
│ forty years at the reefs: a thread each, by sea            │
│ the counts by decade                                       │
│ one stripe a year                                          │
│ How they are today: a line a reef, and the sources         │
└────────────────────────────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Map | 660px high. The sea floor and land with 77° N at the top and 27° E at the left, a turn and a seventh of the world. The day's heat between 36° N and 36° S, with a pale line at 4, 8, 12 and 16. Each reef a white dot; from four heat weeks the dot is coral red and larger. |
| Names on the map | Each reef at eight heat weeks or more, the five highest at most, filled to three from four heat weeks. A name stands clear of the others and of the display, or is left out, and the key says how many at eight or more have none. |
| Headline | Worked out (below), at the lower left. |
| Display | A plate at the right: the picker Our reefs, Pacific, Indian Ocean, Atlantic; a sea anemone with a tentacle for each reef, round from west to east, its length today's heat and pale the most of the year, with rings at 4, 8 and 16; under it the count of reefs at eight or more each whole year, filled from zero. |
| Three figures | Reefs at eight or more today, with what a heat week is; the most reefs in one year; the share of all the sea from 30° N to 30° S at four or more; under them, that this is heat and not bleaching. |
| Threads | A thread a reef, grouped by sea, swelling with each year's heat; pale bands for the global bleaching events, named. |
| Decades | The times a reef reached eight or more, in whole blocks of ten years from 1986. |
| Stripes | One a year, the average of the reefs. |
| Today | The twelve with the most heat, two to a row, each a link to its page; how much the others have, and a button that shows them. |
| Phone | The map shows one turn of the world, without names; the display stands under the headline and the key; a reef's name stands over its thread; no horizontal scroll at 390px. |

## Component states

| State | Appearance |
|-------|------------|
| Default | Our reefs chosen, twelve lines of the list. |
| Hover | A reef's line turns its name `--accent`. |
| Active | The chosen word is light with an amber rule under it. |
| Focus | A 2px outline in `--accent` on links, pickers and the button. |
| Disabled | No control is drawn disabled. |
| Loading | The switch and the headline "The heat at our reefs today" on the empty ground, the room below held. |
| Empty | With no reef at four heat weeks the headline says so and the map names none. |
| Error | "The day's data could not be loaded." under the map. |

## Accessibility

- The map and each drawing have a text alternative; the threads and the stripes have tables for a screen reader.
- The display's picker is a tab list moved by the arrows.
- Colour never stands alone: the key names the colours, and every reef's heat is a number in the list.
- Nothing on the page moves by itself.

## Acceptance criteria

- [ ] Every number on the page comes from the day's bundle.
- [ ] Every sentence follows the patterns below, and their tests pass.
- [ ] No console errors and no horizontal scroll at 390px.
- [ ] A first load on a phone within 700 KB.

## As built

The tests are `web/src/lib/components/pulse/reefs/reefs.test.ts`. A heat week is a degree heating week
([BA-00](../concept/BA-00-introduction.md)). "Today" is the bundle's day. "The sea is hot" means Coral Reef Watch's
alert of the day is at Bleaching Warning or higher: the water was at least 1 °C (1.8 °F) above the warmest usual month
in the last seven days. Under it, at 4 heat weeks or more, the sea has "since cooled".

Headline, the first pattern that holds. "Who" is one or two names, else "three of our reefs" and so on. A name that
takes "the" inside a sentence has it from a short list by the reef's id ("the Phoenix Islands", "the Rock Islands in
Palau"):

| Condition | Sentence |
|---|---|
| Some reef at 8 or more, and the sea hot at each of them | "At Phoenix Islands and Komodo the sea is too hot for corals." |
| Some reef at 8 or more, else | "At Komodo the sea has been too warm for corals for too long." |
| Some reef at 4 or more | "At Cabo Pulmo the heat has reached the level where corals are at risk of bleaching." |
| Else | "No reef of ours has built up enough heat for corals to risk bleaching, 29 December." |

| Words | Condition |
|---|---|
| "nearly fifteen", "more than eight", "six" | Heat weeks by the nearest whole number; within 0.15 of it the number alone |
| "six heat weeks, after twenty-four in October" | The year's most is 8 or more and at least twice today's; else "six heat weeks" |
| "; sea since cooled", and in the list "heat built up; the sea has since cooled" | 4 heat weeks or more and the alert of the day under Bleaching Warning |
| "at the level where sensitive corals are likely to die" | 8 or more, not cooled |
| "at the level where corals are at risk of bleaching" | 4 or more, not cooled |
| "some heat, below the bleaching level" · "no heat stress" | Above 0 · 0 |
| "more than in any other year since 1986" | No other year had as many reefs at 8 or more |
| "as many as in any year since 1986" | Another year had as many |
| "of our reefs is", "was there" | The count is one |
| "None were there in any year since 1986" | No reef has reached 8 |
| "2027 so far", and "the most" of the year before | The bundle's day is in January |
| "The data is late" | More than three days have passed since the bundle's day |

Said on every day: what a heat week is, in the key, under the first figure and over the list; "This is heat, not
observed bleaching" under the three figures and among the sources; the heat of the open sea is named in the key; the
anemone's lengths are not in proportion and its caption says so; the stripes' colours are stretched and their line
says so.

In January the pale tentacles, their caption, the words under a name and the order of equals take the year before,
and the caption names it; the last thread column and stripe are the new year's, named "so far".

What four and eight mean is in the words of
[Coral Reef Watch's method page](https://coralreefwatch.noaa.gov/product/5km/methodology.php) (RFC-023), and twelve
and twenty in those of its
[degree heating week page](https://coralreefwatch.noaa.gov/product/5km/index_5km_dhw.php). The global
bleaching events are those of its
[status page](https://coralreefwatch.noaa.gov/satellite/research/coral_bleaching_report.php).
