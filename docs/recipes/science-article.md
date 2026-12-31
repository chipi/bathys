# Science article

## Why this exists

**Where things live.** In the paths here `{content}` is the content folder (`content/` of the content repository, or
`BATHYS_CONTENT_DIR`), `{research}` is the source packs and reviews (`docs/research/` of the content repository, or
`BATHYS_RESEARCH_DIR`) and `{pictures}` is the pictures folder (the pictures repository, or `BATHYS_PICTURES_DIR`). A
picture or drawing added or changed gets its stored sizes with `make pictures-sizes`, and its record the file's
`sha256` and `bytes` and a `master` or a `no_master` reason; `make content-check` names what is missing. The content
and pictures repositories are private sibling clones beside this one (`make content-pull`); without them these folders
are the made-up sample's (in `sample/`), which holds no real piece, so writing needs the clones. Commit
there with git, then run `make content-push` here.

Science is an encyclopedia for anyone from 7 to 77: eleven science sections, each opened by its 101, each holding
science articles (owner, 2026-12-25 and 2026-12-26, D177). Every science article has one shape, so that some sixty of
them read as one work and a writer who has never seen the others can add one. This recipe is the order of work that fills the
shape. It was written from the first one, "Marine heatwaves", and from what its scientific review found.

A science article explains how something works. A particular animal, place or ship is an Atlas entry, not a science
article: "Blue whale" is the Atlas, "How whales dive deep" is Science.

## Quick reference

| Step | Output | Where it lives |
|---|---|---|
| 1. Place it | Its science section, its id, its title | `{content}/science-section/<section>.json` |
| 2. Source pack | Facts with a source and a read-mark each | `{research}/YYYY-MM-DD-science-article-<id>.md` |
| 3. Write | The article in the one shape | `{content}/science-article/<id>.json` |
| 4. Pictures | One opening picture; up to three figures, two of them explainers at most; a diagram by code | `{pictures}/img/`, `{content}/pictures.json` or the two graphics records |
| 5. Links both ways | "See it now", the Atlas, the words, the way on | The article's `live`, `relations`, `terms` and `more` |
| 6. Scientific review | A review file, every mark resolved | `{research}/…-review.md` |
| 7. Checks | No page error, no overflow, the content, web and docs checks | See Verification |

An article is not finished until step 6 is done by someone who did not write it.

Who does what when the writing is delegated.

| Who | Does | Files |
|---|---|---|
| The writer | Steps 1 to 3 and 7; the article's own links of step 5; the briefs for the pictures, with each explainer's alt text, marks, key and caption filled into `figs` | The pack, `{content}/science-article/<id>.json` |
| The coordinating session | The pictures, because they cost credits; new glossary terms; the links back from data views, Atlas entries and the Science Lens; sending the article to a reviewer | `{pictures}/img/`, the two graphics records, `{content}/lens.json`, `{content}/data-views.json`, BA-00 |
| The reviewer | Step 6 | The review file |

The writer lists in the pack what it needs from the coordinating session: terms to add to the glossary, links back
to make. A picture that is not made yet has no `picture` (or the article has no `hero`): the page omits the picture.

## Steps

### 1. Place it

Take a title that has a file in `{content}/science-article/` with `state: "planned"`. Keep its id and its
section. A new title needs the owner's word; a title that names one animal or one place belongs in the Atlas.

### 2. The source pack

Write the pack before the article, as `{research}/YYYY-MM-DD-science-article-<id>.md`; it is kept
with the content, and no index or navigation lists it. Ask for the same parts every time:

- In one line, and a version a seven-year-old follows that is still true.
- What it is, exactly: the definition in its authors' words, with its numbers.
- Why it happens: each cause with its source, and which are established and which are argued.
- How it is known: the instruments and records, and what they cannot see.
- What it does, with documented cases and their numbers.
- Four to six cases or examples, each with its dates, place, figures and paper.
- Whether it is changing, with the measure and the baseline behind any trend.
- What is not known or is argued, in the scientists' own words.
- What a careful article must not say.
- A brief for one main diagram, and what would make it wrong.
- What on Bathys it should lead to: data views, Atlas entries, other science articles, glossary terms.
- Two or three quotations, word for word from a page that was opened.
- What is wrong in what the site says today, and what the pack did not cover.

