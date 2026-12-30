# Story

## Why this exists

**Where things live.** In the paths here `{content}` is the content folder (`content/` of the content repository, or
`BATHYS_CONTENT_DIR`), `{research}` is the source packs and reviews (`docs/research/` of the content repository, or
`BATHYS_RESEARCH_DIR`) and `{pictures}` is the pictures folder (the pictures repository, or `BATHYS_PICTURES_DIR`). A
picture or drawing added or changed gets its stored sizes with `make pictures-sizes`, and its record the file's
`sha256` and `bytes` and a `master` or a `no_master` reason; `make content-check` names what is missing. The content
and pictures repositories are private sibling clones beside this one (`make content-pull`); without them these folders
are the made-up sample's (in `sample/`), which holds no real piece, so writing needs the clones. Commit
there with git, then run `make content-push` here.

A story follows one question through its evidence. It is the third written form of Bathys, beside the feature
article (one subject of the Atlas, told as a magazine piece) and the science article (one concept, the same in
every sea). The first story written, on hammerheads, failed its review on exactly this point: it listed
explanations side by side and read like the feature article on the same sharks. The second, "The winter the
murres starved", was written to the shape below and passed on form. This recipe is that shape, and the order of
work that fills it. Both reviews are in `{research}/`.

## Quick reference

| Step | Output | Where it lives |
|---|---|---|
| 1. The gate | A question, and three to five named ideas about its answer | The top of the source pack |
| 2. Source pack | A numbers ledger, the tests of each idea, exhibits specified from published data | `{research}/YYYY-MM-DD-story-<id>.md` |
| 3. Write | The story in the one shape | `{content}/story/<id>.json` |
| 4. Opening picture | One wide picture: a photograph, or a drawing where no good one is found | `{pictures}/img/`, the two graphics records |
| 5. Review | Science statement by statement, and the form | `{research}/…-review.md` |
| 6. The index | The story's id in its collection; the card and its counts are built | `{content}/order.json` |
| 7. Checks | No page error, no overflow, the content, web and docs checks | See Verification |

Who does what when the writing is delegated: the writer does steps 1 to 3 and writes the brief for the opening
picture into the pack; the coordinating session makes the picture and sends the story to a reviewer; the reviewer
does step 5. Nobody reviews their own story.

## Steps

### 1. The gate

A subject becomes a story only if all of these hold. If one fails, it is a feature article or a science article.

- One question of cause or of measure (why, how, how much, could it), not settled, or with an answer that
  surprises.
- Three to five named ideas about the answer, listed before writing, and marked as a chain (each link depends on
  the one before) or as rivals (each could be true alone).
- At least two ideas that somebody tested, with a result, at the story's own place or event, and at least one
  that stays open. Ideas tested only elsewhere, or not at all, get a sentence each, not a chapter.
- At most one test chapter rests on a result that an article beside it already prints.
- No feature article or science article already asks the same question. A section of an article that asks it
  counts; a sentence in passing does not.
- A story shares at most a fifth of its facts with any one article, and links to it for the rest. A fact is one
  checkable statement: a number, a date, a finding, a quotation. Count the story's facts, count those the article
  also prints, and divide; where and when the story is set do not count. The pack lists the shared ones.

"Tested" means a study, at this place or another, that could have found the idea false. A test elsewhere counts,
and the verdict says where it was made. For the gate's two, a test made at the story's own place counts whenever
it was made, before or after the event the story opens on (owner, 2026-12-25); its verdict line says when. A comparison the writer makes of two published figures is not a test.

When the gate is not met, the writer narrows the question once and tries again. If it is still not met, or is met
only on a generous count, the writer stops after the pack and says so: whether to go on is the owner's decision,
not the writer's. A story in which no idea holds may be written; its ending then says plainly that nobody knows.

Biography, a tour of a place and "everything about X" fail the gate. "Could people do a day's work
living on the seabed?" passes, because Sealab II measured it; "the story of the underwater habitats" does not, and
neither does a demonstration its own organisers called a success.

### 2. The source pack

Written before the story, as `{research}/YYYY-MM-DD-story-<id>.md`. It is kept
with the content: no index or navigation lists it. It holds, in this order:

- The question in one line, and why it is a real question: what else could be the answer.
- **A numbers ledger.** Every number the story may print, each with what was counted, where, when, by whom, the
  share behind any headline figure, its denominator, and what could bias it. The murre story printed "most were found by volunteers" where the table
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
- What could not be opened, and every claim that rests on an abstract, a summary, a search result or another
  paper's report of a study. A source that was not opened is marked so in the story's own list.
