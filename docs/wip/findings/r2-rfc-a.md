# Findings, revision 2: RFC-001, 002, 007, 011, 013, 015 and 017

> Working note · 2026-12-24 · Reviser of seven RFCs. "TA" is `docs/adr/BA_TA.md` v0.7, read after its reviser wrote it.
> D-numbers and O-numbers are rows of the [owner's decisions](../2026-12-24-owner-decisions.md). Nothing was run except
> the lint, the document checklist and the strict site build.

## What changed

| File | Section | What | D number or review finding |
|---|---|---|---|
| RFC-001 v0.2 | Header | Closes at the spike, then Part 2 | D20 |
| RFC-001 | What the platform does today; §1 | The scheduler reads `scheduled_jobs:` from the file it is handed; the callback's and a job runner's arguments | Review Part 3, claim 6 |
| RFC-001 | What the platform does today, Alternatives, Changelog | The player only in general terms | Review 5.3; public-safe rule |
| RFC-001 | §1, Trade-offs, Open questions, Closing evidence | Daily map files; O91, O33; Part 2 evidence | D14 |
| RFC-002 v0.2 | §3, §4 | Every route capped; the series has a default window of 365 days, 366 daily values at most, then stored monthly values | D13; review 2.2 item 4 |
| RFC-002 | §5, §6, Alternatives | Picture tiles and a value call; cache classes for routes 18 to 22 | D14; r1 contradiction 3 |
| RFC-002 | Access sections | D13 stated as decided; protected areas as tiles; non-commercial records | D13, D15, D16; review finding 8 |
| RFC-007 v0.5 | §1, §4, §5 | Hermetic build; one account of `datasets.json`; fetch command; dated checks tied to the commit | Review 1.3 |
| RFC-007 | §6, Open questions, Use cases | Served drawing record against D12; O53, O64, O70, O71, O93; the owner's web address removed | D9, D11, D12, D16 |
| RFC-011 v0.2 | The question, §2, §3, §7 | One table of three kinds of tiles; the older revision is kept; route 14 returns no shapes; O95 | D14, D15; review 2.2 item 6 |
| RFC-011 | Header, Closing evidence | Part 2 for daily maps, Part 3 for ground and protected areas | D20 |
| RFC-013 v0.2 | Header, §1, §3, §8 | After V1; translation before the build; ADR-012's corrected wording | D1, D20, D21; r1 contradiction 6 |
| RFC-015 v0.2 | §1, §2, §3, §4, §7, §8 | Route 21 on `/data`; the panel over the Globe; the share-card seam under O31; `lens=on`; no tour player; pictures fetched by a command | D5, D17, D18; review 1.3, 1.4 |
| RFC-017 v0.2 | Step 2, step 4, steps 9 to 13 | Per-fact sources tested; a data slice; platform search after V1; point lookup, database plane, event shell | D1, D7, D11; review 1.13, "Does the spike test the right things?" |

## Choices made as proposals

None is a decision.

- The series numbers of RFC-002 §4 (365, 366, monthly beyond). TA v0.7 carries them as RFC-002's proposal.
- RFC-017 step 9 stores 30 days, not a few: a 30-day scrub needs them.
- RFC-017 keeps the numbers 1 to 10 and adds 11 to 13, so that references to steps hold.
- RFC-015: the engine cap and a cold event address are checked in later parts and do not hold the RFC open at Part 1.
- RFC-007: `generated_at` is the commit's time and a waiver's expiry is judged at the commit's time, so that one commit
  gives one output.

## Still disagrees

1. Whether a monthly series over the whole record is "a route that returns everything" (D13): RFC-002 §4 and its open
   question 2.
2. "At build time": the titles of RFC-013 and ADR-012 and TA §stack ("Translation") still say it, while both texts and
   TA §components/translation-step put translation before the build. No title was changed.
3. `datasets.json` is committed by proposal (RFC-016); TA §constraints/hermetic-build also allows "stored beside the
   repository" for it. RFC-007, 013 and 015 say committed.
4. The address of the panel over the Globe (D17) is open and in no register row (RFC-015 question 12; IA
   §url-structure).

## Now disagrees elsewhere

| File | Section | What |
|---|---|---|
| TA | `map`, RFCs | Versions: RFC-001, 002, 011, 013, 015, 017 are v0.2 and RFC-007 is v0.5. RFC-017's closing slice reads "The spike (RFC-017)" |
| `rfc/index.md` | RFCs | The same versions |
| TA | `contracts/curated-files`, picture credit record | RFC-015 §8 and RFC-007 check a fetched picture against a stored checksum; the record has no checksum field |
| TA | `components/rendered-assets` | "RFC-011 asks how such a picture is made": RFC-011 now carries TA's proposal and asks only about its size |
| TA | `stack`, Translation | "at build time" |
| `wip/2026-12-24-definition-set.md` | §4, The parts of the build, "The spike" | "first evidence for RFC-001, RFC-004, RFC-015, RFC-016": RFC-017 now gives first evidence for RFC-002 and RFC-011 too |

## Not read or checked

- The platform was read only in `server/scheduler.py`, parts of `server/app.py` and `extensions.py` at `d518d9317`.
  How share cards work was not read. `db/engines.py:181-195` is repeated from the review, at `295eed6da`.
- Whether an image encoder gives the same bytes on each run, and whether the platform's database image carries a
  spatial extension: not checked.
- RFC-003, 004, 008, 009, 010, 012, 014, 016 and 018, IA and the PRDs were searched for the changed points, not read.
  The concept documents and UXS documents were not read.
- The mock-up was read as code while it was being redrawn, not opened in a browser.
- No scanner ran and no `docs-reviewer` has read the changed pages: the `docs-write` skill was not found on this
  machine and this session cannot start a reviewer.