Every fact carries a mark: `[read]` the page or paper was opened and the words seen (say "full text" or "abstract"
for a paper), `[abstract]` only a paper's abstract was read, `[searched]` the full text was searched for the passage and not read
through, `[single]` one source, `[computed]` a number worked out, with how.
One source of any kind is enough for a fact, a primary source preferred (owner, D11). A page that was not opened
carries no fact, and a search summary is never a source. An `[abstract]` may carry a printed claim only when the abstract states it in so many words; the pack
lists every such claim for the reviewer. When the standard review of a subject cannot be opened, say so in the pack
and build on what could be read.

Not every subject has every part. A subject that is a capability, not an event, has "how it works" in place of "why
it happens". Where nobody has measured a trend, the pack says so and the article says so in a sentence. Cases may be
examples of different kinds; the table's note then says they are.

### 3. Write it in the one shape

Units are metric first, imperial in brackets ([content pipeline](content-pipeline.md), "Rules that hold at every
step").

Each science article is one file, `{content}/science-article/<id>.json`, so several can be written at once. Its
shape is `schema/science-article.schema.json`, and its section lists its id in `articles`.

```json
{
  "id": "<id>", "section": "<section>", "title": "…", "state": "full",
  "line": "One sentence that says what the thing is.",
  "short": ["Three sentences", "a child can follow,", "and that are still true."],
  "hero": { "picture": "science-<id>-open", "alt": "What the picture shows.", "caption": "What it shows and what it does not." },
  "figs": { "<key>": { "picture": "science-<id>-<key>", "alt": "…", "marks": [[0, 0]], "keys": [["Bold words.", "The rest."]],
                       "caption": "What it shows and what it simplifies." } },
  "parts": [
    { "h": "A plain heading", "ps": ["A short paragraph.", "Another."], "fig": "<a figure's key>" },
    { "h": "…", "ps": ["…"], "quoteAfter": 0, "quote": ["Word for word.", "Name, institution, month and year"] },
    { "h": "…", "head": ["Case", "Where and when", "What was found", "How it is known"],
      "cases": [["Name", "…", "…", "…"]], "note": "What the rows share and do not." },
    { "h": "What is still argued", "list": ["One open question.", "Another."] }
  ],
  "live": { "h": "See it now", "rows": [{ "label": "What the figure is, and of what area" }],
            "links": [{ "kind": "view", "id": "pulse", "text": "Today's … on Pulse" }],
            "note": "What the reader should know about the figure." },
  "relations": [{ "relation": "explains", "to_kind": "place", "to_id": "…", "note": "An entry that shows it" }],
  "terms": ["gl-…"],
  "more": ["<ids of science articles to go on to>"],
  "sources": [{ "id": "s1", "label": "…", "url": "https://…" }],
  "reviewed": false
}
```

**The day a source was opened** is written on it, `"checked": "2026-12-26"`, by the writer or reviewer who opened and
read it that day. No page shows the date. A source nobody opened that day gets none, and `make todo` counts the
sources without one.

`picture`, in `hero` and in a figure, is the id of a photograph in `{content}/pictures.json` or of a drawing in
`{content}/graphics.json`. The page looks at which file holds it: a photograph gets its credit line, a drawing
"Bathys illustration". One id is in one of the two files, never both; the build stops on an id in both. A figure
that is a photograph may have empty `marks` and `keys`.

`marks` are percentages of the picture's width and height. A diagram drawn by code has its entry in `figs` too,
with its alt text and caption, empty `marks` and `keys`, and no `picture`. A `planned` article holds only `id`,
`section`, `title`, `state` and perhaps `line`.

- 600 to 900 words, counting the paragraphs and list items and not the table, captions or keys. Five to seven parts.
  One figure to a part. The usual order: what it is, why it happens, what it does, cases,
  whether it is changing, how we know and what we cannot see, what is still argued.
- Plain words first. A term is used once it has been said in plain words, and it is in the glossary
  (`docs/concept/BA-00-introduction.md` §7; add it there first).
- A term's chip takes its label from `{content}/glossary.json`; a term not yet in the glossary is used as plain words
  and listed in the pack for the coordinating session.
- A quotation is word for word, with who said it and when as far as the page gives them; an institution alone is
  enough when the page names no author. A capital at its start may be changed, nothing else.
- Each article lists its own sources; their ids are unique within the file.
- No `relations` and no `live` are right when nothing fits. Do not invent a link or a figure. A figure's value and
  date are not written in the file: a row holds its label only.
- Write "science article" and "science section", never "article" or "chapter" alone.
- The voice of `AGENTS.md`: present tense, declarative, specific.

What the reviews of the first articles found again and again. Check each before handing over:

- **A number without its condition.** Say what was counted, where, over which years, against which baseline. "About
  doubled since the 1980s" was a count of very hot days ending in 2016, not of the thing the article had just
  defined.
- **A causal word the source does not use.** "That is why", "because", "so" join two true facts into a claim nobody
  made.
- **One case carried as a rule.** One study of one group of fish is not "heatwaves do not harm fish".
- **A simplification that teaches something false.** "Far warmer" for a thing that is usually a degree or two.
- **A table whose rows are not one kind of number.** Say so under it, or make them one kind.
- **A source used and not listed.** Every figure's paper is in `sources`.
- **The cause left out.** If the subject is changing because of people, the article says so, with the body that
  judged it.
- **Both sides of an argument.** Each camp gets its reason, in a sentence.

### 4. Pictures

The kit (owner, D66). At most three generated pictures an article.

**Photograph or drawing.** A science article opens by the same order as every page: a good photograph, the owner's own
first, then another good photograph, then our drawing
([What a page opens with](picking-pictures.md#what-a-page-opens-with), D200). A photograph is right where the article
is about a thing one can photograph: a coral, a reef, a school. An explainer of an idea stays a drawing: pressure,
a heatwave's threshold, how sound bends. The same choice holds for each figure. A photograph's `alt` and `caption`
say what is in it and where and when it was taken, as far as its record says; the page adds the credit, so the caption
does not repeat it.

| Picture | Made by | Style | Rule |
|---|---|---|---|
| Opening picture, drawn | The image model | Luminous cross-section on a deep navy ground where the subject is itself dark (the deep, night, light in water); a daylit scene in the same hand where it is of the surface, the air or the day; 21:9 | Shows the idea. Its caption says what is true and what the picture simplifies |
| Explainer, up to two figures | The image model | Encyclopedia cutaway on flat cream paper (`#f4efe4`); 16:9 | No text in the picture. The page sets numbered marks and a key |
| Diagram | Code, in the page | Lines on the dark ground | Drawn from a formula or from Bathys's data. A schematic says it is not a measurement |
| Live figure | Code, from a route | The "See it now" box | Its state, date, source and baseline. A sample value is marked as one and carries no "current" mark |
| Instrument | Code | The instrument card | Where a reader can change one thing and see what follows |
| Chart or map | Code, once, outside the page | [Plate charts](plate-charts.md), [map plates](map-plates.md) | A record with `chart: true` or `map: true`; the page links it at full size |
| Photograph | The owner's, or a licensed one | As it is | By the [picking pictures](picking-pictures.md) recipe |

The two generated styles, as their briefs begin and end. Keep these words; change the middle, and the palette where
the subject's own colours differ (living light is blue-green, not amber).

Not every opening is a night scene (owner, 2026-12-25). Before writing the brief, look at the openings of the
other science articles in the section: if the last two are dark, and the subject allows daylight, ask for daylight
("in clear daylight, pale sky, sunlit blue-green water" in place of the navy ground; the rest of the words stay).

- Opening: "A luminous scientific cross-section illustration of … , on a deep navy, almost black ground. Side view
  cut through the water: … Fine luminous linework with soft painted glows, like a modern planetarium or
  science-museum illustration; restrained palette of navy, indigo, amber and coral; precise, calm, beautiful,
  readable at a glance. No text, no letters, no numbers, no labels, no arrows, no border, no logo."
- Explainer: "A classic illustrated-encyclopedia cutaway painting on flat cream paper (#f4efe4), showing … Detailed,
  realistic gouache and airbrush painting in the tradition of twentieth-century natural-history encyclopedias: soft
  even light, natural colour, crisp edges. No text, no letters, no numbers, no labels, no arrows, no border, no
  logo."

Before asking for a picture, check the scene is possible: animals that live together, in water of the right depth
and temperature. A first sample put kelp beside a coral reef. Ask for the cost of the batch first. Look at every
picture before using it, against the brief and against what the science says: a picture that draws a sharp edge
where nature has none says so in its caption, or is drawn again.

Each generated picture gets two records, as the [house graphics](house-graphics.md) recipe gives them: the served
one in `{content}/graphics.json` without model, brief or job, and the full one in
`docs/recipes/house-graphics-records.json` of the content
repository.

### 5. Links both ways

Science and the data explain each other (owner, D63).

- The article's "See it now" leads to where the thing can be seen today: Pulse, the Globe's layer, an event. Only
  for a subject Bathys measures; otherwise the box is left out.
- "In the Atlas" names entries that show it. "Words used here" names its glossary terms. "Go on in Science" names
  two to four science articles.
- In the other direction, the data view and the Atlas entries it names link back to the science article, and the
  Science Lens gets a note for it.

### 6. Scientific review

A reviewer who did not write the article reads it statement by statement against the pack and against primary
pages opened for the purpose: the line, the short version, every paragraph, list item, table cell, quotation,
caption and key, and the "See it now" note. Each gets one of: supported, overstated, unsupported, wrong, with the
reason and a replacement of the same length. The reviewer also looks at each picture and diagram for what it
teaches that is not true, and says what an article on the subject must have and lacks. The review is filed beside
the pack as `…-review.md`.

Every mark other than "supported" is resolved, by the replacement, a source or a cut. No page says that the
article was reviewed, or that it is a draft: the review is an internal check (ADR-032). A science article is a draft
until `reviewed` names the date and the review's file in `{research}/`, `{ "on": "YYYY-MM-DD", "file": "…" }`;
until then it is `false`.

### 7. Wire it in

- The article's `state` is `full` and it has a `line`, so its row in the section shows one.
- Only a diagram drawn by code needs code, under the name a part gives in `fig`; an explainer needs only its entry
  in `figs`.
  The names the code draws are `DRAWN` in `web/src/lib/components/science/types.ts`. `layers` and `columns` draw
  the table of the part that names them: `Place`, `Month` and a column for each depth, or `Depth` and a column for
  each place, with each temperature written as `−1.5 °C`.
- The pack and the review are in `{research}/`, committed in the content repository.

## Verification

```bash
make content-check
make web-check
make docs-check
```

Then run `make web-check` and open `/science/{section}/{article}` (`npm run dev` in `web/`) at 1440px and at 390px:
no console error, no sideways scroll, every part, figure, term and link in place. "See it now" shows its figures as
unavailable: no route gives one yet. A release build gives an article with no recorded review no page (ADR-019).

Before the review, count: every paper named in the text is in `sources`; the prose is 600 to 900 words.

## Troubleshooting

- **The content check names the article.** A section does not list it, or it names a picture, a term, a view or an
  entry that has no record.
- **The reviewer finds a source used and not listed.** The pack had it; the article's `sources` did not. Add it.
- **The opening picture teaches something false.** Say in the caption what it simplifies; if the caption has to
  contradict the picture, draw it again.
- **The subject is not measured by Bathys.** Leave "See it now" out. Do not invent a figure.
- **The article wants to describe one species or one place.** That is an Atlas entry; link to it from "In the
  Atlas".
