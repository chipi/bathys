# UXS-008 — Lab

> **Status** · Draft v0.2 · 2026-12-25  
> **Visual fidelity** · Verified against prototype (the mock-up: `web/mockup/lab.html`, `mockup.js`, `base.css`,
> `flavors.css`)  
> **IA anchor** · IA §surfaces/lab · IA §url-structure · IA §shell-regions · IA §shared-tokens  
> **Related PRD** · PRD-006  
> **Related ADRs** · ADR-011  
> **Related RFC** · RFC-018 (the Lab's engines)

## Why this UXS exists

The Lab is where a reader moves a depth with their own hand and sees what the water does. This contract fixes how an
instrument looks, so that each one states its depth, its answer and the rule behind it, and nothing on the page passes
for advice about a dive.

## Principles

- One instrument, one card, one slider, one answer.
- The answer sits under the control that changes it, never in another column.
- Each card says what its answer rests on.
- What is not built is said in words and drawn without a control.
- A colour always carries its name.

## Scope

In scope · the Lab page: its head, the card for light at depth, the card for pressure at depth and the card for the
dive profile, on desktop and phone.  
Non-goals · the top bar, search, the Science Lens, the phone bar, its "More" sheet and the footer (UXS-003); the light
lesson on Science and its link into the Lab (UXS-007); the decompression simulator and dive planning, which come after
the first release; how any figure is computed.  
Boundary note · Behaviour rules belong in an RFC, not here. The formulas, the constants, their sources, the ranges and
steps of the sliders and their tests are RFC-018 content.

The first release of the Lab is what the mock-up shows (D4). It is never a dive-planning tool. On a phone it is reached
through "More" (D10, UXS-003). Open: whether two sliders keep a place of their own in the bar (O61).

Not drawn, so not specified: how a card names the source of its figures; a way from the Lab back to Science.

## Theme

Dark only. The page sits in register 1 and shares the ground of Pulse and the Atlas: `#061626` at the top through
`#050b14` to `#030913`, fixed behind the page, with a faint amber glow at the upper right and a faint green one at the
lower left.

## Tokens

### Inherited from IA

`--accent`, `--ink`, `--muted`, `--gutter`, and the display, text and mono families of IA §shared-tokens/type-tokens.

### Defined here

| Token | Value | Purpose |
|---|---|---|
| card ground | amber radial glow at `rgba(242, 184, 75, 0.08)` from the upper right, over `rgba(230, 244, 247, 0.03)` | An instrument's card |
| card radius | 18px | An instrument's card |
| answer aqua | `#bdf6e6` | The large pressure figure (whether it stands is open) |
| light red | `#ff5a4a` | Swatch "red" |
| light orange | `#ff9a3c` | Swatch "orange" |
| light yellow | `#ffd84a` | Swatch "yellow" |
| light green | `#5ef2a0` | Swatch "green" |
| light blue | `#3fa0ff` | Swatch "blue" |
| swatch ink | `#03131c` | The name on a swatch |

The five light colours depict light. They are not interface accents and are used nowhere else. The accent is amber. No
turquoise appears anywhere in the interface (owner, 2026-12-24).

## Layout

```text
960px and up (page up to 1240px)
┌────────────────────────────────────────────────────────────────┐
│ Lab                                                            │
│ Instruments to try. Move the depth and watch what the water…   │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ │
│ │ Light at depth   │ │ Pressure at depth│ │ Dive profile     │ │
│ │ Depth       10 m │ │ Depth       10 m │ │ what comes later │ │
│ │ ──●───────────── │ │ ●─────────────── │ │ and why          │ │
│ │ red orange yellow│ │ 2 bar            │ │                  │ │
│ │ green blue       │ │ the rule         │ │ Planned · not a  │ │
│ │ what it shows    │ │                  │ │ dive-planning…   │ │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘ │
└────────────────────────────────────────────────────────────────┘

below 960px: the same three cards in one column, in the same order
```

| Region | Rule |
|---|---|
| Page | Centred, up to 1240px, `--gutter` at each side, 72px under the last card. |
| Head | 34px above and 18px below. Title in the display family, `clamp(2.3rem, 5vw, 3.6rem)`, weight 300. One line in `--muted` under it, 8px down, at most 60 characters wide. |
| Grid | Three equal columns from 960px, one column below; 22px between cards. Cards in a row are of equal height. |
| Card | Padding 22px by 24px, radius 18px, the card ground, no border. A heading at 1.35rem with 14px under it. |
| Depth line | "Depth" at the left and the value at the right on one line, weight 600; the value in the mono family. |
| Slider | The full width of the card, filled and thumbed in `--accent`, 10px above and 16px below. The touch area is at least 44px high. |
| Swatches | Five pills in a wrapping row, 8px apart: red, orange, yellow, green, blue, in that order. Each is filled with its light colour, its name on it in swatch ink, 0.85rem weight 600, padding 8px by 12px, fully rounded. They are a display, not controls. |
| Pressure figure | Mono, `clamp(2.4rem, 5vw, 3.4rem)`, weight 200, answer aqua, whole bar with a thousands separator and the unit "bar". |
| Rule line | The last line of a card, in the stamp style: mono 13px `--muted`. Light: "Colours reaching this depth in clear open water". Pressure: "About 1 bar for every 10 m of seawater, plus 1 bar of air at the surface". No "sample" mark. |
| Dive profile card | No control and no figure: a heading, a paragraph in `--ink` saying the decompression simulator comes after its engine is validated because a wrong dive table is a safety risk, and the stamp "Planned · not a dive-planning tool". The whole card is at 85% opacity. |

## Component states

Static appearance per state. No timing and no transitions.

| State | Appearance |
|-------|------------|
| Default | As in Layout. Both sliders open at 10 m: the pressure reads 2 bar, and the red swatch is already gone while the other four are lit. |
| Hover | No Lab element changes; the slider takes the browser's own appearance. |
| Active | A slider being dragged takes the browser's own appearance in `--accent`. A colour that no longer reaches the chosen depth is gone: 15% opacity and grey. |
| Focus | A 2px outline in `--accent`, offset 3px, around the focused slider. |
| Disabled | No control is drawn disabled. The dive profile has no control. |
| Loading | None. The page waits for no data. |
| Empty | None. At the deepest end of the light slider one swatch is gone after another until all five are. |
| Error | None drawn. A slider cannot leave its range. |

## Accessibility

- `--ink` and `--muted` are above 8:1 on the page ground; the swatch ink is above 6:1 on every lit swatch.
- Each swatch carries its colour's name. Which colours remain is also said to a screen reader, not only shown by
  opacity and greyness.
- A gone swatch's name is drawn at about 1.3:1 against the card and does not meet WCAG 2.1 AA; see the findings.
- Each slider works by touch, mouse and keyboard, is named for its card ("Depth" alone names both the same) and says
  its value with its unit.
- A new value or answer is announced once.
- Under reduced motion the swatches change without transition.
- No horizontal page scroll at 390px.

## Acceptance criteria

- [ ] Three cards, in one row from 960px and in one column below.
- [ ] Each instrument shows its depth with its unit and a line naming what the answer rests on.
- [ ] The five colour names are readable while lit, and a gone colour is told apart without seeing colour.
- [ ] A screen reader hears which colours remain and what the pressure is.
- [ ] Each slider is at least 44px high to touch and has a visible focus outline.
- [ ] The dive profile card has no control and says "not a dive-planning tool".
- [ ] No "sample" mark is on the page.
- [ ] No turquoise is used.
- [ ] No console errors, and no horizontal scroll at 390px.
- [ ] Each of the eight states above matches the mock-up.

## Changelog

- v0.2 · 2026-12-25 · Checked against the decisions and the mock-up as it is: D4 and D10 cited, O61 named. The visual
  contract is unchanged. The page, scripts and stylesheets were read as code and not opened in a browser.
- v0.1 · 2026-12-24 · Written from the mock-up. The page, scripts and stylesheets were read as code and not opened in
  a browser.
