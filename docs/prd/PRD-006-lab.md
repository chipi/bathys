# PRD-006 — Lab

> **Status** · Draft v0.2 · 2026-12-25  
> **Sources** · BA-02 §8; the mock-up (`web/mockup/lab.html`); the owner's decisions D4, D10, D11, D19; ADR-011  
> **Audiences** · curious-non-specialist, diver, student-researcher (PA §audiences)  
> **Promises** · science-you-can-check, works-for-everyone, open-to-everyone (PA §promises)  
> **Principles** · science-is-primary, depth-is-literal, honest-about-limits (PA §principles)  
> **Why this is a PRD** · A person who has read what water does to light and to a body feels it by changing the
> depth with their own hand.

A girl doing a school project on the deep sea has read that pressure rises with depth. It means nothing yet. In
the Lab she takes the slider marked "Pressure at depth" and drags it. Ten metres: 2 bar. She keeps going. A
thousand metres, then four thousand, then the far end at eleven thousand, and the large number in the middle of
the card passes a thousand bar. She lets go, drags back to the top, and does it again slowly, watching for where
it doubles.

## The problem

Depth is the one thing about the ocean that nobody on land can sense. A sentence says red light is gone within a
few metres and pressure grows by a bar every ten, and the reader nods and keeps neither. A diver knows both in
the body and often not as numbers.

A chart shows the answer at every depth at once. An instrument makes the reader ask for one depth, then
another, and the relation between them is something they found.

## The experience

The Lab is a page of instruments: "Move the depth and watch what the water does."

**Light at depth.** One slider, from the surface to 120 m, and five named colours in a row: red, orange, yellow,
green, blue. As the slider goes down the colours drop out one after another, red first and blue last. The depth
reads beside the slider. Each colour carries its name, so the instrument reads without seeing colour.

**Pressure at depth.** One slider, from the surface to 11,000 m, and one large figure in bar. The card states the
rule it uses: about 1 bar for every 10 m of seawater, plus 1 bar of air at the surface.

**Dive profile.** A third card holds no instrument. It says that a decompression simulator comes after its
engine is validated, because a wrong dive table is a safety risk, and it says "Planned · not a dive-planning
tool". The visitor learns what is missing and why.

A visitor arrives from the top bar, or from "Try it in the Lab" at the end of the light lesson on Science. On a
phone she presses "More" at the foot of the screen, and a short sheet offers Science, the Lab, and Sources and
credits, each with a line on what it holds. Both
sliders work by touch, mouse or keyboard. Nothing is signed into and nothing is saved: the next visit starts
where the first did.

Each instrument says what it rests on. The light card speaks of clear open water, because coastal and turbid
water behave differently. Its depths and the pressure rule carry their sources, so a student who wants to quote
them knows where to go. The mock-up marks the light figures "sample" and names no source for either card; in V1
they are sourced, like every number on Bathys.

## Why now

The two instruments are small, depend on no live data and teach the two facts that the rest of the descent rests
on. They give Science somewhere to send a reader who wants to try rather than read. They also set the manner of
the Lab before the hard instrument arrives: state the rule, name the water it applies to, say what is not
offered.

## Success looks like

- A visitor moves a slider past the depth they came to look up, to see what happens further down.
- A reader of "Light, 101" tries it in the Lab and can then say which colour goes first.
- A diver finds nothing on the page that they could mistake for advice about a dive.
- A student quotes a figure from the Lab and can say where it comes from.

## Out of scope

- The decompression simulator, its tissue compartments, deco schedule, gas mixes and model comparison. After V1.
- The freediving model, narcosis, oxygen toxicity, sound and thermal instruments of BA-02 §8. After V1.
- The top dive sites and "Plan This Dive". After V1.
- Dive planning of any kind, in V1 or later. No saved plans, no dive computers, no tables to follow.
- The explanation itself. It lives on Science ([PRD-005](PRD-005-science.md)).

## The sharpest threat

The Lab has a label of its own in the top bar on the assumption that two sliders are enough to be a place. If a
visitor reads them as a sample of something unfinished, with a third of the page announcing what is not there,
then the surface promises more than it gives, and the same visitor trusts the other six a little less. The two
instruments would then belong inside the Science articles they illustrate.

## Open threads

- The sources for the colour depths and the pressure rule.
- Open: whether the Lab keeps its own place in the bar with two sliders (O61).
- What the Lab says about the dive profile when the simulator's date is unknown.
- The way from the Lab back to Science, which the mock-up does not draw apart from the Science Lens.
- RFC-018, the Lab's engines; UXS-008, the Lab.

## Links

- [PA](BA_PA.md), [IA §surfaces/lab](../uxs/BA_IA.md)
- [ADR-011](../adr/ADR-011-v1-scope.md)
- [PRD-005](PRD-005-science.md), [PRD-007](PRD-007-sources-and-credits.md)

## Changelog

- v0.2 · 2026-12-25 · A phone reaches the Lab through "More" (D10); the simulator and dive planning after V1 (D4); the
  place of the Lab in the bar named as open (O61).
- v0.1 · 2026-12-24 · Created.
