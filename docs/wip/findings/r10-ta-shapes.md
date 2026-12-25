# Revision 10: the file shapes of Part 1, written into the reference

**Date:** 2026-12-25. Versions: [TA](../../adr/BA_TA.md) v0.14,
[RFC-004](../../rfc/RFC-004-content-model.md) v0.7. The shapes are in TA
§contracts/curated-files. No code was changed and no script of the mock-up was
altered. "Recipe" means the file of that name in `docs/recipes/`; "mock-up"
means the files in `web/mockup/`.

## Evidence and status, per shape

| Shape | Evidence | Status in TA |
|---|---|---|
| Split of the shared entry | `content/_schema/entry.schema.json`, `place.schema.json`, `places-data.js`, `species-data.js`, `orgs-data.js`, spike steps 2 and 6 | Proposed |
| Place | `place.schema.json`, `places-data.js` (18 records), `atlas-places-data.js` (5 names with no record), feature-article recipe §2 | Schema built, no file; the split and every added field Proposed |
| Organization | `orgs-data.js` (24 records), `ORGS`, catalogue recipe, D40 | Mock-up only; Proposed |
| Species | `species-data.js` (7 records), catalogue recipe, D53 | Mock-up only; Proposed |
| Science section | `science-data.js` (10 records), D58, D60 | Mock-up only; Proposed |
| Science article | science-article recipe, `science-article-data.js`, `science-articles/*.js` | Mock-up only; Proposed |
| Story | story recipe, `stories/*.js` (6), `story.js`, `stories-index.html`, D75, D76 | Mock-up only; Proposed |
| Feature article | feature-article recipe, `articles-data.js` (8), `feature.js`, ADR-009, D73 | Mock-up only; Proposed |
| Glossary term | `mockup.js` (40 terms), BA-00 §7 | Mock-up only; Proposed |
| Graphics record | `data/graphics.json` and the records beside the recipe (55 each), house-graphics recipe, D12, D49 | Mock-up only; Proposed |

The full science articles and stories of the mock-up carry `reviewed: true`; no
feature article, glossary term or science section carries any review field.

## Where the recipe, the mock-up and the schema disagree

| Point | The disagreement | What TA says |
|---|---|---|
| `checked` | Science-article recipe and mock-up write a date in words; the entry schema and RFC-004 have `{on, by}` | `{on, by}`, marked as RFC-004's proposal |
| Cases table | The recipe writes `head`; the heatwaves article has none and takes the renderer's heatwave headings | `head`, `cases` and `note` together |
| Explainer as code | `heatwaves` draws one explainer and `year`, `below` diagrams in code | An explainer is a `figs` record; a diagram may be code |
| Science sources | Recipe and mock-up: keys to a list shared by all articles, `[label, url]`, no `kind` | In the file, entry shape. A writer must add `kind` |
| Story exhibit | `story.js` also draws a sample chart kind; the recipe allows no sample data | Three kinds only |
| Table exhibit | `bars` and `line` have `source`, `table` has none, in recipe and files | As written; the gap is named |
| Feature `credits` | One article holds picture credit records inside itself | Not carried: credit records are records of their own |
| Feature article with no `hero` | One article (the newest) has none | `hero` optional |
| Place `curioNote`, "verify", "sample" | The recipe has a single-source mark and a "verify" mark on `size`; the build refuses sample and unsourced facts | `curioNote` not carried; `size` keeps its mark as written, which the source check has no rule for |
| Place extras | The mock-up has `heat`, `spark`, `chart`, `dots`, `column`, `tiers`, `model`, `globe`, `at`, which the recipe does not have | Not fields of the shape. D11 says nothing is dropped: whether each returns as a data block or a Globe field is to be decided |
| Place `status` | `place.schema.json` allows it; no record has it | Not in the split's place |
| Place `dives` | Year, name, sentence, asset; a relation's `on` takes a full date | `dived_at`; the year and sentence have no home (technical choice) |
| Species figures | Recipe and mock-up read them from a place record by label | The species holds its own facts. RFC-004 §3 also allows a `(place, key)` reference |
| Served graphics record | The house-graphics recipe lists `modifications`; no served record has it, and RFC-007 §6 and TA v0.13 leave it out | Optional, from the recipe, Proposed |
| `checked_by` | Every record says a language model checked and the owner's review is pending | Stated as the reviewed state, with no rule for a placeholder |
| Story collection | TA v0.13 gave a collection a credit line; no file or recipe has one | Title and one line |
| Story collection counts | The index page types its counts by hand | Counted from the files |

## Not settled, and who must

| Question | Who |
|---|---|
| Whether a source list per file meets D11 for science articles, feature articles and section openers, or a source per statement is wanted | The owner |
| Whether a glossary definition needs a source and a review, and whose | The owner |
| The 101s of the ten sections: no source, review field or recipe | The owner (the rule), then a writer |
| Whether a release build fails on a draft | The owner |
| `reviewed` on a feature article: proposed here, in no file or recipe | Technical, under ADR-009 |
| Where editorial files live: the built import, check and web build read every folder of `content/` as a kind of entry | Technical |
| Where a place's coordinates come from (RFC-004 question 2) | RFC-010 |
| `individual` as an organization sub-kind (RFC-004 question 5) | Technical |
| The fields of the data-view list, and which route feeds "See it now" (RFC-015 question 9) | RFC-004, RFC-002 |
| Whether positional arrays (`hero`, `evidence`, `verdict`, the route fields) become named objects, as a mission's `story` did | Technical |
| Dates on entries | The owner, O100 |

The mock-up's science landing page states depth zones and one line each, which
belong to no shape and name no source.

## Now disagrees elsewhere

| File | What |
|---|---|
| RFC-015 §4 and §11 | "the shapes are RFC-004 §3" and "(RFC-004)": the shapes are TA §contracts/curated-files |
| RFC-007 §6 | The served drawing record lists no `modifications`; TA now lists it as optional |
| RFC-004 §1 and the catalogue recipe | The recipe says seven operator keys had no entry on 2026-12-25; five are written since (D40, O98) |
| `scripts/content_check.py`, `ocean/bathys_ocean/curated.py`, the web loader | Any new folder under `content/` is read as a kind of entry |
| UXS-003 | The Lens note still speaks of chapters (also found by revision 6) |

## Not read or checked

- One science article was read whole. The other articles and the stories were
  read in part, and for their keys by script.
- `feature.js`, `catalog.js` and `science.js` were searched, not read whole.
- UXS documents, PRDs, RFC-007, RFC-010, RFC-013 and RFC-015 were searched for
  the parts named above only.
- No mock-up page was opened in a browser, and no source address was fetched.
- No schema was written, so no record was validated against a shape proposed
  here.
