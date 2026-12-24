# Second revision: the concept documents and the recipes

> Working note · 2026-12-25 · Reviser of BA-00, BA-02, BA-04, the four recipes and three of the skills that mirror
> them. D and O numbers are rows of the [owner's decisions](../2026-12-24-owner-decisions.md).

## Changed

| File | Section | What | Source |
|---|---|---|---|
| BA-00 v0.6 | §2, §4 | UXS-001 to UXS-010 named; version table; the three parts in place of "one pass" | D20 |
| BA-00 | §7 | Atlas, Atlas kind, Atlas page, Globe, Home, Panel, Place of interest, Lab, Science, Science Lens, Slice, V1, Texture, Tile and the tour entries brought to the answers; "None is written yet" for PRDs removed | D2 to D6, D11, D14, D15, D17 to D20 |
| BA-00 | §7 | Added: "Here today", hermetic build, highlight card, Lens note, parts of the build, waiting list of routes | task |
| BA-02 v0.6 | §1, §2 | What V1 holds and what comes after, stated once; surface table | D1, D4, D9, D11, D18 to D20 |
| BA-02 | §3 | Layers from routes, protected areas as tiles; the card and the Atlas panel in place of the side panel | D8, D14, D15, D17; O23 to O25, O30 |
| BA-02 | §4, §5, §9 | Tours after V1; no event catalogue; no error report | D6, D9, D18; O31, O32, O40, O53 |
| BA-02 | §6 | A page per entry and `/story`; no person or event catalogue; Timeline and "Here today"; static search | D3, D6, D7, D11; O54 |
| BA-02 | §7, §8, §10 | Chapters and glossary in V1, pillars after; the Lens as drawn; simulator after V1 | D4, D5; O60 |
| BA-04 v0.6 | §1.2, §20, §21.4 | No error report in V1, OQ-41 amended | D9 |
| BA-04 | §3, §4.1, §14.3 | Every layer from a route, daily maps as picture tiles, protected-area tiles as the one exception; highlight card | D8, D14, D15, D17 |
| BA-04 | §4.1 | The embedded video player as the one third-party call | owner, 2026-12-24 (register, "Already said") |
| BA-04 | §6.1, §7.1, §10.1 | Home at `/`, Globe at `/globe`, `/story` | D2, D3 |
| BA-04 | §7.1 | Static search in V1, platform search after | D7 |
| BA-04 | §8, §16.1 | Limits of the API by design; "pagination" replaced by caps | D13; TA §contracts/route-table |
| BA-04 | §9, §12.1, §5 | Non-commercial marking; English first; simulator after V1 | D16, D1, D4 |
| BA-04 | §14, §19A, §21 | Parts in place of slices; closing points name a part or a test; OQ-04, OQ-47 updated. No question newly marked closed | D20, D5, D16 |
| `picking-pictures.md` and its skill | Rights, Quick reference, steps 3, 5, 6, Verification | A photograph at 3 stays, marked as the recipe's rule awaiting confirmation; non-commercial pictures shown, marked, recorded | D16; ADR-007; O70 |
| `house-graphics.md` and its skill | Step 4, Verification | The record in two files | D12; O71 |
| `catalogue-entry.md` and its skill | Quick reference, steps 1 to 3 | One source; `today`, `records`, `timeline`; a highlight over the Globe; no error link; `tow`; the pictures rule | D9, D11, D17, D19 |
| `feature-article.md` | Steps 1, 2, 3, 7 | One source; a "verify" length is unfinished; non-commercial photos; the article's address | D11, D16, D3 |

## Still disagrees

| Where | And where | What |
|---|---|---|
| `feature-article.md` step 3 and `house-graphics.md` "Quick reference": where the owner has no photo, a house graphic is made, then openly licensed photos | `picking-pictures.md` steps 3 and 5: a drawing is the hero only when no photograph serves | The order of drawing and other people's photograph. Not settled by a D number |
| BA-04 §14.3.1, "Daily textures": sizes estimated for one image per variable and day | D14, RFC-011: picture tiles | No tile size is put in BA-04; the old estimate is labelled |
| BA-02 §5, §6: top 100 dive sites, the people roster, the habitat "fleet tags" | The mock-up's short chosen lists (w1-concept D11, D12) | Not touched: no D number decides it |
| BA-00 §7 "Baseline", BA-02 §3, BA-04 §3.1: heatwaves on 1971–2000 | The mock-up's event page: 1982–2011 | Open: O30, named in each |

## Now disagrees elsewhere

| File | Section | Sentence |
|---|---|---|
| `concept/BA-03-data-catalog.md` | §3.1 OBIS, Redistribution (line 435) | "CC BY-NC and CC BY-NC-ND flagged and not shown while Bathys may be commercial" (D16: shown, marked, recorded) |
| `concept/BA-03-data-catalog.md` | §7.3, Redistribution (line 928) | "CC-BY-NC-SA, -NC-ND and -NC images are not shown while Bathys may be commercial" (D16) |
| `concept/BA-06-provenance.md` | §4.1 licence table (CC-BY-NC row) | "Admitted — Bathys is non-commercial": admits, as D16 does, but asks for no record for removal and gives another reason than "shown, marked, each recorded"; the table has no CC-BY-NC-ND row |
| `adr/ADR-007-how-a-picture-is-chosen.md` | Not decided here | "the recipe's own verification list allows only a 4, a 5 or a drawing": the recipe now allows the photograph at 3 |
| `concept/BA-05-design-system.md` | §6.2 (line 366, 583) | "Side panel 380px from right edge" (D17) |
| `concept/BA-05-design-system.md` | §8 (line 547) | "A quiet 'Spot an error?' link at the end of every ..." (D9) |
| `concept/BA-06-provenance.md` | §3.11 (lines 392, 408), checklist (line 675) | Reader reports from "Spot an error?"; "'Spot an error?' link present" (D9) |
| `concept/BA-01-vision.md` | Who Bathys is for; What success looks like (lines 68, 102) | The decompression simulator in the present (D4) |

## Not read or checked

- BA-01, BA-03, BA-05 and BA-06 were searched for the changed points, not read.
- The PRDs, the RFCs, IA, PA and the visual contracts were not read; the visual contracts were being edited by
  another reviser at the same time.
- The mock-up was read as code, not opened in a browser; the catalogue recipe's Globe and data-block steps were not
  tried.
- `docs/concept/index.md` was not edited.
- Provider terms, numbers and external facts in the concept documents were not re-checked.
- No link check of the mock-up and no `make mockup-shots` run: no file under `web/` changed.
