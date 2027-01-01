# UXS-018 — Pulse, sea ice

> **Status** · Draft v0.3 · 2026-12-30  
> **Visual fidelity** · Verified against prototype (the owner's drawings of the whole page, both poles, compared with
> the built page at 1440 and 390 px)  
> **IA anchor** · IA §surfaces/pulse · IA §url-structure · IA §shared-tokens  
> **Related PRD** · PRD-002  
> **Related ADRs** · ADR-002  
> **Related RFC** · RFC-023 (the sea ice product), RFC-014 (its source), RFC-022 (the bundle's routes)

## Why this UXS exists

Ice that is missing cannot be seen in a picture of ice. This contract fixes how the page draws what was usual beside
what is there, and which sentence it says of it.

## Principles

- White is ice. Soft violet is where there is usually ice on this day and now open water.
- A colour means one thing across Pulse: orange is heat on the Heat view, so it is not used here.
- One map, one pole. The other pole stands one press away and in the figures.
- Every sentence is worked out from the day's numbers, or not said.
- The same calm panel and type as the rest of Pulse (UXS-005).

## Scope

In scope · the switch at the top left of Pulse and the page at `/pulse/ice`, desktop and phone.  
Non-goals · the Heat view (UXS-005), apart from the switch; how the numbers are computed (RFC-023).  
Boundary note · Behaviour rules belong in an RFC, not here.

## Theme

Dark only, on Pulse's ground (UXS-005).

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--gutter`, and the text family of IA §shared-tokens/type-tokens.

### Defined here

The missing ice is soft violet because orange means heat on the Heat view. Worked out from the colour values, against
typical tones of the ice, the open sea and the land, it holds a contrast of 3.06 to 3.83 in normal vision,
deuteranopia, protanopia and grey. Without red and green it reads blue and in grey it is a mid tone, where the usual
edge and the key say what it is.

| Token | Value | Purpose |
|---|---|---|
| ice | `#ddecf4`, brighter where the ice is denser, with a fine grain where it is thin | Sea ice on the map |
| missing | `#a183de`, soft violet, on the map and the seas at 0.82 | Usually ice on this day, now open water |
| usual edge | `#d5c7f0`, one pixel | Where ice lies in half of the years |
| this year | `#f2b84b` | The newest year's line |
| years | from pale blue to deep blue, older paler | A line a year |
| summers | from deep to pale blue, darker for less ice | A stripe a summer |

## Layout

```text
Pulse, sea ice, 900px and up
┌────────────────────────────────────────────────────────────┐
│ Heat  Ice                                        [display] │
│ headline            map of one pole, full width            │
│                              Arctic  Antarctic  · key      │
│ three figures                                              │
│ every year since 1979                                      │
│ one stripe a summer                                        │
│ Where the ice is missing: six seas through the year        │
└────────────────────────────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Switch | The built views of Pulse as words with an amber rule under the chosen one, above the headline, on the content edge. A view that is not built is not named. Heat carries the same switch. |
| Map | 680px high, the sea floor and land seen from above the pole, fading away from it. Of the six seas, the two furthest from their usual, by area, are named where they are; a name keeps inside the frame and clear of the headline, the display and the key, and is left out where there is no such room. |
| Headline | Worked out (below), over a soft dark ground at the upper left. |
| Display | A plate on the map with the picker Season, Both poles (a ring, of shape only), over the smallest single day of each summer, its filled area standing on zero. Below 900px it stands under the map. |
| Three figures | The Arctic's extent with its day; the Arctic against its usual; the Antarctic against its usual, each usual given. Under them what is beside what: single days, the seas' five-day averages, preliminary newest days, on record since 1979, ice from 15%, and the ice where there usually is none, which the orange does not take from what is missing. |
| Years | A line a year since 1979 across the full width, the newest amber; a panel with the heading, the day's extent and the four years with the least ice on this day. |
| Stripes | One stripe for each summer that is over, its colour the smallest single day. |
| Six seas | Barents, Kara, Hudson Bay, Baffin Bay and Labrador, Bellingshausen and Amundsen, Weddell, six of the provider's regions and said to be: each over the twelve months to the shown day on its own scale, white what was there and orange what was missing, the day's share of the usual at the right. |
| Sources | Under the seas: what the lines are, that the newest days are preliminary, the years of the usual, and the provider's citation linked to its DOI. |
| Onward | Above the sources, a line to the science article on sea ice and to the story of the southern ice. |
| Large text | Where the words no longer fit over the map (under 56.25rem of width) they flow in the page. |
| Phone | The map keeps the pole in the middle without names on it; the figures stack; no horizontal scroll at 390px. |

In January, until the new year has thirty days, the year before stays drawn and named in the years, the season and
the ring, with the new one marked beside it.

## Component states

| State | Appearance |
|-------|------------|
| Default | The Arctic, Season chosen. |
| Hover | A link turns `--accent`. |
| Active | The chosen word is light with an amber rule under it. |
| Focus | A 2px outline in `--accent` on links and pickers. |
| Disabled | No control is drawn disabled. |
| Loading | The switch and the headline "The sea ice now" over the relief, the room below held. Without scripts the same. |
| Empty | A sea with hardly any usual ice on the day says "none usual" in place of a share, and is not named on the map. |
| Error | The relief, and "The day's data could not be loaded." under it. |
| Late | The last published day under its own date, with "The data is late" once it is more than eleven days old. |

## Reading the drawings

A finger, the pointer or the arrow keys set one upright line on a drawing and say what stands there, aloud too; at
rest nothing is added. A finger moving up or down scrolls the page, and lifting it puts the reading away. Escape does
the same. Read so: the season at a day, the smallest day of each summer, every year at a day, and the six seas
together at one day.

What is read never covers words. A small drawing keeps a line of its own above it; on a large one the box stands
beside the upright line where there are no words. The upright line breaks off where it would cross one.

## Accessibility

- The map and each drawing have a text alternative; the stripes and the seas have tables for a screen reader.
- The display's picker is a tab list moved by the arrows; the poles are links.
- Targets are at least 44px.
- Colour never stands alone: the key names both colours, and the seas' shares are numbers.

## Acceptance criteria

- [ ] Every number on the page comes from the day's bundle.
- [ ] Every sentence follows the patterns below, and their tests pass.
- [ ] `/pulse/ice` opens on the Arctic and `?pole=antarctic` on the Antarctic.
- [ ] No console errors and no horizontal scroll at 390px.
- [ ] A first load on a phone within 700 KB.

## As built

The words, their conditions and what they are measured against. The usual of a day is the mean of the same calendar
day in 1981 to 2010, single days, from the provider's daily table; "share" is the day's extent over it. Under the three
figures a line says so, that the six seas are five-day averages, and that the newest days are preliminary. "Least" and "most" compare the day with the same calendar day of every
year since 1979; before mid 1987, when the satellite gave one day in two, a year's value is the mean of the days on
each side. The tests are `web/src/lib/components/pulse/ice/ice.test.ts`.

Headline, the first pattern that holds:

| Condition | Sentence |
|---|---|
| Least of every year, to two decimals, alone | "Less Arctic ice than on any 29 December on record." |
| Least, level with another year | "As little Arctic ice as on the lowest 29 December on record." |
| Most, alone | "More Arctic ice than on any 29 December on record." |
| Most, level with another year | "As much Arctic ice as on the highest 29 December on record." |
| Second or third least, and share under 1 | "Second least Arctic ice on any 29 December on record." |
| Share 0.95 or less | "Antarctica is missing a fifth of its usual sea ice." |
| Share 1.05 or more | "Antarctica has a tenth more sea ice than usual." |
| Else | "Antarctic sea ice is close to its usual for 29 December." |

A fraction is the named one nearest the figure: within 1.5 points its name, up to 5 short "nearly", else "more than"
the one below.

| Words | Condition |
|---|---|
| "Less ice, decade by decade" | Arctic only: the mean of the whole years of each decade from the 1980s is under that of the decade before. A decade counts once five of its years are whole |
| "Little ice since 2016" | Every whole year from that one is under the 1981 to 2010 mean, there are at least five, and the day shown is under its usual |
| "The ice, year by year" | Else |
| "a sixth of its usual ice" | A sea's share: within 2 points of a named fraction its name, else as above |
| "almost none of its usual ice" | A sea's share under 3% |
| "its usual ice" | A sea's share from 97% to 103% |
| "20% more than its usual ice" | A sea's share over 103% |
| ": an area larger than Peru" | The Arctic's difference exceeds that country's land area, the largest such of a short list; nothing under 0.357 million km² |
| "Where the ice is missing" | Some sea was at least 0.02 million km² under its usual on a day of the year; else "Six seas through the year" |
| "The data is late" | More than eleven days have passed since the bundle's day |
| "The thin blue line is 2012, the year with the smallest summer ice." | Under the season: the year drawn has the smallest summer of all; where the newest year's summer is over and smaller, it ends "before 2027" |
| "The violet counts only what is missing: ... also has 0.74 million km² of ice where there usually is none." | Under the figures, for the pole shown, from 0.005 million km² |
| "lines: 2026, and 2027 so far" | Under the ring, in January until the new year has thirty days; else the one year |

A sea is named on the map only where its usual on the day is at least 0.15 million km². Its values are the provider's,
each the mean of the five days to its day.

## Changelog

- v0.3 · 2027-01-01 · The data is late after eleven days, as it is asked for once a week.
- v0.2 · 2026-12-30 · The missing ice and the usual edge are soft violet, not orange, which means heat on the Heat
  view.
- v0.1 · 2026-12-30 · Created.
