# UXS-001 — Atlas feature article

> **Status** · Draft v0.2 · 2026-12-24  
> **Visual fidelity** · Verified against prototype (the mock-up, `web/mockup/migration.html`)  
> **IA anchor** · IA §surfaces/atlas · IA §topbar-patterns/global-bar · IA §shared-tokens  
> **Related PRD** · PRD-004  
> **Related ADRs** · ADR-002  
> **Related RFC** · RFC-010 (places of interest and tracks), RFC-007 (credits and image variants)

## Why this UXS exists

A journey, a wreck or a reef deserves more than a catalogue card. The feature article is the long form of an Atlas
entry: a magazine piece with one editorial photo, one map, one drawing and a few hundred words, and it looks the same
for every subject.

## Principles

- The picture carries the page. Text explains what the picture cannot.
- The globe stays dark; reading happens on paper. Anything that annotates a map sits on the paper, not on the imagery.
- What is known and what is inferred look different. A solid line is a published place; a dotted line is inferred.
- One width per figure. A map, its legend, its calendar and its caption share the map's edges.
- Every image, drawing and number says where it comes from.

## Scope

In scope · the layout, tokens and states of one feature article, on desktop and phone.  
Non-goals · the catalogue card and side panel of an Atlas entry; the Globe's own panel for a place of interest; how an
article is researched and written (the feature article recipe).  
Boundary note · Behaviour rules belong in an RFC, not here. What a month button does to the map, and how the gallery
opens, are RFC-010 and RFC-007 content.

## Theme

Both in one page: a dark opening over the photo, then a paper reading surface. The paper does not follow the viewer's
light or dark setting; it is the Atlas's reading mode.

## Tokens

### Inherited from IA

`--mono-font` for labels, stamps and numbers; the display, text and mono families of IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| `--paper` | `#f4efe4` | Reading surface |
| `--paper-2` | `#ebe4d4` | Sketch, calendar and box ground |
| `--ink-p` | `#1d1b17` | Text on paper |
| `--muted-p` | `#6b6355` | Stamps, axis labels |
| `--rule-p` | `#d6ccb8` | Hairlines |
| `--hl` | `#b8862b` | Drop cap, section labels, the rule over the fact band |
| `--sk-route` | `#8a4fb8` | The subject's line in a sketch |
| marker yellow | `#f7d154` | Kicker, numbered markers |
| detail red | `#c0392b` | The locator's detail box |

Phase colours belong to the article's data: feeding green `#3b8a6b`, calving or winter blue `#5f9fc9`, travel out
sand `#c9a25a`, travel back orange `#e07a4a`, return or inferred leg violet `#8a7fb0`.

Type: titles and pull quotes in Bodoni Moda italic; body in Source Serif 4 at 1.16rem with a 1.7 line height; labels
in the mono family, upper case, letter-spaced 0.1em to 0.22em; map place names in Figtree 600.

## Layout

```text
┌────────────────────────────────────────────┐
│ opening: full-bleed photo, dark gradient   │  up to 86vh
│ [KICKER]  Title (italic display)           │
│ dek, 40 characters wide        photo credit│
├────────────────────────────────────────────┤
│ paper                                      │
│   byline (mono)                            │
│ ══ at a glance: six facts ═══ [globe link] │  wide, 1160px
│   body column, 680px, drop cap on first p  │
│ ┌──────── map figure (wide) ─────────────┐ │
│ │ map, route coloured by phase           │ │
│ ├──────────┬─────────────────────────────┤ │
│ │ locator  │ legend                      │ │
│ │ ① note   │ the year on the move        │ │
│ │ ② note   │ month line                  │ │
│ └──────────┴─────────────────────────────┘ │
│   body · sketch (wide) · to scale (wide)   │
│   plate (centred, with its label)          │
│   photo · annotated photo (wide)           │
│   pull quote (wide, centred)               │
│   the science · the data (two boxes)       │
│   sources · more journeys                  │
└────────────────────────────────────────────┘
```

| Region | Rule |
|---|---|
| Body column | 680px, centred. Wide figures are 1160px or the viewport less the gutters, centred on the same axis. |
| Map | The route's bounding box with margin, aspect ratio from 0.8 to 16:9, at most 80vh tall. North is up. |
| On the map | The route, direction marks, place dots, place names with their months, letter-spaced sea and land names, numbered yellow markers. No boxes, no legend, no locator. |
| Under the map, desktop | Left column 200 to 270px: the locator globe (at most 170px), then the numbered notes. Right column: legend, calendar, the chosen month's line. |
| Under the map, phone | The locator (92px) beside the legend; then the calendar, the month line and the notes, each full width. |
| Locator | A pale two-tone globe (blue water, cream land) with a soft shadow, a red box on the mapped area and the word DETAIL. |
| Calendar | Twelve month columns with hairlines. One row per phase: a coloured band over its months, its name inside in mono capitals, a pointed end when the phase is travel. A vertical marker on the chosen month. On the phone the bands carry no text; the legend names them. |
| Annotated photo | Labels in mono capitals with one line of text, a thin white leader and a yellow dot on the subject. |
| Plate | One ink and wash illustration of the subject, at most 900px wide, on the paper with no ground of its own, before the last section. Under it, centred: the common name in mono capitals, the scientific name in display italic, one line on what to look for, and a stamp saying it is generated and what it was checked against. |
| To scale | House-style flat silhouettes (slate `#2b3440`) on one ruler with a diver, smallest at the top; this article's subject at full strength, the others at 42 percent. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. The calendar marks the current month when the subject has a record for it, otherwise the first month that has one. |
| Hover | Links underline. A silhouette in the scale figure comes to full strength. Photos show a zoom-in cursor. |
| Active | The chosen month is underlined in the month row; its band is at full strength with an ink outline; places with no record that month are greyed on the map. |
| Focus | A 2px outline in the ink colour on paper, in white on the opening photo. |
| Disabled | A month with no published record is chosen like any other; its line reads "No published record for this month." Nothing is hidden. |
| Loading | The opening holds its height on the dark ground; figures hold their aspect ratio on `--paper-2`. |
| Empty | An article with no route has no map figure; one with no drawing has no sketch. No placeholder stands in. |
| Error | A photo that fails to load leaves its caption and credit in place. A failed map leaves the legend, calendar and notes. |

## Accessibility

- Body text on paper is `--ink-p` on `--paper`, above 12:1. Band labels are white on the phase colour at full strength.
- Every map, sketch and chart has a text alternative that states its content, not its type.
- The month row is a group of buttons with a pressed state; the month line is a polite live region.
- The numbered notes repeat in text what the markers mark, so nothing depends on seeing the map.
- No motion is needed to read the page. The calendar marker moves without animation when reduced motion is set.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] The map, legend, calendar and caption share one left and one right edge.
- [ ] Nothing but the route, its marks and names sits on the map imagery.
- [ ] Inferred legs are dotted, and the legend says so.
- [ ] Every photo carries author, licence and a link to its source; every drawing says it is drawn for Bathys and from which study.
- [ ] The byline says the text is drafted with AI from cited sources and reviewed (ADR-002).
- [ ] The page has no horizontal scroll at 390px and no console errors.
- [ ] Each of the eight states above matches the mock-up.

## Changelog

- v0.2 · 2026-12-24 · The plate figure added; the scale figure uses house silhouettes.
- v0.1 · 2026-12-24 · Written from the mock-up after the owner's review of the map, calendar, locator, callouts and
  the composition under the map. The scale silhouettes are house graphics; the plates do not exist yet.
