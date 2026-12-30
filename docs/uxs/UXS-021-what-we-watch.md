# UXS-021 — What we watch

> **Status** · Draft v0.1 · 2026-12-30  
> **Visual fidelity** · Verified against prototype  
> **IA anchor** · IA §surfaces/data · IA §url-structure · IA §shared-tokens  
> **Related PRD** · PRD-009  
> **Related ADRs** · ADR-016  
> **Related RFC** · RFC-023 (the seven products and what a page reads)

## Why this UXS exists

A reader who wants to follow one question about the sea needs to find it, read today's answer with its day, and
go on to the page that says how far to trust it. This contract fixes the catalogue of the seven at `/data/watch`.

## Principles

- A catalogue, not a show: it leads into Pulse, the Globe, the Atlas and Science and repeats none of their
  large pictures.
- One row a question, all on one left edge, with hairlines and no boxes.
- Each drawing is small, true and of its own kind.
- A value never stands without its day.
- What is late is said once, in quiet words, with what it means.

## Scope

In scope · the list of the seven at `/data/watch`, the two tabs it shares with Sources and credits, and the block
of seven lines at the top of `/data`, on desktop and phone.  
Non-goals · the page of one question (UXS-022); the table of sources (UXS-009); the bars and footer (UXS-003).  
Boundary note · Behaviour rules belong in an RFC, not here. When a value counts as late and how an answer is
made belong to RFC-023 and RFC-001.

## Theme

Dark only, on the ground of the Data surface, register 3 (`#030913`).

## Tokens

### Inherited from IA

`--ink`, `--muted`, `--rule`, `--link`, `--accent`, `--gutter` and the text, display and mono families. `--accent`
is the one accent: the newest line of a drawing, the chosen tab and focus.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| map land | `#25303e` | Land in a small map |
| map sea | `#0d1e30` | Sea with no value in a small map |
| older line | `#6f8796` | A usual, or an earlier year |
| heatwave classes | `#d9a679`, `#ef8354`, `#e0525a`, `#a8326e` | Moderate to extreme |
| reef classes | `#a9f0e6`, `#ffb896`, `#ff847a`, `#f2587c` | Under 4, 4, 8, 12 heat weeks or more |

The class colours are data scales and always carry their words.

## Layout

```text
900px and up
What we watch
One sentence.
[What we watch] [Sources and credits]
One quiet line that names each provider that is late with its newest day, and no line where nothing is.
──────────────────────────────────────────────────────────────
Name (link)      Value  unit                     [drawing   ]
Question         One or two sentences.           [300 x 130 ]
                 To {day}                        key or caption
──────────────────────────────────────────────────────────────
  … seven rows
```

| Region | Rule |
|---|---|
| Edge | One content edge, up to 1160px. |
| Head | Title, one sentence, the two underlined tabs, then the late line in `--muted` at 0.86rem. |
| Row | Columns 230px, the rest, 300px, 32px apart, 16px above and below, a hairline above. About 185px high: three rows show whole at 1440 by 900 and the seven fit two screens. |
| Name | 1.25rem, a link, 44px high. The question under it in `--muted`. |
| Answer | Value at 1.75rem, unit in `--muted`, the sentence at most 36em, then "To {day}" with "preliminary" or "a week behind the newest day" where true. |
| Drawing | 300px wide, its top with the figures of the number, the one the product gives. Temperature: each month since 2020 with the usual dashed. Heatwaves: map by strength. El Niño: the sea off Peru by month, this year and 1997 dashed. Seas: five lines, one a row, each named with its number of the day. Places and floats: points on a map, when their product answers. |
| Key | Under a drawing, 0.75rem, every colour and mark drawn, on one row from 900px. |
| Below 900px | Name and question, then the value with the drawing beside it (46 per cent of the width), then the sentence and day. Under 340px the drawing stands below the value. A key may take two rows there. The five seas stand below the answer at full width. |
| `/data` block | Under the tabs: the heading "What we watch", seven lines of name and value in two columns (one on a phone), 48px high, and a link to `/data/watch`. |

A question whose product is not built, or whose source is not cleared, has no row and no line.

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | Seven rows as in Layout. |
| Hover | A link turns `--accent`. A row does not change. |
| Active | The chosen tab is `--ink` with a 2px `--accent` rule under it. |
| Focus | A 2px outline in `--accent`, 3px off, on tabs and links. |
| Disabled | No control of this page is drawn disabled. |
| Loading | Names, questions and tabs stand. Each answer reads "Loading the newest day." and each drawing is a faint ground of the same height, so that nothing below moves. No value, key or late line. |
| Empty | A row reads "No day is held yet." over the same ground. |
| Error | A row reads "The day's data could not be loaded." with "Try again" as an underlined link, over the same ground. |

## Accessibility

- `--ink` and `--muted` are above 7:1 on the ground.
- Every drawing has a name that says what it shows; its number stands in words beside it.
- No state is told by colour alone.
- Links and tabs are 44px high. No horizontal scroll at 390px.
- Nothing moves, so reduced motion changes nothing.

## Acceptance criteria

- [ ] At 1440 by 900 at least three rows show whole; all seven fit two screens.
- [ ] Every value has its day; every number comes from a product and none is typed.
- [ ] Late is said once, in one line, naming only what is late with its newest day; why stands on the pages.
- [ ] No large picture, no card, no bar chart, no italic but a Latin name.
- [ ] Each drawing has its key or caption.
- [ ] Loading, empty and error hold the room of each row.
- [ ] At 390px there is no horizontal scroll.

## As verified

The prototype and then the built page are compared at 1440 and 390px, the built page with the products' answers.
Loading, empty and error are held by tests of the markup. Not tried: other widths, text at 200 per cent, a screen
reader.

## Changelog

- v0.1 · 2026-12-30 · Written from the prototype.
