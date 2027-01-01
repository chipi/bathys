# UXS-008 — The two instruments (the Lab after V1)

> **Status** · Draft v0.4 · 2027-01-01  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/science.html`, `lab.html`, `base.css`,
> `flavors.css`)  
> **IA anchor** · IA §surfaces/lab · IA §surfaces/science · IA §shared-tokens  
> **Related PRD** · PRD-006  
> **Related ADRs** · ADR-011  
> **Related RFC** · RFC-018 (the engines)

## Why this UXS exists

The Lab is after V1 (D44). Its two instruments, light at depth and pressure at depth, are part of Science in V1, and
UXS-007 places them there. This contract keeps what an instrument looks like, so that each states its depth, its answer
and the rule behind it, and neither passes for advice about a dive.

## Principles

- One instrument, one card, one slider, one answer.
- The answer sits under the control that changes it.
- Each card says what its answer rests on.
- A colour always carries its name.

## Scope

In scope · the card of each instrument, its depth line, slider, swatches, pressure figure and rule line, on desktop and
phone.  
Non-goals · where the instruments stand on Science and their headings there (UXS-007); the shell (UXS-003); how any
figure is computed.  
Boundary note · Behaviour rules belong in an RFC, not here. The formulas, the constants, their sources, the ranges and
steps of the sliders and their tests are RFC-018 content.

After V1: the Lab page, its grid and the dive profile card, kept below as drawn. The Lab returns with the
decompression simulator and dive planning (D4, D44). It is never a dive-planning tool.

Not drawn, so not specified: how a card names the source of its figures.

## Theme

Dark only. Only strong turquoise is ruled out; pale mint text and dark teal-leaning grounds stay (D46).

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--gutter`, and the display, text and mono families of IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| card ground | amber radial glow at `rgba(242, 184, 75, 0.08)` from the upper right, over `rgba(230, 244, 247, 0.03)` | An instrument's card |
| card radius | 18px | An instrument's card |
| answer mint | `#bdf6e6` | The large pressure figure (D46) |
| light red | `#ff5a4a` | Swatch "red" |
| light orange | `#ff9a3c` | Swatch "orange" |
| light yellow | `#ffd84a` | Swatch "yellow" |
| light green | `#5ef2a0` | Swatch "green" |
| light blue | `#3fa0ff` | Swatch "blue" |
| swatch ink | `#03131c` | The name on a swatch |

The five light colours depict light. They are not interface accents and are used only by the instrument and the light
picture of UXS-007. The accent is amber.

## Layout

```text
┌──────────────────────────┐   ┌──────────────────────────┐
│ Depth               10 m │   │ Depth               10 m │
│ ──●───────────────────── │   │ ●─────────────────────── │
│ red orange yellow        │   │ 2 bar                    │
│ green blue               │   │ the rule                 │
│ what it shows            │   │                          │
└──────────────────────────┘   └──────────────────────────┘
```

| Region | Rule |
|---|---|
| Card | Padding 22px by 24px, radius 18px, the card ground, no border. It takes the width of the column it stands in. |
| Depth line | "Depth" at the left and the value at the right on one line, weight 600; the value in the mono family. |
| Slider | The full width of the card, filled and thumbed in `--accent`, 10px above and 16px below. The touch area is at least 44px high. |
| Swatches | Five tiles in a wrapping row, 8px apart: red, orange, yellow, green, blue, in that order. Each is filled with its light colour, its name on it in swatch ink, 0.85rem weight 600, padding 8px by 12px, `--radius-ctl`. They are a display, not controls. |
| Pressure figure | Mono, `clamp(2.4rem, 5vw, 3.4rem)`, weight 200, answer mint, whole bar with a thousands separator and the unit "bar". |
| Rule line | The last line of a card, in the stamp style: mono 13px `--muted`. Light: "Colours reaching this depth in clear open water". Pressure: "About 1 bar for every 10 m of seawater, plus 1 bar of air at the surface". No "sample" mark. |

### The Lab page, after V1

| Region | Rule |
|---|---|
| Head | Title "Lab" in the display family, `clamp(2.3rem, 5vw, 3.6rem)`; one line in `--muted`, at most 60 characters wide. |
| Grid | Three equal columns from 960px, one column below; 22px between cards. |
| Card heading | On the Lab page each card carries its own heading at 1.35rem, 14px under it: "Light at depth", "Pressure at depth", "Dive profile". |
| Dive profile card | No control and no figure: a heading, a paragraph in `--ink` saying the decompression simulator comes after its engine is validated because a wrong dive table is a safety risk, and the stamp "Planned · not a dive-planning tool". The whole card is at 85% opacity. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. Both sliders open at 10 m: the pressure reads 2 bar, and the red swatch is already gone while the other four are lit. |
| Hover | No element of a card changes; the slider takes the browser's own appearance. |
| Active | A slider being dragged takes the browser's own appearance in `--accent`. A colour that no longer reaches the chosen depth is gone: 15% opacity and grey. |
| Focus | A 2px outline in `--accent`, offset 3px, around the focused slider. |
| Disabled | No control is drawn disabled. |
| Loading | None. An instrument waits for no data. |
| Empty | None. At the deepest end of the light slider one swatch is gone after another until all five are. |
| Error | None drawn. A slider cannot leave its range. |

## Accessibility

- `--ink` and `--muted` are above 8:1 on the page ground; the swatch ink is above 6:1 on every lit swatch.
- Each swatch carries its colour's name. Which colours remain is also said to a screen reader, not only shown by
  opacity and greyness.
- A gone swatch's name is drawn at about 1.3:1 against the card and does not meet WCAG 2.1 AA.
- Each slider works by touch, mouse and keyboard, is named for its instrument ("Depth" alone names both the same) and
  says its value with its unit.
- A new value or answer is announced once.
- Under reduced motion the swatches change without transition.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] Each instrument shows its depth with its unit and a line naming what the answer rests on.
- [ ] The five colour names are readable while lit, and a gone colour is told apart without seeing colour.
- [ ] A screen reader hears which colours remain and what the pressure is.
- [ ] Each slider is at least 44px high to touch and has a visible focus outline.
- [ ] No "sample" mark is on an instrument.
- [ ] No page of V1 leads to a Lab page (D44).
- [ ] No strong turquoise is used; pale mint text and dark teal-leaning grounds stay (D46).
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each of the eight states above matches the mock-up.
- [ ] After V1: three cards on the Lab page, in one row from 960px and in one column below; the dive profile card has
  no control and says "not a dive-planning tool".

## Changelog

- v0.4 · 2027-01-01 · The swatches have the corner of a control, not a pill’s (owner).
- v0.3 · 2026-12-25 · Retitled and reduced: the Lab is after V1 and its two instruments are specified as part of
  Science (D44); the Lab page, its grid and the dive profile card are marked after V1; the pressure figure's colour
  stays (D46). O61 is closed. The pages and stylesheets were read as code and not opened in a browser.
- v0.2 · 2026-12-25 · Checked against the decisions and the mock-up as it is: D4 and D10 cited, O61 named. The visual
  contract is unchanged. The page, scripts and stylesheets were read as code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up. The page, scripts and stylesheets were read as code and not opened in
  a browser.
