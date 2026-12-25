# Story

## Why this exists

A story follows one question through its evidence. It is the third written form of Bathys, beside the feature
article (one subject of the Atlas, told as a magazine piece) and the science article (one concept, the same in
every sea). The first story written, on hammerheads, failed its review on exactly this point: it listed
explanations side by side and read like the feature article on the same sharks. The second, "The winter the
murres starved", was written to the shape below and passed on form. This recipe is that shape, and the order of
work that fills it. Both reviews are in `docs/research/`.

## Quick reference

| Step | Output | Where it lives in the mock-up |
|---|---|---|
| 1. The gate | A question, and three to five named ideas about its answer | The top of the source pack |
| 2. Source pack | A numbers ledger, the tests of each idea, exhibits specified from published data | `docs/research/YYYY-MM-DD-story-<id>.md` |
| 3. Write | The story in the one shape | `web/mockup/stories/<id>.js` |
| 4. Opening picture | One wide picture, in a house style its neighbours do not use | `web/mockup/img/stories/`, the two graphics records |
| 5. Review | Science statement by statement, and the form | `docs/research/…-review.md` |
| 6. Checks | No page error, no overflow, the docs check | See Verification |

Who does what when the writing is delegated: the writer does steps 1 to 3 and writes the brief for the opening
picture into the pack; the coordinating session makes the picture and sends the story to a reviewer; the reviewer
does step 5. Nobody reviews their own story.

## Steps

### 1. The gate

A subject becomes a story only if all of these hold. If one fails, it is a feature article or a science article.

- One question that begins with why or how, and is not settled, or has an answer that surprises.
- Three to five named ideas about the answer, listed before writing, and marked as a chain (each link depends on
  the one before) or as rivals (each could be true alone).
- At least one idea that somebody tested, with a result, and at least one that stays open.
- No feature article or science article already asks the same question. A story shares at most a fifth of its
  facts with any one of them, and links to it for the rest.

Biography, a tour of a place and "everything about X" fail the gate. "Did the underwater habitats show that people
can live under the sea?" passes; "the story of the underwater habitats" does not.

### 2. The source pack

Written before the story, as `docs/research/YYYY-MM-DD-story-<id>.md`, listed in `docs/research/README.md` and in
the Research part of `mkdocs.yml`. It holds, in this order:

- The question in one line, and why it is a real question: what else could be the answer.
- **A numbers ledger.** Every number the story may print, each with what was counted, where, when, by whom, and
  the share behind any headline figure. The murre story printed "most were found by volunteers" where the table
  it rested on gave a quarter; the ledger is where that is caught.
- The opening scene: two candidates, each with its date, place, a named observer, what they saw, one number
  checked as a count or a rate, and a quotation copied with the sentences around it.
- The puzzle, measured.
- One section per idea, with a table: who checked it, where, when, by what method, on how many, the result, and
  the authors' own words for how sure they are. Then what supports it, what does not fit, and a verdict.
- What would settle it, in the scientists' words where they say so.
- Exhibits, two to four, each specified so that code can draw it from published numbers: every value with its
  source and figure or table, its interval, the unit, the caption, what would make it misleading, and the licence
  of the data.
- What happened afterwards, if anything did.
- What the story must not say, and the facts it shares with existing articles.
- What on Bathys it leads to: science articles, Atlas entries that exist, data views.
- What could not be opened, and every claim that rests on an abstract, a summary or a search result.

Every fact carries a read-mark, as in the [science article](science-article.md) recipe. Try for the full text of
every paper a verdict rests on; an abstract may carry a printed claim only when it states it in so many words.

### 3. Write it in the one shape

One file, `web/mockup/stories/<id>.js`, loaded by a `<script>` line in `stories.html` and shown at
`stories.html?id=<id>`:

```js
(window.STORIES = window.STORIES || {})["<id>"] = {
  id, title, question: "The one question.", dek: "Two or three sentences: the puzzle, and how far the answer goes.",
  collection: "…", published: "25 December 2026", reviewed: false,
  hero: ["img/stories/<id>-open.jpg", "alt text", "Caption and credit"],
  evidence: { key: ["The claim, as one sentence.", "What was observed: method, sample, place, dates.", "Source"] },
  chapters: [ { id, h: "A plain heading", ps: ["A paragraph with a marker. {ev:key}", "…"], note: "A margin note.",
                verdict: ["Holds", "Its scope, and whether measured, modelled or proposed."],
                exhibit: { type: "bars" | "table", … } } ],
  follow: { atlas: [[address, text]], science: […], data: […] },
  sources: [["Label", "address"]]
};
```

