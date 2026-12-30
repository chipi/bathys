# UX contracts (UXS)

A UXS is the static visual contract of one surface: tokens, layout
rules, component states and accessibility targets. It does not specify
behaviour. Animation timing, debounce, transitions and keyboard
sequences belong in an RFC; a UXS section that starts to read like a
sequence of events is an RFC paragraph in disguise.

[BA_IA](BA_IA.md) is the UX reference: surfaces, navigation, URL
structure, shell regions and shared tokens. Every UXS anchors to it.
[UXS_TEMPLATE](UXS_TEMPLATE.md) is the skeleton; it carries a Visual
fidelity field that says whether the contract was drafted from text or
verified against a prototype.

To add a UXS, copy the template to `docs/uxs/UXS-NNN-slug.md`, add a row
below and update the surface map in BA_IA. A UXS drafted before the
clickable mock-up exists says so in its Visual fidelity field and is
realigned when the mock-up arrives.

## UXS documents

| UXS | Surface | Visual fidelity |
|---|---|---|
| [UXS-001](UXS-001-atlas-feature-article.md) | atlas: the feature article | Verified against prototype |
| [UXS-002](UXS-002-atlas-catalogue.md) | atlas: the catalogue card and panel | Drafted from textual descriptions |
| [UXS-003](UXS-003-shell.md) | the shell: bars, search, language, footer, the Science Lens | Verified against prototype |
| [UXS-004](UXS-004-globe.md) | globe: the Globe and explorer | Verified against prototype |
| [UXS-005](UXS-005-pulse.md) | pulse: Pulse and an event's page | Verified against prototype |
| [UXS-006](UXS-006-stories.md) | stories: the index and the written story | Drafted from textual descriptions |
| [UXS-007](UXS-007-science.md) | science: the landing, the tree, a science section, a science article and the glossary | Drafted from textual descriptions |
| [UXS-008](UXS-008-lab.md) | science: the two instruments (the Lab after V1) | Verified against prototype |
| [UXS-009](UXS-009-sources-credits-colophon-library.md) | data: Sources, Credits, Colophon, Library | Verified against prototype |
| [UXS-010](UXS-010-home-and-atlas-index.md) | home and the Atlas index | Verified against prototype |
| [UXS-011](UXS-011-model-view.md) | atlas: the Model view of a research asset | Verified against prototype |
| [UXS-012](UXS-012-the-figure-frame.md) | science: the frame of an interactive figure and its card | Verified against prototype |
| [UXS-013](UXS-013-the-depth-column.md) | science: the depth column | Verified against prototype |
| [UXS-014](UXS-014-the-dive-on-a-section.md) | science: a dive on a section | Verified against prototype |
| [UXS-015](UXS-015-the-sea-year-by-year.md) | science: the sea year by year | Verified against prototype |
| [UXS-016](UXS-016-the-craft-side-by-side.md) | atlas: the craft side by side | Drafted from textual descriptions |
| [UXS-017](UXS-017-the-sea-week-by-week.md) | science: the sea week by week | Verified against prototype |
| [UXS-018](UXS-018-pulse-ice.md) | pulse: sea ice | Verified against prototype |
| [UXS-019](UXS-019-pulse-reefs.md) | pulse: reefs | Verified against prototype |
| [UXS-020](UXS-020-pulse-slow-changes.md) | pulse: slow changes | Verified against prototype |
| [UXS-021](UXS-021-what-we-watch.md) | data: What we watch, the list | Verified against prototype |
| [UXS-022](UXS-022-a-watch-page.md) | data: the page of one question | Verified against prototype |

Every surface has its contract. Each was read from the mock-up's code and none was checked in a browser by its writer,
except UXS-004, which is rewritten from the built page.
