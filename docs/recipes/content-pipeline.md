# Content pipeline: from a subject to a shipped piece

## Why this exists

Every piece of content goes the same way: written from sources that were opened, reviewed by someone who did not
write it, wired in, illustrated, checked, looked at and shipped. Each recipe describes one kind of piece; this page
is the road they share, the rules that recur on it and the order in which the repositories are pushed. An agent new
to the project reads [working here](working-here.md), then this page, then the recipe of its piece.

**Where things live.** In the paths here `{content}` is the content folder (`content/` of the content repository, or
`BATHYS_CONTENT_DIR`), `{research}` is the source packs and reviews (`docs/research/` of the content repository, or
`BATHYS_RESEARCH_DIR`) and `{pictures}` is the pictures folder (the pictures repository, or `BATHYS_PICTURES_DIR`).
The clones are private siblings of this one (`make content-pull`). Commands run in this repository.

## Quick reference

| Step | Done by | Output |
|---|---|---|
| 1. Write the piece and its source pack | The writer | The record in `{content}/`, the pack in `{research}/`, `reviewed: false` |
| 2. Independent review | A reviewer who did not write it | `{research}/…-review.md` |
| 3. Apply the review | The writer | The changes, "Review applied" in the pack, `reviewed` on the piece |
| 4. Wire it in | The writer, the coordinating session | Links, Lens, lists, glossary |
| 5. Pictures and drawings | The maker, then a checker | Placed files and records, sizes, masters |
| 6. Checks and a look | The coordinating session | `faults: 0`, green gates, the page at 1440 and 390 |
| 7. Ship | The coordinating session | Commits, `make content-push`, the code pushed, CI green |

The recipe of each kind of piece holds its shape and its own checks:

| Piece | Recipe |
|---|---|
| Science article, section's first lesson | [Science article](science-article.md) |
| Feature article | [Feature article](feature-article.md) |
| Story | [Story](story.md) |
| Catalogue entry | [Catalogue entry](catalogue-entry.md) |
| Glossary term and Lens pattern | [Glossary term](glossary-term.md) |
| Links between pieces | [Connecting content](connecting-content.md) |
| Drawings | [House graphics](house-graphics.md) |
| Photographs | [Picking pictures](picking-pictures.md) |

## Rules that hold at every step

**What a text may claim.**

- A claim is never stronger than its source. The source's condition stays with the number: what was counted, where,
  when, against what. A causal word the source does not use is not added.
- Metric first: "10,900 m (35,800 ft)", and the same for km and miles, kg and pounds, tonnes and tons, bar and psi,
  °C and °F, cm and inches. No imperial figure stands first or alone, in a text, a fact value, a caption or an
  alternative text. Where the source gives only the imperial figure, the metric one is worked out, rounded no finer
  than the source allows. Quotations, names and titles of sources keep their own units (`AGENTS.md`, Voice).
- A hedge stays. "Appears to", "may" and "the authors propose" are part of the claim.
- One study is told as one study: "in one study", with its place and its sample. One animal, one voyage or one
  reef is not the kind.
- Where good sources disagree, the text says so or leaves the value out. The writer does not pick a side.
- Nothing helps a reader plan or carry out a dive: no tables to follow, no gas or depth plans, no procedure.
- A wreck where people died is a grave. It has no position (`no_position`, with the sentence that says why), and
  nothing reads as an invitation to visit, enter or take from it.

**How source pages are read** (D265).

- A page that was not opened carries no fact. A search summary is never a source. Where only an abstract is
  open, the claim is one the abstract states in so many words, and the pack says it was an abstract.
- The request identifies itself with a browser-style label, so that a public page is not refused:

  ```bash
  curl -sSL -A 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15' <address>
  ```

- No paywall, login or captcha is worked around. A refused page is listed as not opened, and another source is
  looked for.
- One request at a time to each site.
- Nothing personal goes in a request: no name, no email address, no project address, in the label or anywhere else.

**Who does what.**

- Only the coordinating session launches helpers: writers, reviewers, checkers. A writer, a reviewer or a checker
  does its own job and launches none; what it needs from others it lists in its report.
- Nobody reviews or checks their own work: not a text, not a drawing.
- A generated picture costs credits. Its cost is quoted and the owner told before it is made.

## Steps

### 1. Write the piece and its source pack

Follow the piece's recipe for the shape. The pack is `{research}/YYYY-MM-DD-<kind>-<id>.md`.

- Open every source on the day, and read the page, not only the matched sentence.
- For each fact, quote the sentence or table cell it rests on, word for word, with the address and the date read.
- Mark how much was read: full text, abstract, or a search of the full text.
- List what could not be opened, and what rests on one source.
- Write `"checked": "YYYY-MM-DD"` on each source opened that day.
- The piece is a draft: `"reviewed": false`.

### 2. Independent review

The reviewer gets the piece and the pack, and did not write either. It edits neither.

It opens every source again, and reads every sentence the reader sees: title lines, paragraphs, tables, captions,
alternative texts, notes. The review is filed beside the pack as `…-review.md` and holds:

- **MUST-FIX** items, each with the old text and the exact replacement text, and the source sentence that requires it;
- should-fix items, the same way;
- **what could not be opened**, with what the site answered;
- **what was not checked**: pictures, rendering, links, anything outside the text given.

### 3. Apply the review

