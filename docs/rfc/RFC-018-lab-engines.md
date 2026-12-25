# RFC-018 — The Lab's engines: the two instruments inside Science, and how they are tested

> **Status** · Draft v0.3  
> **TA anchor** · TA §components/lab-engines · TA §components/decompression-engine · TA §constraints/decompression-tests · TA §constraints/every-fact-has-a-source  
> **Related** · [ADR-011](../adr/ADR-011-v1-scope.md), [ADR-012](../adr/ADR-012-fourteen-languages.md), [PRD-006](../prd/PRD-006-lab.md), RFC-015 (the web application), UXS-008 (Lab)  
> **Closes into** · ADR (pending)  
> **Closing slice** · Part 1, the static site  
> **Why this is an RFC** · Each instrument can follow a rule of thumb, a published table or a physical model, and the choice decides what an instrument may claim and what a test can prove.

## The question

V1 has no Lab item in the bar. Its two instruments, a slider for light at
depth and a slider for pressure at depth, are shown inside Science, in the
chapters on light and pressure (D44, which amends D4). The Lab returns with
the decompression simulator. The simulator and dive planning come after V1,
and the Lab is never a dive-planning tool. Whether V1 says anywhere that the
simulator is planned, as the mock-up's Lab card does, is not stated.

What the mock-up computes, in the "101" openers `#light` and `#pressure` of
`web/mockup/science.html` (`web/mockup/lab.html` holds the same two tools):

| Instrument | Input | Rule in the mock-up |
|---|---|---|
| Light at depth | 0 to 120 m, step 1 | A colour disappears below a fixed depth: red 5 m, orange 15 m, yellow 30 m, green 50 m, blue 110 m. Marked "sample", no source |
| Pressure at depth | 0 to 11,000 m, step 10 | `1 + depth / 10` bar, shown with no decimals. No source |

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

- The two instruments run in the browser from constants in the code and call no
  route (TA §components/lab-engines).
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

V1 keeps the mock-up's behaviour, a depth per colour, with each depth taken
from a source for clear open water and the condition stated on the card. The
source is not chosen. Before it is, "gone" needs a meaning: the share of
surface light that is left. If no source gives such depths, the alternative is
a model of exponential loss per wavelength from published coefficients, which
states that share itself. Which published coefficients is open.

The mock-up gives two answers on green, and the fact is settled at a source
before the engine's reference table is written:

| Where | What it says |
|---|---|
| `web/mockup/science.html`, the text | "by 100 m only blue and some green are left" |
| `web/mockup/science.html`, the figure's description | "green 50 m, blue past 100 m" |
| The slider, in `web/mockup/science.html` and `web/mockup/lab.html` | green disappears below 50 m, blue below 110 m |

So the Science text keeps green to 100 m, and the slider and the Science
figure end it at 50 m.

### 3. Pressure: the rule of thumb, labelled

V1 keeps `1 + depth / 10`, shown as absolute pressure and as "about", with the
card saying that it includes the air above and ignores that seawater grows
denser with depth. A published depth-to-pressure formula for seawater is the
reference a test compares it with; the candidate, the UNESCO algorithm of
1983, was not read for this RFC. If the difference at 11,000 m is more than the
card's "about" can carry, the instrument uses the published formula and the
card states the simple rule as a memory aid.

### 4. Units, ranges and display

Metres and bar only, as the mock-up has them. The ranges and steps are those
above. Numbers are formatted for the page's language (ADR-012); the mock-up
fixes English. Colour is never the only sign: each swatch carries its name.

### 5. Tests

- A table of reference points in a data file, each with its source and the
  tolerance allowed, read by the unit tests.
- The ends of each range and each threshold, on both sides of it.
- A test that the figure and the slider on Science read one set of constants.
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

- **A physical model of light from the start,** with a spectrum drawn over
  depth. Set aside for V1: the mock-up shows five colours and one threshold
  each, and V1 is what the mock-up shows. It remains the fallback of section 2.
- **A full seawater equation of state for pressure,** with temperature and
  salinity. Set aside: the card has one input, and inventing a water column to
  feed it adds assumptions a reader cannot see.
- **Keeping the figures marked "sample".** Set aside: V1 shows no unsourced
  fact (ADR-011), and the owner drops nothing that was added to the mock-up
  (decision D11), so each figure gets a source, and a missing one fails the
  build.
- **Computing on a route.** Set aside: the instruments depend on no live data.

## Trade-offs

- The pressure figure is a simplification and says so.
- A depth per colour suggests a sharp edge where light fades gradually.
- A tolerance is a judgement; the test proves agreement within it, not truth.

## Open questions

1. The source of the colour depths, what "gone" means, and whether green
   reaches 50 m or 100 m.
2. Whether blue ends at 110 m, as the slider has it, or is "past 100 m", as
   Science says.
3. The published pressure reference and the tolerance.
4. Does the pressure card round at shallow depths? With steps of 10 m every
   value is whole; a finer step would not be.

## Closing evidence

At the gate of part 1, the static site: the sources chosen and quoted; the
reference table with each point's source; the tests green and red when a
constant is changed by one; the computed difference between the simple rule and
the published formula across the range.

The engine's evidence is not part of this closing. It gets its own RFC when the
reference engine is validated.

## How this closes

- ADR: the two instruments, their formulas, sources and tests.
- The engine's proof obligations of section 6 go into that later RFC.

## Links

- [TA §components/lab-engines](../adr/BA_TA.md)
- [BA-04 §5](../concept/BA-04-technical-architecture.md),
  [BA-03 §8](../concept/BA-03-data-catalog.md)

## Changelog

- v0.3 · 2026-12-25 · In V1 the two instruments are shown inside Science and
  there is no Lab item (D44); title and scope say so. The engine and its tests
  are unchanged.
- v0.2 · 2026-12-24 · Closing slice named: part 1, the static site (D20). The disagreement on green light stated with both figures as the mock-up has them; a missing source fails the build (D11).
- v0.1 · 2026-12-24 · First draft, in the definition pass.
