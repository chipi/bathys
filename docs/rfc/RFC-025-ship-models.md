# RFC-025 — Ship models

> **Status** · Draft v0.2  
> **TA anchor** · TA §components/craft-model · TA §constraints/performance-gate  
> **Related** · [RFC-021](RFC-021-craft-models-data-loading-and-views.md),
> [ADR-024](../adr/ADR-024-craft-models-are-a-view-on-the-atlas-asset.md), the
> [ship model recipe](../recipes/ship-model.md)  
> **Closes into** · ADR (pending)  
> **Closing slice** · The review and publication of the first ship, Calypso, in version 1.1  
> **Why this is an RFC** · A ship asks for things a diving craft does not, and each has more than one honest
> answer.

## The question

A craft model ([RFC-021](RFC-021-craft-models-data-loading-and-views.md)) is a machine a few metres long, seen whole
against a studio floor. A ship is some 40 m long, stands half under the sea, holds rooms on several decks and is read
on a phone that is taller than it is wide. The question is how much of this the model file says, how much the viewer
knows, and where ships stand beside the craft.

## Use cases

A reader on a phone opens Calypso, sees her at her waterline, takes the sea away to see the whole hull, cuts her open
and presses a room to learn its name. A reader follows the diving saucer over the side, step by step. A writer adds
the next ship without changing code.

## Proposed approach

A ship is a model like any other, with the same file, page and limits. Six things are added, each general:

- **A sheet through a grid of points** (`skin`): a hull, a deck or a wall. The lines of a hull are faired by the
  maker's script, which also reports how far the surface lies from each drawing; the file holds the result.
- **A rail** (`rail`): posts and bars along a line, said once and not post by post.
- **The sea** (`water`): one surface at the waterline with a pale edge where the hull meets it, drawn where a view or a
  step asks for it. Without it the whole hull stands dry. From above it gives back the sky at low angles and lets the
  hull show from steeper ones. From below the sky is seen only in a round window of about 97 degrees overhead, and
  outside it the surface mirrors the water. A step may ring a thing afloat.
- **Views that open** (`open`, `without`): a view takes away the port side of named parts, or whole parts.
- **A narrow picture** (`tall`): a view names a second direction for a stage taller than it is wide.
- **Steps that move things** (`step_parts`, `show`, `hide`, `shift`): a model holds apart the pieces that only a step
  shows, so that they are neither listed nor counted as parts of the ship. A step adds them, takes parts away and moves
  a thing, so that a crane is one machine in several poses.

One model's pieces stand in another by a `move` on a compound part: the diving saucer on Calypso's deck is its own
model's outer parts.

**Beside the craft.** The page that stands the craft side by side gives ships a row and a scale of their own, under
the craft (`lineup.kind` is `ship`). A ship has no depth reached.

**Views.** A ship has every view a craft has but the dive: it stays on top. Taken apart, its decks lift off the hull
with what they carry, then its rooms, upper works, gear and the things under water come away. Its drawing is cut on
the centre plane. A dimension stands only where a source gives the figure, and the drawing says that it is not a
builder's plan and what its upper works are judged from. A thing inside that a source names and no drawing sizes is a
plain volume, marked on its card as not documented, with what is ours named.

**A drawing of many parts.** The drawing merges the meshes one plane cuts, and marks each part's number and its
normal in one pass, so that a ship costs no more calls than a float. The seams between planks are not drawn.

**Budget.** The limits of RFC-021 hold unchanged. The data file the page fetches for Calypso is 40 KB with
`gzip -9`, of the 100 KB allowed, for 139 parts and 18 pieces that only steps show (measured on the build of
2026-12-30). Her first view draws at most 616 calls and 252,292 triangles in a frame. Nothing is loaded in levels and
no interior is fetched apart. With the two views of v0.2 the data file is 42 KB as built, for 142 parts; taken apart
she draws at most 609 calls and 259,102 triangles, and her drawing 15 calls and 753,306 triangles (measured on the
build of 2026-12-31). The written model file is larger, 73 KB with `gzip -9`, and no reader fetches it.

**Words.** A part read off a drawing says "Our reading of the drawings", on every craft, and not "of the
photographs". The first view of a ship is named "The ship".

## Alternatives considered

- **A kind of model of its own for ships**: two schemas, two pages and two viewers for one difference of size.
- **Levels of detail, and interiors loaded when the reader looks inside**: no need at the measured size. It returns
  if a ship's file passes the limit.
- **Lines as parameters (stations with a half breadth, a deck and a keel height)**: the existing lofted shape draws
  flat sides and cannot follow a round bilge or a raking stem.
- **A clipping plane for the cut**: the soft shade and the shadow are drawn without it and show the side that was cut
  away. Hiding the port copies needs no shader.
- **All ships and craft at one scale**: at Calypso's size the diving suit is a speck.
- **A mesh file**: as RFC-021 says.

## Trade-offs

A sheet through points is exact only at its points. Rails are regular where a real ship's are not. The sea is a
picture of a surface: it bends no light.

## Open questions

- Frames a second on a mid-range Android phone.
- Whether a second ship needs a hull built up from sections in the file, or the script is enough.
- Whether ships and craft belong on two pages.

## Closing evidence

The built size of Calypso's data, the triangles and draw calls the running scene reports, the owner's look on a phone,
and the independent review of the model. Available at the closing slice.

## Closes into

An ADR: what a ship adds to a model, and where ships stand beside the craft.

## Links

[RFC-021](RFC-021-craft-models-data-loading-and-views.md) · [the ship model recipe](../recipes/ship-model.md) ·
[the technical reference](../adr/BA_TA.md)

## Changelog

- v0.2 · 2026-12-31 · A ship is taken apart and has a drawing, cut on the centre plane. The drawing merges its
  meshes and leaves plank seams out.
- v0.1 · 2026-12-30 · First draft.