The writer applies each MUST-FIX exactly as worded. A replacement that cannot go in (it breaks a length, a schema or
another sentence) goes back to the reviewer; the writer does not reword it alone. Every should-fix is applied or
answered. The pack gets a "Review applied" section: the item, the piece and the new words.

Then the piece records the review:

```json
"reviewed": { "on": "YYYY-MM-DD", "file": "YYYY-MM-DD-…-review.md" }
```

**A review covers only what it read, and says so.** `reviewed` goes on a piece when the reviews it leads to cover
all of its text.

- A first review reads the whole piece, and the record names it.
- When passages are added to a reviewed piece, or changed, the additions get their own review. That review opens
  with its scope: it read only those passages; the rest stands on the earlier full review, which it names and links.
  The piece's record then names this latest review.
- A piece that no review ever read whole stays `false`, however many of its sentences were reviewed.
- The glossary has one record for all its terms: it names a review that read every definition changed since the last
  one ([glossary term](glossary-term.md)).

A sentence changed or added after the review is reviewed again before the piece ships.

### 4. Wire it in

Follow [connecting content](connecting-content.md): the links in and out, the section's or collection's list, Lens
patterns, glossary terms (`{content}/glossary.json` and `docs/concept/BA-00-introduction.md` §7 carry the same
sentences). A link is a claim and has a source. The script in that recipe shows a record's links.

### 5. Pictures and drawings

- Ask the owner for photographs before any search. Choose by [picking pictures](picking-pictures.md), with the
  licence read from the source's own record.
- Make a drawing by [house graphics](house-graphics.md).
- Each picture and drawing is checked against a named reference, feature by feature, by someone who did not make it.
  The check note and the checker go in the drawing's making record.
- Place a checked drawing with the repository's command, first as a dry run:

  ```bash
  make drawing-place RAW=<file> ID=<id> TO=img/science/<name>.jpg FIELDS=<fields.json> DRY_RUN=1
  ```

- A photograph gets its record in `{content}/pictures.json`, its master (or a `no_master` reason) and
  `make pictures-sizes`.
- A drawing is captioned as a drawing: the page calls it a Bathys illustration, and the caption says what it
  simplifies. A drawing never passes for a photograph.

### 6. Checks and a look

| What changed | Here | On the host |
|---|---|---|
| Content or pictures | `make content-check`, `make release-check` | the real-content job |
| Code as well | also `make check-touched` | everything, on the pushed branch |
| Documents | `make docs-check` | everything |

`make content-check` and `make release-check` end with `faults: 0`. The web app's tests and the browser tests run on
the host, which is the verdict (`AGENTS.md`, "Checks").

Then look at the page, and at the other end of each new link:

```bash
LOOK_OUT=<folder> make look PAGES="<address>" WIDTHS="1440 390"
```

Open the screenshots. No console error, no sideways scroll, no title over a picture's subject, every caption and
credit in place.

### 7. Ship

Where the session has no authority to commit or push, it stops here and hands over the diff and the check results.

1. Commit in each clone that changed (content, pictures, masters) with plain git.
2. Commit the code here. A commit that changes a document ends with its `Cross-doc check:` section (`AGENTS.md`).
3. Push in the order the change needs:

   | The change | First | Then | Why |
   |---|---|---|---|
   | Content only | `make content-push` | | |
   | Content uses a schema field, kind or value that is new | Push the code | `make content-push` | The old schema refuses the new content |
   | New code needs new content (a record it reads, a declared fact) | `make content-push` | Push the code | The new code fails on the old content |
   | Each side refuses the other's old state | Push the code on a branch and check the content against it here | Land the code unchanged, then `make content-push` | [Working here](working-here.md) |

   With content first, the code already on the host must accept it: the check that `make content-push` starts runs
   that code. Where neither order keeps each step green, split the change so that the code accepts both shapes.

4. Send content only with `make content-push`. It runs the checks again, pushes masters, pictures and content, and
   refuses on a fault. A clone is never pushed by hand.
5. Watch CI to the end, the Real content job included:

   ```bash
   gh run list --branch main --limit 8
   gh run watch <run id> --exit-status
   ```

## Verification

- Every source in the pack was opened, with its sentence and date; what was not opened is listed.
- A review file exists, by someone else, and every MUST-FIX is in the piece as worded.
- `reviewed` names a review that read the whole piece, or the latest review of additions, which names the full one.
- `make release-check` ends with `faults: 0`.
- The screenshots at 1440 and 390 were opened.
- `make content-push` says `push: done`, and the runs of the pushed commits and the Real content job are green.

## Troubleshooting

| What you see | What it means | What to do |
|---|---|---|
| `no review is recorded` | The piece is a draft | Steps 2 and 3; never write the field without the review |
| A page answers 403, asks for a login or shows a captcha | It is closed to this reader | List it as not opened; find another source or drop the fact |
| A replacement does not fit | It breaks a length, a schema or a neighbour sentence | Back to the reviewer |
| A release gives the piece no page, or prints no first lesson | No review is recorded ([ADR-019](../adr/ADR-019-content-is-files-in-two-families.md)) | Steps 2 and 3 |
| `make content-push` refuses | Uncommitted work, a fault, a missing master or missing sizes | Read its last lines; see [working here](working-here.md) |
| The Real content job is red and its log says nothing | It is silent on purpose | `make content-pull`, then run the failing check here; check the push order |
