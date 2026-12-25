# Fifth revision: the corrections left over from the fourth

**Date:** 2026-12-25. From the [owner's decisions](../2026-12-24-owner-decisions.md), D1 to D59.

## Changes

| File | Version | Section | What | From |
|---|---|---|---|---|
| TA | 0.10 | web-app, route table, response shapes, open points | 1982-2011 the default; the choice carried in the address; routes 6, 7, 8 take `baseline` | D59 |
| TA | 0.10 | route table | `unavailable` (source in V1, did not answer) told apart from absent; route 23 lists only V1 sources | D19, D35 |
| TA | 0.10 | curated-files, records about pictures, data dictionary | `platform_id`; `no_derivatives`; served and unserved drawing records; no platform id column until a query reads it, as RFC-004 has it | D12, D41, D48, D49 |
| TA | 0.10 | header, open points, map | O96, O97; four RFC version cells | D31 |
| RFC-002 | 0.4 | baseline conventions, open questions | Default decided; routes 6, 7, 8 take the parameter | D59 |
| RFC-014 | 0.4 | constraints, strip, baselines, open questions | Default decided; absent is not unavailable; O96 and O97 | D19, D31, D59 |
| RFC-015 | 0.5 | sections 1, 3, 4 | Baseline in the address; seven openers; one garbled sentence in section 3 repaired | D58, D59 |
| RFC-007 | 0.8 | build gate, section 6 | Served and unserved drawing record field by field; the stale sentence about the served file removed | D12, D49 |
| RFC-004 | 0.3, unchanged | none | Already states `platform_id`; TA now agrees | D41 |
| BA-04 | 0.7 | sections 2 to 7, 9, 12 to 14, 19, 20, 21 | Statements that D23 to D59 made wrong; closed or narrowed questions marked with their D numbers | D24 to D59 |

## Still disagrees

- **Detection over the whole record (O97).** RFC-001 §5 orders the backfill as including "detection day by day" under
  each baseline, which reads as deciding O97. TA and RFC-014 state it as open. RFC-001 was not assigned.
- **Search and the server log (D50).** RFC-012 §2: a split full-text index fetches word files whose names show a
  search's first letters to the web server's log. D50 says no search word leaves the browser. Not this pass's file;
  noted for the owner.
- **The query name `baseline` in a page's address** is proposed in TA and RFC-015; no decision names it.

## Now disagrees elsewhere

| File | Section | Sentence |
|---|---|---|
| `docs/uxs/BA_IA.md` | url-structure, "State carried in a query" | lists `img`, `hero` and `lens`; no baseline (D59) |
| `docs/rfc/index.md` | version cells | RFC-002 v0.3, RFC-007 v0.7, RFC-014 v0.3, RFC-015 v0.4; now v0.4, v0.8, v0.4, v0.5 |
| `docs/rfc/RFC-001-scheduled-jobs-and-run-record.md` | §5, last paragraph | "How far back the other sources are loaded is not decided": true, without O96 |
| `docs/wip/2026-12-24-owner-decisions.md` | Open | has no row for O96 or O97 yet |

## Not read or checked

- No platform code, provider terms or mock-up page was opened; nothing was run or measured. The mock-up's two
  drawing record files were read by script, field names and the `tool` values.
- The strip's four cards in the mock-up were taken from the task and not checked in the page.
- BA-04 was read in part: sections 1 to 7 up to line 420, then 420 to 1019 and 1020 to the end. Its §2.3 to §5.2
  code and tables were not checked against other documents. BA-00 to BA-03, BA-05 and BA-06 were not read.
- RFC-001, RFC-011, RFC-012 and IA were searched or read in excerpt.
- UXS documents, PRDs and ADRs were not read.
- No `docs-reviewer` pass was run, and the `docs-write` scanner was not found on this machine.
