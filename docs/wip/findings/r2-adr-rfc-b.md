# Findings, revision 2: the ADRs of the pass and nine RFCs

> Working note · 2026-12-24 · Reviser of ADR-003 to ADR-012 and RFC-003, 004, 006, 008, 009, 010, 012, 016 and 018.
> D-numbers and O-numbers are rows of the [owner's decisions](../2026-12-24-owner-decisions.md). "TA" is
> `docs/adr/BA_TA.md`, which another reviser was changing to v0.7 at the same time, as were the mock-up and other
> documents.

## What changed

Every ADR gained a Changelog section (D21). Every RFC went up by 0.1.

| File | Section | What | From |
|---|---|---|---|
| ADR-003 | Decision, Not decided | Root and Globe addresses; layers from routes; limits by design; embedded video player; search after V1; O31 | D2, D7, D8, D13, D15, "Already said" |
| ADR-004 | Changelog | No change to the decision | D21 |
| ADR-005 | Consequences | Platform search is after V1 | D7 |
| ADR-006 | Decision, Alternatives, Not decided, Implementation | A page per entry shown as the panel; Globe card and Atlas panel; no person or event catalogue | D3, D6, D17 |
| ADR-007 | Decision, Not decided | Non-commercial pictures; photograph at 3 marked as a reading; O70 | D16 |
| ADR-008 | Decision, Not decided, Implementation | Served record names no model or tool; blueprint and logbook in the owner's words; O71 | D12, "Already said" |
| ADR-009 | Decision | Length is the recipe's target; the reading marked | "Already said" |
| ADR-010 | TA anchor, Context, Decision, Alternatives, Not decided | 945,985 files (RFC-011 §9); what is and is not covered; O73, O95 | D14, D15 |
| ADR-011 | Decision and the sections after it | Three parts; sources; unsourced layers absent; Lab; Lens; no tours; English; no error report | D1, D4, D5, D9, D11, D18, D19, D20 |
| ADR-012 | Decision, Rationale, Not decided | "At build time" becomes RFC-013's proposed timing, marked; O80 to O82; title kept | D1, review 1.3 |
| RFC-003 | Header, approach, open questions, evidence | Part 2; `err_mean` cited from TA; O34 | D20 |
| RFC-004 | Header, constraints, kinds, relations, check, corrections, questions, evidence | D11; places are the relation `visited`; O50 to O53; what the spike tests | D6, D11, D20, r1 contradictions 1 and 5 |
| RFC-006 | Header, why it waits | After V1 | D20 |
| RFC-008 | Header, a statement at the top, mock-up paragraph, languages, questions, evidence | No tours in V1; after V1 | D18, D1 |
| RFC-009 | Header, question, goals, event list, questions, evidence | Part 1; tour events removed; O72 | D17, D18, D20 |
| RFC-010 | Header, mock-up paragraph, constraints, §5, §7, alternatives, questions, evidence | Card and Atlas panel; Part 3; O23, O50; heatwave absent until real | D3, D8, D17, D18, D19, D20 |
| RFC-012 | Header, question, questions, evidence | Part 1; platform search after V1; O54 | D7, D20 |
| RFC-016 | Header, gates, §7, questions, evidence | Three parts and "done"; O90 to O92 | D11, D19, D20 |
| RFC-018 | Header, §2, alternatives, questions, evidence | Part 1; both figures for green light | D11, D20, review |

## Still disagrees

| What | The two places |
|---|---|
| Whether a marine heatwave is a place (O50). RFC-004 proposes it is not and gives the sample record no file, which also sits against D11's "nothing is dropped" | RFC-004 §1; RFC-010 §7 and the mock-up's places catalogue |
| How deep green light reaches. A fact to settle at a source before RFC-018's reference table is written | `web/mockup/science.html`, text ("by 100 m only blue and some green are left"); the same page's figure description and `web/mockup/lab.html` ("green 50 m") |
| What the hero is when nothing reaches 4: a photograph at 3 stays, against "a 4, a 5 or a drawing" | `docs/recipes/picking-pictures.md`, the rule for a photograph at 3; its verification list. To be confirmed by the owner |
| The card's second control, "Show all"; D17 names one button (RFC-010 open question 4, not in the register) | `web/mockup/heroes.js`; D17 |
| Two highlight cards have no picture (WHOI, heatwave); D17 says one picture | `web/mockup/heroes.js`; D17 |

## Now disagrees elsewhere

| File | Section | The sentence or cell |
|---|---|---|
| `docs/rfc/index.md` | RFCs | Versions are v0.1 to v0.4; RFC-010's title ends "with the side panel". New versions: 003 v0.2, 004 v0.2, 006 v0.2, 008 v0.4, 009 v0.3, 010 v0.5, 012 v0.2, 016 v0.2, 018 v0.2 |
| `docs/adr/BA_TA.md` | map, RFCs | The same nine versions (its RFC-010 title is already right) |
| `docs/adr/BA_TA.md` | contracts/open-points and "The entry as a file" | "A mission's places: relation `visited` (RFC-004) or a `places[]` field": RFC-004 now proposes the relation |
| `docs/rfc/RFC-017-the-spike.md` | Trade-offs | "a `places[]` field on a mission is the other one TA leaves open" (still true of TA; not of RFC-004) |
| `docs/wip/findings/w2-rfc-a.md` | proposal 5 | Proposes `places[]` (a working note; nothing to change) |
| `docs/uxs/UXS-004-globe.md` | Layout, Acceptance | "Side panel", "Where the side panel leads", a highlight card with two facts (another reviser may be on it) |
| `docs/recipes/house-graphics.md` | step 4 | "One record per image, in the image's credit record (RFC-007): the tool, the model": does not say that the served record omits them (D12) or name `house-graphics-records.json` |
| `docs/wip/2026-12-24-owner-decisions.md` | D17, D18 | "Not yet drawn in the mock-up" and "the mock-up (not yet)": commit `96ba009` has both changes |

## Not read or checked

- RFC-010 and ADR-006 describe the mock-up's Globe as commit `96ba009` has it, made by someone else during this
  revision. It was read as code and not opened in a browser.
- RFC-008's description of the tour player is the earlier draft's, moved to the past tense; `tour.js` was not read.
- TA v0.7 was read at its route table, web-app, open points and a few constraints, not whole. v0.6 was read whole.
- UXS, PRD, PA and IA files were searched for a few points, not read.
- The concept package, the prototypes and the platform's code were not opened. Platform file and line references in
  RFC-004, RFC-012 and RFC-016 are unchanged and not re-verified.
- No source was read for the depths of light (RFC-018).
- No `docs-reviewer` has read the changed pages.
