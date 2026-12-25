# Revision 12: the MVP decisions

**Date:** 2026-12-25. The documents brought to D89 to D95 of the [register](../2026-12-24-owner-decisions.md).
Order of authority: a D row, then the code and what ran, then [TA](../../adr/BA_TA.md). No code, schema, workflow or
mock-up file was changed. Nothing is committed.

## What changed while this pass ran

The proof of the day file was committed during the pass (`9234d29`; its findings are
`docs/wip/findings/day-file.md`). The task said its results were not in. The documents still mark the format as being
proved and do not restate it. They do cite two of its results, since leaving them out would have left a false size in
place: a day measured 0.93 MB (median) where D95 was put to the owner with a few hundred KB, and the exit test passed
on a laptop with no phone tried. TA now also names the command and route the proof added, outside the contract.

## Per decision

| Decision | What was overturned | Files changed |
|---|---|---|
| D93, data from 2020 | D31, the whole record since 1981: loads, ranges, charts, titles, size projections | TA; RFC-001, 002, 003, 011, 014; ADR-014 (a dated correction); PRD-001, 002, 007; PA; IA; UXS-004, 005, 010; BA-00, 01, 02, 04; scope note; plan; register (O96, O97) |
| D94, heatwaves kept | The open question of how to detect them (O103) | RFC-003 (§4, new), RFC-001, RFC-014; TA; PRD-002; UXS-005; BA-04; scope note; plan |
| D95, a day file | D14's picture tiles and second value call; the daily job drawing | RFC-011 (§3, §4, alternatives, evidence), RFC-002, RFC-010, RFC-001, RFC-003, RFC-014; TA (routes 18 to 20, `daily-map-files`, `texture-route`, rendered assets, data dictionary, stack); PRD-001; UXS-004; BA-00, 02, 04; scope note; plan |
| D92, runs by hand | The plan's open item on who runs and whether the release waits | RFC-001, TA, ADR-014 (the Changelog line), scope note, plan. No document proposed a stopgap timer (searched for "timer", "stopgap", "cron") |
| D90, twelve stories | D38's eighteen; a Cousteau shelf of stories | PRD-003; UXS-006; IA; BA-02; RFC-004; TA (story shape); scope note; plan |
| D91, years on entries | The proposed hand-written days (O100) | TA (dates); RFC-004; catalogue recipe; UXS-002; scope note; plan |
| D89, tools upgraded | SvelteKit 2 and Vite 5, Node 22.13, ten audit findings (O101) | TA (stack, web app); RFC-015, 016; BA-04 (§2, §20); `toolchain.md`; register (a sentence on D89's row) |

D31 and D14 rows of the register are left as written. ADR-015 is unchanged: it records what ran and does not state
daily tiles as a seam the build stands on.

## Arithmetic used

2,551 days from 1 January 2020 to 25 December 2026. Baseline years 1982 to 2020: 14,245 days. Rates: 2.4 s a day and
44,811,392 bytes for 29 days ([step 9](spike-step-9.md)); 932,290 bytes a day file and 2.82 s to write it
(`day-file.md`). So the load is about 1.7 hours, 3.9 GB of source files and 2.4 GB of day files; the baseline fetch is
about 9.5 hours and 22 GB. The task gave the baseline fetch as about 11 hours and 26 GB: those are the figures of the
whole record from 1981 (16,552 days), not of the baseline years, and the documents use 9.5 hours and 22 GB.

## Open rows added

| Row | Question, short |
|---|---|
| O104 | The baseline's raw files against the rule that raw files are kept; the thresholds' evidence |
| O105 | Whether the Stories index keeps a Cousteau row |
| O106 | The end year of an ongoing mission or asset; whether `years` stays |
| O107 | What a place's timeline lists from those years |
| O108 | How Pulse's globe picture is made when the job draws nothing |
| O109 | Whether floats, sightings and record counts start at 2020 |
| O110 | What the range controls offer on a record from 2020 |
| O111 | Whether D95 stands at 0.93 MB a day, or the file is split |

O100, O101 and O103 are removed as closed. O96 and O97 are kept, narrowed to V2.

## Versions

| Document | Version |
|---|---|
| TA | 0.16 |
| RFC-001, 002, 010 | 0.8 |
| RFC-003 | 0.4 |
| RFC-004, 016 | 0.9 |
| RFC-011 | 0.6 |
| RFC-014 | 0.7 |
| RFC-015 | 0.10 |
| IA | 0.13 |
| PA | 0.6 |
| PRD-001, 007 | 0.4 |
| PRD-002 | 0.6 |
| PRD-003 | 0.5 |
| UXS-002, 004, 005, 006, 010 | 0.4 |
| BA-00, 02 | 0.10 |
| BA-01 | 0.5 |
| BA-04 | 0.12 |

The index pages of RFCs, PRDs and UXS documents were not edited and show the older versions where they show one. TA
`map` shows the new ones. ADR-014, the register, the scope note, the plan and the recipe carry no version.

## Still disagrees

| Where | What | Why it stands |
|---|---|---|
| ADR-010 | Daily maps are picture tiles with a value call (D14) | Accepted ADR before ADR-013. D95 wants a new ADR once the format is adopted |
| ADR-011 | "all eighteen" stories | Accepted ADR before ADR-013 |
| `docs/recipes/story.md` | A story's collection is one of four, Cousteau among them | The recipe does not name eighteen, so it was not in the task |
| `ocean/`, `web/mockup/` | Tiles code beside the day file; "since 1981", a 1981 scrubber, four Stories collections, eighteen | Code and mock-up |
| TA §constraints/raw-files-immutable and D94's reading | The baseline files are not kept | O104 |
| TA §constraints/rights-never-inferred | Bathys redistributes no provider data; a day file hands the browser every value of a day | D95 allows it where terms do; the constraint's words were not changed |
| TA §contracts/route-table | The proof's route `/day-files/{day}` is not in the table | Waits for adoption of the format |
| UXS-004, PRD-001 | "Which baseline the Globe's heatwave layer draws is not decided" | Stale since D59; not one of these decisions |
| Story recipe, PRD-002 | How a page words an event already running when 2020 begins | Not decided (RFC-003, open question 6) |

## Not covered

- **Read in full or in the parts that changed:** the register, `AGENTS.md`, the revision 11 notes, the plan, the scope
  note, RFC-003, 011, 014, 001, 002, PRD-002, 003, UXS-005, 006, ADR-014, 015, `day-file.md`, the catalogue recipe.
  TA was read in most sections, not all of it.
- **Searched by pattern, read only around the hits:** RFC-004, 010, 015, 016; BA-00 to BA-05; IA, PA, PRD-001, 004,
  007, UXS-002, 004, 010; the story recipe.
- **Not read:** RFC-006 to 009, 012, 013, 017, 018 beyond the hits; ADR-001 to ADR-013; BA-06; PRD-005, 006;
  UXS-001, 003, 007, 008, 009; `docs/research/`; the older notes of `docs/wip/`.
- A stale statement worded otherwise than the patterns is not found by them. No independent reviewer has read these
  changes. No build of the app, test or import was run; `make docs-check` was.
- The `docs-write` skill and its scanner were not available to this pass.
