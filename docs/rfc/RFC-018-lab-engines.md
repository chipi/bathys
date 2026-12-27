# RFC-018 — The Lab's engines: the instruments inside Science, and how they are tested

> **Status** · Draft v0.6  
> **TA anchor** · TA §components/lab-engines · TA §components/decompression-engine · TA §constraints/decompression-tests · TA §constraints/every-fact-has-a-source  
> **Related** · [ADR-011](../adr/ADR-011-v1-scope.md), [ADR-012](../adr/ADR-012-fourteen-languages.md), [PRD-006](../prd/PRD-006-lab.md), RFC-015 (the web application), UXS-008 (Lab)  
> **Closes into** · ADR (pending)  
> **Closing slice** · Part 1, the static site  
> **Why this is an RFC** · Each instrument can follow a rule of thumb, a published table or a physical model, and the choice decides what an instrument may claim and what a test can prove.

## The question

V1 has no Lab item in the bar. Its two instruments, a slider for light at
depth and a slider for pressure at depth, are shown inside Science, in the
science sections on light and pressure (D44, which amends D4; D60). The Lab returns with
the decompression simulator. The simulator and dive planning come after V1,
and the Lab is never a dive-planning tool. Whether V1 says anywhere that the
simulator is planned, as the mock-up's Lab card does, is not stated.

Science carries a third instrument, an echo timer in its opener on sound. It
is not one of the Lab's, and it is specified here with them.

What the mock-up computes, in the "101" openers `#light`, `#pressure` and
`#sound` of `web/mockup/science.html`:

| Instrument | Input | Rule in the mock-up |
|---|---|---|
| Light at depth | 0 to 300 m, step 1 | A colour is gone below the depth where about 1 percent of it is left: red 15 m, orange 20 m, yellow 45 m, green 70 m, blue 250 m |
| Pressure at depth | 0 to 10,935 m, step 5 | `1 + d / 10 × (1 + d × 2.8e-6)` bar, `d` in metres |
| Echo timer | 10 to 10,935 m, step 5 | `2 × d / 1,500` seconds |

`web/mockup/lab.html`, the Lab page that returns after V1, holds an older
form of the first two: red 5 m, orange 15 m, yellow 30 m, green 50 m and blue
110 m, marked "sample", over 0 to 120 m, and `1 + d / 10` bar over 0 to
11,000 m.

The question is what each rule should be in the build, where its numbers come
from, how a test holds them, and what the later engine must prove.

## Use cases

- A student quotes a figure from an instrument and asks where it comes from.
- A reader goes from the light lesson on Science to the slider.
- A diver must find nothing that reads as advice about a dive.

## Goals

1. Every number an instrument shows traces to a named source (ADR-011).
2. An instrument and the Science text never give two answers to one question.
3. A test fails when a formula or a constant changes.
4. The instruments work with no platform and no route.

## Constraints

- The instruments run in the browser from constants in the code and call no
  route (TA §components/lab-engines, which names light and pressure).
- Nothing is saved (TA §constraints/no-browser-storage).
- Decompression modules are tested against published dive profiles, and a
  deviation fails the suite (TA §constraints/decompression-tests).

## Proposed approach

### 1. Pure functions, constants with their source

Each instrument is a pure TypeScript function of depth in the web app, apart
from the page that shows it. Each constant sits beside its citation, and the
page shows that citation. The light figure and the light slider on Science
read the same constants.

### 2. Light: a sourced table of depths

A colour is "gone" where about 1 percent of the light just below the surface
is left, in the clearest ocean water. The depth is `ln(100) / K`, for one
wavelength per colour, with `K` from the values Smith and Baker compiled in
1981 (Table I, clearest natural waters). The Science page's text, figure and
slider use these depths.

| Colour | Wavelength | `K` per metre | Computed depth | Shown |
|---|---|---|---|---|
| Red | 620 nm | 0.310 | 14.9 m | 15 m |
| Orange | 600 nm | 0.245 | 18.8 m | 19 m |
| Yellow | 575 nm (interpolated) | 0.095 | 48.5 m | 49 m |
| Green | 550 nm | 0.065 | 71 m | 70 m |
| Blue | 475 nm | 0.0185 | 249 m | 250 m |

The shown depths are rounded and approximate. Yellow depends strongly on the
wavelength chosen (29 m at 590 nm, 57 m at 570 nm). Below 480 nm the paper
gives `K` an accuracy of +25 and -5 percent, so blue could end nearer 200 m.
Coastal water takes the colours sooner and in a different order, and the card
says so. The source notes are `docs/research/2026-12-25-science-openers.md`
and, for the check against the paper,
`docs/research/2026-12-25-science-openers-review.md` section 3.

### 3. Pressure: a fit, held to a published formula

The instrument shows absolute pressure from

```text
p (bar) = 1 + d / 10 × (1 + d × 2.8e-6)      d in metres
```

It is a fit made for the mock-up, not a published formula. The added term
stands for seawater growing denser with depth. The card states the rule of
thumb (1 bar for every 10 m, plus 1 bar of air) and says that the figure adds
a little with depth.

The reference is the UNESCO pressure and depth formula, as tabulated in the
source notes: a standard ocean at 0 °C and salinity 35, latitude 30° (11.37°
for the last row), plus 1.013 bar of air. A test holds the instrument to these
five values:

