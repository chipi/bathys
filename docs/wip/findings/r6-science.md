# Findings: Science as an encyclopedia (D60 to D66)

**Date:** 2026-12-25. The mock-up, its scripts and its stylesheet were read as code; nothing was opened in a browser.

## Changed, per file

| File, new version | Section | What | From |
|---|---|---|---|
| UXS-007, v0.5 | All | Rewritten for the landing, a science section and a science article; the kit of figures; "short piece" and "planned" as Empty states | D60 to D66, D11, D45 |
| PRD-005, v0.4 | All | Science as an encyclopedia, its three levels, the line with the Atlas, the links both ways, the Lens; sharpest threat restated | D60 to D66 |
| PRD-004, v0.4 | The experience | Animals and groups in the Atlas; group introductions marked as a proposal; entries and science articles link both ways | D62 |
| IA, v0.11 | §surfaces/science, §surfaces/lab, §navigation, §url-structure, §shell-regions, §entry-points, §surface-map | Three levels; proposed addresses; the old-address redirect | D60 to D63 |
| RFC-015, v0.6 | §1, §4, §11, Open questions | Routes per science section and science article from files; redirect; "See it now" at run time; questions 9 and 10 | D60, D63 |
| RFC-004, v0.4 | §1, §4, new §9, Open questions | The two kinds of authored file and their relations; `explains` replaces `explained_by` (proposed) | D60 to D63 |
| BA-00, v0.9 | Glossary | New terms; chapter (Science) points to science article; Science (surface), Lens note | D60, D65, D66 |
| BA-02, v0.8 | §2, §3, §5, §6, §7, §9 | Science to D60 to D63; section numbers kept | D60 to D63 |
| ADR-008, corrected in place | Decision, Alternatives, Changelog | The two Science styles and the kit | D65, D66, D21 |
| V1 scope note | Head, §3, §8 | What the mock-up has since done | D64 to D66 |

No title changed.

## Proposed changes to TA §contracts

1. §curated-files, "Editorial content": replace the row "Science chapter" with two kinds, **science section**
   (`id`, `name`, `line`, `opener`, `tool`, `articles`) and **science article** (`id`, `section`, `title`, `state`,
   `line`, `short`, `hero`, `parts`, `live`, `atlas`, `terms`, `more`, `sources`, `checked`, `reviewed`), as RFC-004
   §9 describes them. A short piece's `fig`, `cap`, `body` and `links` are not carried into the build.
2. §curated-files, "Files that drive the site": a vocabulary of data views that a science article may name; the Lens
   vocabulary's `chapter?` becomes the id of a science article.
3. §curated-files, records about pictures: the served graphics record holds an explainer's labels but not its marks'
   positions or keys, which the mock-up writes in code.
4. §curated-files, "The entry as a file": `explains`, stored on the science article, in the relation vocabulary.
5. §route-table: no route gives the "share of ocean area in a marine heatwave today" that the first science article's
   "See it now" shows. The sentence "A part of a page that is served from files has no route: articles, Science" needs
   the exception of that box.
6. §components/science-lens and §components/lab-engines: "Science chapter" becomes "science article" and "science
   section".
7. §components/web-app: the proposed addresses `/science/{section}` and `/science/{section}/{article}`.
8. §components/search-index: science sections and science articles as result kinds.
9. §map: RFC-004 v0.4 and RFC-015 v0.6.

## Still disagrees

| Point | The two places |
|---|---|
| The light instrument's rule line: the mock-up's is longer than the text the contract quotes | UXS-008 Layout, "Rule line"; `science.js`, `TOOLS.light` |
| The echo timer stands in the card of UXS-008, which specifies only two instruments | UXS-007 §A science section; UXS-008 §Scope |
| The sliders' touch height: 32px in the stylesheet, 44px asked | `flavors.css` `.lab-tool input[type="range"]`; UXS-008 Accessibility |
| IA gives Science register 2, and the Atlas ground of `body:has(main.atlas)` overrides it on these pages | IA §depth-register-tokens; `flavors.css` |

## What the mock-up does not yet do, or does wrong (not mine to edit)

- The row of the full science article has no thumbnail: `fig` stays null, though `hero` exists.
- The cases table's column headings are written for heatwaves in `renderScienceArticle`.
- The diagram's text is under 12px at 390px (760-unit drawing; 15 units at about 0.47 scale; computed, not rendered).
- The section's count of "written" science articles includes short pieces.
- No data view (Pulse, event, Globe) links to a science article, so D63's second direction is not drawn.
- The Lens and search in `mockup.js` still point at `science.html#…` anchors of the old page and say "chapter".
- The explainer marks have no text of their own beyond the key.

## Now disagrees elsewhere

| File | What |
|---|---|
| UXS-003 | The Lens note's link and its text on Science speak of chapters |
| UXS-008 | Names two instruments, placed by UXS-007 |
| UXS index | Lists UXS-007 as "science: chapters and the glossary" |
| PRD and RFC indexes, TA §map | Older versions of PRD-004, PRD-005, RFC-004, RFC-015 |
| TA §components/science-lens, §contracts/curated-files | "Science chapter" |
| `docs/recipes/feature-article.md` | "the Science article it belongs to" and `science.html#migrations` |
| `docs/recipes/house-graphics.md` | "All styles share one ground: flat cream paper", while its table gives the luminous style a navy one |
| BA-01, BA-03 to BA-06, PA | Not searched for "chapter"; PA's audiences do not name a child reader (D60) |
| `mkdocs.yml` | This findings file is not in the nav |

## Not read or checked

- The mock-up in a browser; contrast ratios (those in UXS-007 are carried from v0.4).
- UXS-003, UXS-010, PRD-006, RFC-012, RFC-018 and ADR-002 were not read whole.
- TA was read in the parts named above, not whole.
- The science article's source pack and review were not read; only their presence.
- Counts of science articles are of the committed mock-up; another writer was changing `science-data.js` meanwhile.
