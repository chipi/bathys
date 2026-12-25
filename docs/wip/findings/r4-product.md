# r4: the product documents brought to D23 to D57

2026-12-25. Files: IA, PA, PRD-001 to PRD-007, ADR-003 to ADR-012, BA-00, BA-02. Source: the "Answered" table of the
[owner's decisions](../2026-12-24-owner-decisions.md).

## Changed

| File | Sections | What (decision) |
|---|---|---|
| BA_IA v0.10 | overview, surfaces, top bar, More sheet | V1 has six surfaces and no Lab item (D44) |
| BA_IA | surfaces, shell regions | Globe: curated places, surface layers, record, six views, card (D29 to D32, D57); Pulse: strip, baseline switch (D34, D37); data states (D35); Science: openers, notes, instruments (D43 to D45); stories (D38, D39); Library and Credits (D47) |
| BA_IA | url-structure, shared-tokens | Lasting addresses (D41), `/{locale}/` (D52), event shell and share picture (D33), only strong turquoise ruled out (D46) |
| BA_PA v0.5 | audiences, promises, principles | Lab (D44), data states and baseline (D35, D37), checked date (D42), search words (D50), languages (D26, D52, D53), licences (D48) |
| PRD-001 v0.3 | experience, out of scope, threat, open threads | D29 to D32, D35, D51, D57 |
| PRD-002 v0.3 | experience, open threads | D31, D33 to D37 |
| PRD-003 v0.3 | experience, threat, open threads | D38, D39 |
| PRD-004 v0.3 | experience, open threads | D38 to D42, D48 |
| PRD-005 v0.3 | experience, threat, open threads | D37, D43 to D45 |
| PRD-006 v0.3 | rewritten | Two instruments in Science; the Lab after V1, with a new threat (D44) |
| PRD-007 v0.3 | experience, out of scope, open threads | D42, D47 to D51 |
| ADR-003 to 012 | decision, not decided, changelog | 003: D33. 004: D24, D56. 005: D54. 006: D57, D33. 007: D48 and the title (D28). 008: D49. 009: D38, D39. 010: D51, D55. 011: D29, D30, D34, D37, D38, D43 to D45. 012: D26, D52, D53 |
| BA-00 v0.7 | status, glossary | Baseline, climatology, marine heatwave (D37); spike (D23); hero and picture score (D28); water column (D30); Lab, Science (D43 to D45); Library, Credits, Colophon (D47, D49) |
| BA-02 v0.7 | sections 2 to 9 | D27 to D38, D42 to D51, D57; the turquoise shelves line (D46) |

ADR-007's title is now "A picture is chosen from scored candidates: a hero aims at 4 of 5, and a real photograph at 3
stays". The file name is unchanged. No other title changed.

## Still disagrees

- **Sound or Currents.** D45 names Light, Pressure, Sound, Temperature, Chemistry, Life. The row in
  `web/mockup/science.html` reads Light, Pressure, Temperature, Currents, Chemistry, Life. IA §surfaces/science,
  PRD-005 (experience and open threads) and BA-02 §7 follow D45 and say the mock-up differs. The owner has to say which.
- **The Globe's heatwave layer.** D37 gives the switch to Pulse and the event page and the provider's period to the
  anomaly maps. It does not say which baseline the Globe's heatwave layer draws (PRD-001, BA-02 §3).
- **The baseline a page opens on.** D37 does not say (PRD-002).
- **Reused text on Credits.** D47 names pictures and datasets only (PRD-007).

## Now disagrees elsewhere

| File | Where | What it says |
|---|---|---|
| `docs/adr/index.md`, `docs/adr/BA_TA.md` §map | ADR-007 row | The old title |
| `docs/prd/index.md` | PRD rows | Older versions; PRD-006 described as a surface of V1 if so worded |
| UXS-003 | acceptance criteria | "Science, Lab, and Sources and credits" under "More" (D44) |
| UXS-004 | layout, changelog | O23 to O26 as open |
| UXS-005 | boundary note | O25, O30 to O34 as open |
| UXS-007 | boundary note, word row | O62 open; the row drawn with Currents (D45 names Sound) |
| UXS-008 | boundary note | O61 open; the Lab as a V1 surface |
| UXS-009 | boundary note, changelog | O64 and O71 open |
| UXS-002 to UXS-010 | acceptance criteria | "No turquoise", without D46's rule that only strong turquoise is ruled out |
| `web/mockup/` | explore, pulse | Water temperature below the surface (after V1, D30); a chart where the strip goes (D34); no state marks or baseline switch |
| `web/mockup/` | library, credits, `lab.html` | Grouped by source, not kind; no dataset list (D47); the old Lab page is still there, linked from no page's navigation |

## Not read or checked

- The mock-up was being edited while this was written; `science.html`, `mockup.js`, `heroes.js`, `explore.html` and
  `pulse.html` were read in part or whole as they stood, and no page was opened in a browser.
- TA and the RFCs were being revised in parallel and were not re-read after their changes.
- The UXS files were searched for a few words, not read.
- BA-01, BA-03 to BA-06 and the recipes were not read.
- BA-00 and BA-02 were not read end to end again after the edits.