| Depth | Reference | Fit | `1 + d / 10` |
|---|---|---|---|
| 10 m | 2.0 bar | 2.0 bar | 2 bar |
| 100 m | 11.1 bar | 11.0 bar | 11 bar |
| 1,000 m | 102 bar | 101.3 bar | 101 bar |
| 4,000 m | 408 bar | 405.5 bar | 401 bar |
| 10,935 m | 1,129 bar | 1,128 bar | 1,095 bar |

The fit is within 1 percent of each. The values come from a third party's code
of the UNESCO formula, not from the 1983 paper, and are not checked against a
second code.

### 3a. The echo timer

`t = 2 × d / 1,500` seconds: down and back, straight below the ship, at one
speed of sound. The card says that a survey measures the speed in the water,
which varies by a few percent. The reference values are 100 m, 0.13 s;
1,000 m, 1.3 s; 4,000 m, 5.3 s; and 10,935 m, 14.6 s.

### 4. Units, ranges and display

Metres, bar and seconds only. The ranges and steps are those of the Science
page, above. Pressure shows one decimal below 100 m and whole bar from there;
the echo time shows up to two decimals below 750 m and one from there. Numbers
are formatted for the page's language (ADR-012); the mock-up fixes English.
Colour is never the only sign: each swatch carries its name.

### 5. Tests

- A table of reference points in a data file, each with its source and the
  tolerance allowed, read by the unit tests: the light depths of section 2,
  recomputed from `K`; the five pressure values of section 3; the four echo
  times of section 3a.
- The ends of each range and each light threshold, on both sides of it. A
  colour is still shown at its own depth and gone below it.
- A test that the figure and the slider on Science read one set of constants.
  The mock-up writes them twice.
- A browser test that moves each slider by keyboard and reads the result.

### 6. What the later decompression engine must prove

It is after V1 and waits for the validation of the reference engine (owner,
2026-12-23; OQ-13). Before it is shown:

1. Its test profiles come from published material (BA-04 §5.2 names Baker 1998
   and PADI technical diving materials), each with its assumptions written out:
   gas, gradient factors, water density, surface pressure, ascent and descent
   rates, stop steps and rounding.
2. Each profile has a stated tolerance, chosen before the run.
3. A model with no published outputs to compare with does not ship. Whether
   VPM-B and RGBM have them has not been checked.
4. Someone other than its author reviews the constants against the originals.
5. Inputs outside the validated range are refused, not extrapolated.
6. The page says on every view that it is not a dive-planning tool, offers no
   export of a schedule and saves nothing.

## Alternatives considered

- **A physical model of light,** with a spectrum drawn over depth. Set aside
  for V1: the mock-up shows five colours and one threshold each, and V1 is what
  the mock-up shows. One wavelength per colour carries the figure.
- **The rule of thumb alone for pressure,** `1 + d / 10`. Set aside: at
  10,935 m it reads 1,095 bar under a text that says more than 1,100.
- **A full seawater equation of state for pressure,** with temperature and
  salinity. Set aside: the card has one input, and inventing a water column to
  feed it adds assumptions a reader cannot see.
- **Keeping the figures marked "sample".** Set aside: V1 shows no unsourced
  fact (ADR-011), and the owner drops nothing that was added to the mock-up
  (decision D11), so each figure gets a source, and a missing one fails the
  build.
- **Computing on a route.** Set aside: the instruments depend on no live data.

## Trade-offs

- The pressure figure is a fit, not a published formula.
- A depth per colour suggests a sharp edge where light fades gradually, and one
  wavelength stands for each colour.
- A tolerance is a judgement; the test proves agreement within it, not truth.

## Open questions

1. The tolerance allowed for each pressure reference value, chosen before the
   test is written.
2. Whether the build keeps the fit or computes the UNESCO formula itself.
3. Whether the reference values are confirmed from the 1983 paper or a second
   code.

## Closing evidence

At the gate of part 1, the static site: the reference table with each point's
source and tolerance; the tests green, and red when a constant is changed by
one in its last digit; the computed difference between the pressure instrument
and the UNESCO formula across the range.

The engine's evidence is not part of this closing. It gets its own RFC when the
reference engine is validated.

## How this closes

- ADR: the instruments, their formulas, sources and tests.
- The engine's proof obligations of section 6 go into that later RFC.

## Links

- [TA §components/lab-engines](../adr/BA_TA.md)
- [BA-04 §5](../concept/BA-04-technical-architecture.md),
  [BA-03 §8](../concept/BA-03-data-catalog.md)

## Changelog

- v0.6 · 2026-12-27 · The "Shown" column gives what the instrument shows:
  orange 19 m and yellow 49 m, recomputed from the paper's table by an
  independent reader. The mock-up's rule above keeps the mock-up's 20 and 45.
- v0.5 · 2026-12-25 · Consolidation (D60): "science sections" replaces
  "chapters".
- v0.4 · 2026-12-25 · The light depths are settled: about 1 percent left in the
  clearest ocean water, from Smith and Baker (1981). The pressure instrument is
  a fit held to five UNESCO values. The echo timer is added. Sources, formulas,
  tests and open questions follow.
- v0.3 · 2026-12-25 · In V1 the two instruments are shown inside Science and
  there is no Lab item (D44); title and scope say so. The engine and its tests
  are unchanged.
- v0.2 · 2026-12-24 · Closing slice named: part 1, the static site (D20). The disagreement on green light stated with both figures as the mock-up has them; a missing source fails the build (D11).
- v0.1 · 2026-12-24 · First draft, in the definition pass.
