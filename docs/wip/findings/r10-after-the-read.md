# Revision 10: after the independent read

> Working note · 2026-12-25 · An independent reader judged the document set not ready to build from. This note records
> what was changed in answer to the findings on the ADRs, the scope note, the plan, stale references and public-safe
> content. The technical reference and RFC-004 were revised separately.

The ADRs were corrected in place because D21 says "The append-only rule applies from the sign-off of the set", and no
row of the [register](../2026-12-24-owner-decisions.md) records a sign-off.

## A. The three ADRs

| Document | Changed | Checked against the finding |
|---|---|---|
| [ADR-014](../../adr/ADR-014-extension-owned-tables-nothing-scheduled.md), renamed | Title and Decision narrowed to own tables and nothing scheduled until the platform's data jobs land; the platform's worker moved to "Not decided here"; what is on hold and what the load still needs; the RFC-141 review link and the not-verified marking restored | Holds. The sentence that the files "take no further work" was wider than D72 |
| [ADR-013](../../adr/ADR-013-prerendered-pages-own-origin-and-event-share-picture.md) | Who adds the preview tags moved to "Not decided here"; three quotations of ADR-003 restored | Holds. RFC-015, open question 12, already lists the choice. D79 itself names both ways |
| [ADR-015](../../adr/ADR-015-bathys-builds-on-the-seams-the-spike-ran.md) | The setting moved to "Not decided here"; steps 7, 9 and 12 read the less favourable way; the workflows on `73d79aa` added | Holds, with two qualifications below |
| [RFC-017](../../rfc/RFC-017-the-spike.md), 0.8 | The same three rows | Closed stays closed |

Two qualifications to the finding on the results table:

- **Step 7.** The exit line as worded asks for a row "that the platform's own code wrote, not SQL of the extension",
  and the row was written by the platform's `record_run`, called by our wrapper. The table now says it fails if the
  platform is to record a run by itself, not that it fails as worded.
- **Step 12.** The step's table records a row the command line wrote. The same note also records that the public server
  returned the cells step 7's scheduled runs had stored; a one-shot run of the same day came between, so which wrote
  them last is not shown. ADR-015 says both.

Step 2 already read as a failure in both tables and is unchanged.

## B. The scope note

[The note](../2026-12-25-v1-scope.md) now rests on D1 to D81: ADR-013 for ADR-003; who makes the share picture; how the
jobs run (D54, D80, D77) and who builds the platform's change (D72: "the owner hands it to someone to get it into that
branch"); the routes that wait for a source (D19, D29); the counts; O98 to O101; what the spike ran. No decision is
changed. The counts were read from the mock-up's data files. Glossary terms, pictures and illustrations were not
recounted and say so.

## C. One definition of "Part 1 done"

[RFC-016](../../rfc/RFC-016-development-and-operations.md) §7 is kept. The plan and the scope note cite it, and the
scope note's column of exit sentences for all three parts is removed. The plan's "served from a preview address" is
now open point 8 of the plan.

## D. The plan

[The plan](../2026-12-25-after-the-pilot.md): the toolchain as existing; step 0; the tile figures as temperature's
alone; two columns in the content table; the unenforced source rule as a gap with a proposal; open points 5 to 17.
The finding holds: the source check with its check on reports 164 facts and three entries with no source.

## E. Stale references

| Document | Change |
|---|---|
| [PRD-002](../../prd/PRD-002-pulse.md) 0.4, [IA](../../uxs/BA_IA.md) 0.12 | The share picture is the extension's (D79), not built |
| [BA-02](../../concept/BA-02-project-concept.md) 0.9 | ADR-013 for ADR-003; the same open line in section 5 |
| [ADR-004](../../adr/ADR-004-curated-content-as-files.md), [ADR-006](../../adr/ADR-006-one-card-and-panel-pattern.md) | Corrected in place (D21): the reference to ADR-005; the share picture no longer listed as open |
| [Step 7](spike-step-7.md) | One dated line: the data-jobs seam is not built. Issue 2836 was open and the branch had no such seam on 2026-12-25 |
| [RFC-016](../../rfc/RFC-016-development-and-operations.md) 0.7, [toolchain](toolchain.md) | The content workflow is written, not committed, held until O98 |
| ADR-005, RFC-001, [r9](r9-adrs.md) | Links follow ADR-014's new file name; no version change |

## F. Public-safe content

| Where | What |
|---|---|
| `docs/research/2026-12-22-oceancanvas-and-dive-app.md`, renamed | A private repository name removed from the file name, title, lines 4 to 10 and the section on it |
| `docs/research/2026-12-22-finance-concept-ruled-out.md`, renamed | Another removed from the file name, title and first paragraph |
| `docs/research/README.md`, the two rows; `docs/research/2026-12-22-advisor-review-session.md` line 56; `mkdocs.yml`, two entries | The same two names |
| `docs/wip/2026-12-22-refocus-brief.md`, lines 57, 58, 92 to 94, 101, 165 | Deployment description generalised; a private repository name removed |
| `docs/concept/BA-03-data-catalog.md` 0.5, lines 951 and 1037 | A private repository name removed |
| `docs/concept/BA-04-technical-architecture.md` 0.10, §5 and OQ-13 | The same |
| `docs/wip/findings/spike-step-8-13-14.md` line 149 | A sister product's host name removed |
| `docs/research/2026-12-22-orrery.md` line 39 | Another project's deployment description generalised |
| `docs/research/2026-12-22-advisor-review-v0.3.md` line 45 | A kind of server removed |

A search of `docs/` and `README.md` for tailnet names, local paths, `.local` names and private address ranges found
nothing. The history keeps the earlier text (D22).

## Still disagrees, or disagrees elsewhere

| Where | What |
|---|---|
| TA `map` | The versions of RFC-016 (now 0.7) and RFC-017 (now 0.8) |
| `prd/index.md` | PRD-002 is 0.4 |
| RFC-016 §7 and D20 | Part 1's list has no Stories; the plan builds them in Part 1 |
| The sister product's name | It stands in documents and in the name of a research note. Only its host name was removed |
| `web/package.json` and D81 | Four lint packages installed that D81 does not name (revision 9) |

## Not read or checked

- No test, build of the app, server or import was run. `scripts/content_check.py` and `make docs-check` were.
- The whole of `docs/` was searched for names and addresses, not read. Files outside `docs/`, `README.md` and
  `mkdocs.yml` were not searched.
- The private repository names searched for are those of the owner's account; a private name of another account would
  not have been found.
- Platform line numbers were not re-read.
- The `docs-write` skill and its scanner are not on this machine, and no `docs-reviewer` has read the changed pages.