- Where two papers give different values for one thing, the ledger gives both and the story prints both or
  neither.
- The licence of each source whose numbers an exhibit draws. Figures are restated, never copied as a table or a
  picture; a licence that forbids commercial use is recorded and the figure still restated with its source.

Every fact carries a read-mark, as in the [science article](science-article.md) recipe. Try for the full text of
every paper a verdict rests on; an abstract may carry a printed claim only when it states it in so many words.

### 3. Write it in the one shape

Units are metric first, imperial in brackets ([content pipeline](content-pipeline.md), "Rules that hold at every
step").

One file, `{content}/story/<id>.json`, its id added to its collection in `{content}/order.json`. A rewrite keeps the
story's id and address. `collection` is one of three ids: `living-under-the-sea`, `the-deep`, `data-stories`, shown as "The sea is changing".
The front of Stories has a row for each collection, in the order of `order.json`: `shape` makes it `tall` or `wide` (a
list without one), `row` puts a collection in another's row, `row_title` names a shared one, and a story's place in its
collection's list is its place in the row. A story with `beside` (1 or 2) stands beside the lead. No story is filed under Cousteau: that material is told as feature articles
(D90), and whether the index keeps a
Cousteau row that leads to them is open (O105). V1 needs twelve stories
([ADR-017](../adr/ADR-017-twelve-stories-cousteau-as-feature-articles.md)). A story that fits no collection is
reported, not given a new one. Every address linked is opened first, to see that it shows the entry meant.

```json
{
  "id": "<id>", "title": "…", "question": "The one question.",
  "dek": "Two or three sentences: the puzzle, and how far the answer goes.",
  "collection": "data-stories", "published": "2026-12-25", "reviewed": false,
  "hero": { "picture": "story-<id>-open", "alt": "…", "caption": "Caption and credit" },
  "evidence": { "key": { "claim": "The claim, as one sentence.", "observed": "Method, sample, place, dates.",
                         "source_text": "The source, in words.", "sources": ["s1"] } },
  "chapters": [ { "id": "…", "h": "A plain heading", "ps": ["A paragraph with a marker. {ev:key}"], "note": "A margin note.",
                  "verdicts": [ { "idea": "The idea, in a few words", "word": "Holds",
                                  "scope": "Its scope, and whether measured, modelled or proposed." } ],
                  "exhibit": { "type": "bars", "title": "…" } } ],
  "follow": { "atlas": [ { "kind": "place", "id": "…", "text": "…" } ], "science": [], "data": [] },
  "sources": [ { "id": "s1", "label": "…", "url": "https://…" } ]
}
```

**The day a source was opened** is written on it, `"checked": "2026-12-26"`, by the writer or reviewer who opened and
read it that day. No page shows the date. A source nobody opened that day gets none, and `make todo` counts the
sources without one.

The shape is checked against `schema/story.schema.json` by `make content-check`. In a paragraph,
`[words](kind:id)` links to an entry and `{ev:key}` places an evidence marker. A picture is named by its record id.
`note`, `verdicts`, `exhibit` and `figure` are left out where a chapter has none.

A chapter's `figure` is one stored picture of ours, a [chart](plate-charts.md) or a [map plate](map-plates.md):
`{ "picture": "<id>", "alt": "…", "caption": "…" }`. A chart or a map opens at full size. It does not count
toward the exhibits.

The parts, in order. 1,000 to 1,600 words, counting paragraphs only; the total is the limit, and a part may fall
a little short of its range where the story has five tests.

| Part | Words | Holds |
|---|---|---|
| Opening | 100 to 180 | A dated scene with a named observer and one number, then the question |
| What is observed | 180 to 280 | The puzzle measured, with one chart of real data and who counted what share |
| Tests, three or four chapters | 200 to 280 each | One idea each: the idea, who checked it, where and on how many, the result, what could bias it, what does not fit, a verdict line |
| Untested ideas, optional | up to 120 together | One sentence each |
| Aftermath, optional | up to 120 | What happened since |
| What would settle it | 120 to 200 | The observation nobody has; one thing known, one unknown; the scorecard. Nothing new |

- **One idea to a chapter.** Two ideas in one chapter was the murre story's weakest point.
- A story with no `hero` yet shows a line saying the opening picture is to come.
- **A verdict line** ends each test chapter: one word, then its scope and whether the evidence was measured,
  modelled or proposed, in this event or elsewhere. One verdict to a sentence; a chapter that reaches two writes
  two sentences, each beginning with its word.

  | Word | Means |
  |---|---|
  | Holds | A test that could have found it false was made, here, and it stood |
  | Weakened | A test found evidence against it, and did not exclude it |
  | Open | No test was made here; it rests on a proposal, a model, or a test somewhere else |
  | Not found | It was looked for in what was examined and was not there |
  | Ruled out | Only where a test could have found it, everywhere it could be, and did not |

- A test that measured a related quantity (air temperature for a question about the sea) may carry a verdict,
  and the verdict line says which quantity was measured.
- **The scorecard** in the last chapter has one row for every verdict, so a chapter with two verdicts gives two
  rows; it does not count toward the two to four exhibits. It is not written out: the exhibit is `{ "type": "scorecard", "title", "caption" }`,
  and the page builds its rows from the `verdicts` of the chapters, so the two cannot disagree.
- **A chapter depends on the one before.** If the chapters could be shuffled, it is a list, not a story.
- **The ending** adds no subject. It says what is known, what is not, and what would change the answer.

What the reviews of the first two stories found. Check each before handing over:

- **A result with its bias left out.** Sharks tagged at one corner and then heard at that corner show little.
  Every test in the pack and in the story answers "what could bias this?".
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

A table or chart counts as an exhibit of real data when every value is published, or is our arithmetic on a
provider's published files (owner, 2026-12-25): its caption then says "our arithmetic on" the source, with the
data set, its version and the date read, and the reviewer recomputes it. A rearrangement of a paper's figures says
in its caption that the arrangement is ours.

| Kind | Fields | Rule |
|---|---|---|
| `bars` | `title`, `unit`, `max`, `rows: [[label, value, interval or usual]]`, `mark: [value, label]`, `caption`, `source` | A third value that is a pair draws the interval; a threshold is a `mark`, never a bar; the axis starts at zero |
| `line` | `title`, `unit`, `rows: [[label, value]]`, optional `min`, `max`, `mark: [value, label]`, `alt`, `caption`, `source` | For a series too long for bars: a year or a month to a point. A value of `null` is a gap: the line breaks there and the list says so. An axis that does not start at zero says so in the unit line. The page also lists the values. Values the writer worked out from a provider's published files (a yearly mean, a trend) are labelled "our arithmetic on" the source, in the caption |
| `table` | `title`, `head`, `rows`, `caption` | Our own summary says it is ours. It stacks on a phone, so keep cells short |

No sample data in a story: a chart Bathys cannot yet draw from its own record is left out and named under "In the
data". The caption says what the chart is not (not a count of deaths, not all of a region).

What the story opens with follows [What a page opens with](picking-pictures.md#what-a-page-opens-with). A drawing is
in a house style its neighbours do not use.

The opening picture is wide, and shows the subject as it is in the story: the season, the place, the state. A
photograph whose place or date is not known says so in its caption. The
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
`…-review.md`. Every mark other than "supported" is resolved, and only then does `reviewed` hold `{ "on": "<date>", "file": "<review file name>" }`. This
review is
the release gate; the owner's own review of a story is not required
([ADR-018](../adr/ADR-018-independent-review-is-the-release-gate.md), D102). A story says "a draft, not yet reviewed"
unless it carries exactly that, so a mark left out cannot claim a review.

## Verification

```bash
make content-check
make web-check
make docs-check
```

Open `/stories/{id}` (`npm run dev` in `web/`) at 1440px and at 390px, and its card on `/stories`: no page error, no sideways scroll, every table readable on the
phone. Before the review, count: the words of the paragraphs and of each chapter; every `{ev:key}` has its entry
and every entry is used; every source a claim names is in `sources`; the scorecard's rows match the verdict lines.

## Troubleshooting

- **The subject will not yield three ideas.** It fails the gate. Write a feature article.
- **Every idea holds.** Then the question is settled, and it is a science article, unless the answer surprises.
- **The best number has two values in two sources.** Print both with their sources; do not choose.
- **A paper behind a verdict cannot be opened.** The verdict says so: "as its abstract reports".
- **The chapters read as a list.** Order the ideas as a chain, or open each chapter on what the last left unsolved.