In a paragraph, `[words](address)` links to an entry and `{ev:key}` places an evidence marker.

The parts, in order. 1,000 to 1,600 words, counting paragraphs only.

| Part | Words | Holds |
|---|---|---|
| Opening | 100 to 180 | A dated scene with a named observer and one number, then the question |
| What is observed | 180 to 280 | The puzzle measured, with one chart of real data and who counted what share |
| Tests, three to five chapters | 180 to 280 each | One idea each: the idea, who checked it, where and on how many, the result, what does not fit, a verdict line |
| Aftermath, optional | up to 120 | What happened since |
| What would settle it | 120 to 200 | The observation nobody has; one thing known, one unknown; the scorecard. Nothing new |

- **One idea to a chapter.** Two ideas in one chapter was the murre story's weakest point.
- **A verdict line** ends each test chapter: one word, then its scope and whether the evidence was measured,
  modelled or proposed, in this event or elsewhere. The words: Holds, Weakened, Open, Not found. Ruled out only
  where a test could have found it and did not.
- **The scorecard** in the last chapter is built from the verdict lines, word for word, so the two cannot disagree.
- **A chapter depends on the one before.** If the chapters could be shuffled, it is a list, not a story.
- **The ending** adds no subject. It says what is known, what is not, and what would change the answer.

What the reviews of the first two stories found. Check each before handing over:

- **A share told as "most".** Look the share up in the ledger.
- **A rate told as a count,** or two sources that give different figures for one scene: print both, or the safer.
- **A sentence that contradicts the scorecard.** "Not caught in a storm" beside a verdict of Open for storms.
- **Modelled told as measured,** and a hypothesis told without "the authors propose".
- **"Nothing else was found"** where a trace was found.
- **Two estimates of different kinds** set side by side as if one corrected the other.
- **An explanation the literature holds and the story leaves out.**
- **A chart that disagrees with its paragraph.**

### 4. Exhibits and the opening picture

Two to four exhibits, at least two of real published data, each drawn by the page from numbers in the file.

| Kind | Fields | Rule |
|---|---|---|
| `bars` | `title`, `unit`, `max`, `rows: [[label, value, interval or usual]]`, `mark: [value, label]`, `caption`, `source` | A third value that is a pair draws the interval; a threshold is a `mark`, never a bar; the axis starts at zero |
| `table` | `title`, `head`, `rows`, `caption` | Our own summary says it is ours. It stacks on a phone, so keep cells short |

No sample data in a story: a chart Bathys cannot yet draw from its own record is left out and named under "In the
data". The caption says what the chart is not (not a count of deaths, not all of a region).

The opening picture is wide, and shows the subject as it is in the story: the season, the place, the state. The
murre story's birds are in summer plumage in a story about winter, and its caption has to say so. Stories mix the
house styles (owner, 2026-12-25): the owner's photographs, ink and wash, the luminous cross-section, the cream
cutaway, the blueprint, the logbook. Look at the stories beside it in the index and choose a style they do not
use. A generated picture is made and recorded by the [house graphics](house-graphics.md) recipe.

### 5. Review

One reviewer who did not write it, two parts in one file. The science: every statement, evidence entry, exhibit
value and caption marked supported, overstated, unsupported or wrong against pages the reviewer opens, with a
replacement of the same length. The form: does it read as a different thing from the feature articles and science
articles near it; does each chapter advance the argument; are the verdicts fair to the literature and is an idea
missing; are the exhibits honest; how much is shared with other articles. The review is filed beside the pack as
`…-review.md`. Every mark other than "supported" is resolved, and only then does `reviewed: false` come out.

## Verification

```bash
python3 scripts/mockup_provenance.py
make docs-check
```

Open `stories.html?id=<id>` at 1440px and at 390px: no page error, no sideways scroll, every table readable on the
phone. Before the review, count: the words of the paragraphs and of each chapter; every `{ev:key}` has its entry
and every entry is used; every source a claim names is in `sources`; the scorecard's rows match the verdict lines.

## Troubleshooting

- **The subject will not yield three ideas.** It fails the gate. Write a feature article.
- **Every idea holds.** Then the question is settled, and it is a science article, unless the answer surprises.
- **The best number has two values in two sources.** Print both with their sources; do not choose.
- **A paper behind a verdict cannot be opened.** The verdict says so: "as its abstract reports".
- **The chapters read as a list.** Order the ideas as a chain, or open each chapter on what the last left unsolved.
