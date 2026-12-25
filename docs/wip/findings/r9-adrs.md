# Revision 9: the superseding ADRs, the spike closed, and the toolchain as built

**Date:** 2026-12-25. Sources: the [register](../2026-12-24-owner-decisions.md) to D81, the
[toolchain note](toolchain.md), revisions [7](r7-spike-into-ta.md) and [8](r8-spike-into-rfcs.md), and the code at
commit `73d79aa`. No code was changed.

## What was written

| File | Version | What, and why |
|---|---|---|
| [ADR-013](../../adr/ADR-013-prerendered-pages-own-origin-and-event-share-picture.md) | new | Supersedes ADR-003: the extension draws an event's share picture and adds its tags (D79) |
| [ADR-014](../../adr/ADR-014-extension-owned-tables-and-platform-run-jobs.md) | new | Supersedes ADR-005: the platform's worker runs the jobs; until then by hand (D77, D80) |
| [ADR-015](../../adr/ADR-015-bathys-builds-on-the-seams-the-spike-ran.md) | new | Closes RFC-017, with its results |
| ADR-003, ADR-005 | status line only | Marked Superseded with a forward link |
| TA | 0.13 | `map`, references, §stack with the tools of D81, schema check, stack checks, who changes the platform |
| RFC-017 | 0.7 | Closed into ADR-015 |
| RFC-015 | 0.8 | Schema validation in the build and its test; 10 audit findings |
| RFC-016 | 0.6 | Targets and workflows as built, and what is not built |
| RFC-004 | 0.6 | The web build validates schemas; references |
| RFC-001, 002, 012 | 0.6 | References to the superseded ADRs |
| RFC-008, 009, 014 | 0.5 | The same |
| BA-04 | 0.9 | §7.1 and §14.2: who draws the picture, who runs the jobs; references |
| README | | "Status" |
| Both indexes, `mkdocs.yml` | | The new records and this note |

## Which case each superseding ADR was

Both were one statement inside a wider record that otherwise stands, so each new ADR supersedes the old one in whole
and restates the rest.

- ADR-003, in its Decision: "and the platform draws a share picture per event. The platform's seam for that picture
  is not verified."
- ADR-005, in its Implementation notes and not in its Decision: "until the platform schedules them in its public
  mode, a small process of ours triggers them (D54)."

D21 says the append-only rule "applies from the sign-off of the set". No sign-off was found in the register. The task
asked for superseding records, so nothing was corrected in place.

## RFC-017: closed

Its closing evidence, whole: "The filled results table, with the pinned commit, produced by the spike. A failed row
is evidence too: it names the document that changes."

The table has a row for steps 0 to 14, row 0 names the pinned commit, and the two failed rows name what changes (O98;
D33, which D79 amends). "With the pinned commit" is read as the table recording it, which "The platform commit is
pinned first and written into the results" supports. It is not read as every step having run at that commit: steps 1
to 7 ran at `e7f64d117a61`, and 2 to 7 were not run again. Two things the RFC proposes outside its closing evidence
are not fully met: the lines TA cites are not all re-read at the pinned commit, and no clean checkout was run by hand.
CI on `73d79aa` installs the platform at `PLATFORM_REF` and passed.

## Still disagrees, not fixed

| Where | What |
|---|---|
| `prd/PRD-002-pulse.md`, about lines 108 to 110 | Says it is not verified that the share picture can be made as planned; step 14 failed and D79 answered |
| `uxs/BA_IA.md`, the event row of the address table | "the platform's means for that picture is not verified" |
| `adr/ADR-006`, "Not decided here" | How the share picture is made; D79 decides who makes it. Accepted, so not edited |
| `adr/ADR-004`, Consequences; `concept/BA-02` line 131 | Still cite ADR-005 and ADR-003 |
| `web/package.json` and D81 | It also holds `@eslint/js`, `typescript-eslint`, `eslint-config-prettier` and `globals`, which D81 does not name |
| The register, O101 | 7 audit findings; the toolchain note counts 10 after the installs |
| `wip/2026-12-25-after-the-pilot.md` | Says no make target or CI job exists, 49 tests, and that RFC-016 closes on the pin and layout. Its closing evidence also asks for Part 1's, so it stays open |
| `wip/findings/toolchain.md` | Says no workflow has run on GitHub; four have passed since |
| `.github/workflows/content.yml` | Untracked in the working tree. The documents say the content workflow is held |
| RFC-001, open question 2 | How a hand run reaches the platform's run record once the wrapper is deleted: open, and ADR-014 leaves it so |
| TA §contracts/route-table and the code | Route 5's `place_id`, as revision 7 recorded |

## Not read or checked

- No test, build, server or import was run here, `make content-check` apart, which fails on the two `intl`
  references. The CI results were read from GitHub, not their logs.
- `npm audit` was not run; the count of 10 is the toolchain note's.
- Platform line numbers were not re-read.
- The RFCs changed for references only were not otherwise re-read.
- No `docs-reviewer` has read the changed pages, and the `docs-write` skill and its scanner were not found on this
  machine.
