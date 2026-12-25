# PRD-006 — Lab

> **Status** · Draft v0.3 · 2026-12-25  
> **Sources** · BA-02 §8; the mock-up (`web/mockup/science.html`); the owner's decisions D4, D10, D11, D19, D44;
> ADR-011  
> **Audiences** · curious-non-specialist, diver, student-researcher (PA §audiences)  
> **Promises** · science-you-can-check, works-for-everyone, open-to-everyone (PA §promises)  
> **Principles** · science-is-primary, depth-is-literal, honest-about-limits (PA §principles)  
> **Why this is a PRD** · A person who has read what water does to light and to a body feels it by changing the
> depth with their own hand.

The Lab, as a place of its own, comes after V1. What V1 holds of it is two instruments inside Science.

A girl doing a school project on the deep sea has read that pressure rises with depth. It means nothing yet. In
Science, under Pressure, she takes the slider marked "Pressure at depth" and drags it. Ten metres: 2 bar. She keeps
going. A thousand metres, then four thousand, then the far end at eleven thousand, and the large number passes a
thousand bar. She lets go, drags back to the top, and does it again slowly, watching for where it doubles.

## The problem

Depth is the one thing about the ocean that nobody on land can sense. A sentence says red light is gone within a
few metres and pressure grows by a bar every ten, and the reader nods and keeps neither. A diver knows both in
the body and often not as numbers.

A chart shows the answer at every depth at once. An instrument makes the reader ask for one depth, then
another, and the relation between them is something they found.

## The experience

**In V1, inside the lesson.** Each instrument sits where its idea is being explained, so the reader reads three
sentences and then tries them.

**Light at depth.** One slider, from the surface to 120 m, and five named colours in a row: red, orange, yellow,
green, blue. As the slider goes down the colours drop out one after another, red first and blue last. Each colour
carries its name, so the instrument reads without seeing colour. It speaks of clear open water, because coastal
and turbid water behave differently.

**Pressure at depth.** One slider, from the surface to 11,000 m, and one large figure in bar, with the rule it
uses: about 1 bar for every 10 m of seawater, plus 1 bar of air at the surface.

Both work by touch, mouse or keyboard. Nothing is signed into and nothing is saved. The light depths and the
pressure rule carry their sources, so a student who wants to quote them knows where to go.

**After V1, the Lab.** When the decompression simulator's engine is validated, the Lab comes back as a surface of
its own, with its item in the top bar. A diver sets a depth and a time and watches gas load and leave the body,
under published models that are named. It states its rule, names what it applies to and says, every time, that it
is not a tool for planning a dive. It waits because a wrong dive table is a safety risk.

## Why now

The two instruments are small, depend on no live data and teach the two facts that the rest of the descent rests
on. Science is where a reader meets those facts, so that is where they go. A page of its own waits for something
that needs one.

## Success looks like

- A visitor moves a slider past the depth they came to look up, to see what happens further down.
- A reader of "Light, 101" tries it on the spot and can then say which colour goes first.
- A diver finds nothing there that they could mistake for advice about a dive.
- A student quotes a figure from an instrument and can say where it comes from.

## Out of scope

- A Lab page, or a Lab item in the bar, in V1.
- The decompression simulator, its tissue compartments, deco schedule, gas mixes and model comparison. After V1.
- The freediving model, narcosis, oxygen toxicity, sound and thermal instruments of BA-02 §8. After V1.
- The top dive sites and "Plan This Dive". After V1.
- Dive planning of any kind, in V1 or later. No saved plans, no dive computers, no tables to follow.
- The explanation itself. It lives on Science ([PRD-005](PRD-005-science.md)).

## The sharpest threat

The return of the Lab assumes that a free, plain simulator that refuses to plan a dive is something divers come
for and understand as teaching. If they read its schedules as tables to follow, however often it says otherwise,
the surface is a safety risk and cannot open, and V1's two sliders are all the Lab there is.

## Open threads

- The sources for the colour depths and the pressure rule; the mock-up marks the colour depths "sample".
- When the simulator comes is not set.
- The mock-up still holds its old Lab page, which no page's navigation leads to.
- RFC-018, the Lab's engines; UXS-008, the Lab.

## Links

- [PA](BA_PA.md), [IA §surfaces/lab](../uxs/BA_IA.md)
- [ADR-011](../adr/ADR-011-v1-scope.md)
- [PRD-005](PRD-005-science.md), [PRD-007](PRD-007-sources-and-credits.md)

## Changelog

- v0.3 · 2026-12-25 · The Lab leaves V1's bar: its two instruments sit inside Science, and the Lab returns after V1
  with the simulator (D44, amending D4 and D10); the argument and the sharpest threat restated.
- v0.2 · 2026-12-25 · A phone reaches the Lab through "More" (D10); the simulator and dive planning after V1 (D4); the
  place of the Lab in the bar named as open (O61).
- v0.1 · 2026-12-24 · Created.
