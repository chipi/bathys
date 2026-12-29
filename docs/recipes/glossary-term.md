# Glossary term and its Lens patterns

This recipe adds or changes a glossary term, and the patterns that let the Science Lens mark it on a page. It is for
whoever writes a term, a person or an agent. At the end the term is sourced, independently reviewed and marks only
the words it defines.

**Where things live.** In the paths here `{content}` is the content folder (`content/` of the content repository, or
`BATHYS_CONTENT_DIR`) and `{research}` is the source packs and reviews (`docs/research/` of the content repository, or
`BATHYS_RESEARCH_DIR`). The content and pictures repositories are private sibling clones beside this one (`make
content-pull`); without them these folders are the made-up sample's (in `sample/`), which holds no real
piece, so writing needs the clones. Commit there with git, then run `make content-push` here.

## Why this exists

One definition is read in four places: the glossary under Science, the "Words used here" chips of a science article,
search, and the Lens note on every page a pattern matches. A definition that claims too much is wrong in all four. The
review of 26 December 2026 found definitions that generalised one case to all, patterns that marked words with
another meaning, and a review record older than definitions it stood for
(Scientific review: 23 glossary definitions and the new Lens patterns, 26 December 2026 (kept with the content)).

## Quick reference

| Step | Output | Where it lives |
|---|---|---|
| 1. Decide | A new term, or a new pattern on a term that exists | |
| 2. Source | The sentence of a page that carries each sentence of the definition | A research note, then the review file |
| 3. Write the term | `id`, `t`, `short`, `see`, `d`, and its sources | `{content}/glossary.json`; `docs/concept/BA-00-introduction.md` §7 |
| 4. Patterns | A hit list read line by line, then the pattern | `{content}/lens.json` |
| 5. Review | Every changed definition and pattern marked by someone who did not write it | `{research}/YYYY-MM-DD-glossary-review.md` |
| 6. Record | `reviewed`: the day and the review's file | `{content}/glossary.json` |
| 7. Check | The content, Lens, web and docs checks | See Verification |

## Before you start

- The pages that use the word, or the article that is going to.
- A source you can open and read for each claim.
- `web/` installed (`make web-install`), for the Lens tests.

## Steps

### 1. A new term, or only a pattern

| The case | What to do |
|---|---|
| A page or a science article uses a word a reader cannot be expected to know, and no definition covers it | A new term |
| The page's word is a plural, a synonym or a named example of a term, and the term's definition is true of it as used ("submersible" and "Alvin" for the crewed submersible) | A pattern on that term |
| One pattern catches words that mean different things, so that one definition is wrong for some of them | A new term, and the pattern moves to it |
| The word is used once and can be said in plain words where it stands | Neither |

Look for the term first:

```bash
grep -n -i '<word>' "${BATHYS_CONTENT_DIR:-content}"/{glossary,lens}.json docs/concept/BA-00-introduction.md
```

A word that the documentation uses and BA-00 §7 lacks is added to §7 before it is used (`AGENTS.md`, Voice). A term
the site needs is in both places.

### 2. Source the definition

For each sentence of the definition, open a page and copy the sentence on it that carries the claim, word for word,
with the date read. `{content}/glossary.json` keeps one `sources` list for all terms, and a term names its own by id in
`sources`: the glossary shows those under the definition. The pairing of each sentence with its source is written in a
research note, and the review file repeats it.

| Term | Sentence of `d` | Source id | The source's words | Read on |
|---|---|---|---|---|

Add each new source to `sources` with the next free `s` id, a `label` with the page's own title and publisher, the
`url`, and a `kind` that the list already uses (`agency`, `institute`, `paper`, `programme`, `report`, `operator`).
A source that was not opened does not carry a claim.

**The day a source was opened** is written on it, `"checked": "2026-12-26"`, by the writer or reviewer who opened and
read it that day. No page shows the date. A source nobody opened that day gets none, and `make todo` counts the
sources without one.

### 3. Write the term

Units are metric first, imperial in brackets ([content pipeline](content-pipeline.md), "Rules that hold at every
step").

```json
{
  "id": "gl-kebab-case",
  "t": "Name as it heads the entry",
  "short": "The name in running words",
  "see": ["gl-…"],
  "sources": ["s…"],
  "d": "First sentence, true on its own. Second sentence, true on its own. Anything further."
}
```

The shape is `schema/glossary.schema.json`; `id`, `t` and `d` are required. `short` labels the chip on a
science article and the "see" line of another term. `see` shows as a line of links, on this term only:
to have two terms name each other, write it in both. `sources` holds ids of the list; a build fails on one that is not
there.

The definition:

- **The first two sentences stand alone.** A Lens note shows exactly those two and nothing else
  (`web/src/routes/lens/list.server.ts`). Both are whole sentences, true, and clear about what "it", "this" or "each"
  refers to. The split is at a full stop, question mark or exclamation mark followed by a space, so write no "e.g."
  in them.
- **No wider than its source.** "Each", "all" and "every" need a source that says so. "Most corals are made of
  polyps" is true; "each coral is made of many polyps" is not. A fact about killer whale pods is not a fact about
  every pod.
- **A number carries what was counted.** "About three quarters of the world's kinds of reef-building coral" is not
  "of all known coral species".
- **A child of ten can read it.** Say the plain thing; a technical word in a definition is itself defined or dropped.
- **A claim about Bathys is checked in the app**, not taken from a document.
- **Plain text.** A link written `[words](kind:id)` shows as those characters.

Then write the same definition in BA-00 §7, in alphabetical place, and add a line to its Changelog. BA-00 may carry
project notes after the definition (the data source, a "See also"); the sentences `{content}/` holds are the same in
both. No check compares them.

### 4. Patterns

A pattern is a regular expression in the `match` list of the term's item in `{content}/lens.json`:

```json
{ "term": "gl-…", "match": ["upwellings?"], "target": { "kind": "science-article", "id": "upwelling", "text": "Upwelling" } }
```

How the Lens reads it (`web/src/lib/lens.ts`):

- Case and accents are ignored. A space matches any run of white space.
- It matches whole words only, so a stem matches nothing longer than itself. Write each ending: `vents?`.
- Each term is marked once on a page, at its first place. Where two terms claim the same words, the longer match
  wins.
- Links, headings, table headers and controls are not read.

Before adding a pattern, list every hit and read each one. The script uses the Lens's own matching; run it from the
repository root with the pattern as its argument (Node 23.6 or later):

```bash
env -u NODE_OPTIONS node --input-type=module - 'upwellings?' <<'EOF'
import { readFileSync, readdirSync } from 'node:fs';
import { wholeWords } from './web/src/lib/lens.ts';
import { contentDir } from './web/scripts/roots.mjs';
const pattern = wholeWords(process.argv[2]);
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '');
const strings = (node) =>
  typeof node === 'string' ? [node]
  : Object.entries(node ?? {}).flatMap(([key, value]) => (key === 'url' ? [] : strings(value)));
const skipped = /glossary\.json|lens\.json/;
for (const dir of [contentDir(), 'web/src/lib/strings']) {
  for (const name of readdirSync(dir, { recursive: true })) {
    const file = `${dir}/${name}`;
    if (skipped.test(file) || !/\.(json|ts)$/.test(name)) continue;
    const text = readFileSync(file, 'utf8');
    for (const s of name.endsWith('.json') ? strings(JSON.parse(text)) : text.split('\n')) {
      for (const hit of plain(s).matchAll(pattern)) {
        console.log(`${file}: …${plain(s).slice(Math.max(0, hit.index - 50), hit.index + hit[0].length + 50)}…`);
      }
    }
  }
}
EOF
```

The list is wider than what a page shows (it includes source labels and headings), so nothing is missed in it. For
each hit ask whether the definition is true of those words there. Where it is not, narrow the pattern and run the
list again:

| Marked wrongly | Narrowed to |
|---|---|
| "soft corals", with a note about reef building | `(?<!soft \|deep-sea \|cold-water )corals?` |
| "Coral Reef Studies", a centre's name | `coral reefs?(?! (?:watch\|studies\|alert))` |
| "Seabed Minerals Authority", a body's name | `seabed minerals?(?! authority)` |
| "nowhere else", an everyday phrase | `(?:found\|lives?) nowhere else` |

A pattern whose only hit another pattern already covers, and which alone catches another meaning, is dropped.

`target` is where the note leads; without it the note leads to the term in the glossary. A target that is a planned
science article gives the term no note at all, so point at its science section until the article is written. A term
has one destination: where two items name the same term, the first one that leads to a page sets it.

### 5. Independent review

A reviewer who did not write the definition or the pattern opens every source again and reads:

- each sentence of each new or changed definition against the source's words, for scope as much as for truth;
- the first two sentences alone, as a Lens note shows them;
- the hit list of each new or changed pattern;
- the definition in `{content}/` against BA-00 §7.

Each definition gets PASS, PASS WITH CHANGE (with the replacement and its source) or FAIL; each pattern KEEP, NARROW
or DROP. The file is `{research}/YYYY-MM-DD-glossary-review.md` (add a distinguishing ending when the day already
has one). It is kept with the content: no index or navigation lists it.

The reviewer covers every definition that differs from the last reviewed state, not only the ones it is handed. This
lists them, from the repository root:

```bash
python3 - <<'EOF'
import json, subprocess, sys
sys.path.insert(0, "scripts")
import roots

content = roots.content_dir()
now = json.load(open(content / "glossary.json"))
record = str(roots.research_dir() / now["reviewed"]["file"])
git = lambda *a: subprocess.run(["git", "-C", str(content), *a], capture_output=True, text=True, check=True).stdout
base = git("log", "-1", "--format=%H", "--", record).strip()
if not base:
    raise SystemExit(f"{record} is not committed yet: compare with the version before your change")
then = {t["id"]: t["d"] for t in json.loads(git("show", f"{base}:./glossary.json"))["terms"]}
print("since", record, [t["id"] for t in now["terms"] if then.get(t["id"]) != t["d"]])
EOF
```

### 6. Update the record

Apply every change the review asks, in `{content}/glossary.json` and in BA-00. Then set the record:

```json
"reviewed": { "on": "YYYY-MM-DD", "file": "YYYY-MM-DD-glossary-review.md" }
```

`file` is a name in `{research}/`; the content check fails on a file that is not there. The record covers the
whole glossary, so a definition changed after it is unreviewed although the record still shows. A change to `d` is
finished when the record names a review that read it.

## Verification

```bash
make content-check
(cd web && env -u NODE_OPTIONS npx --no-install vitest run src/routes/lens)
make web-check
make docs-check
```

`make content-check` ends with `faults: 0`, and the Lens run with every test passed.

`web/src/routes/lens/coverage.test.ts` renders the pages outside Science and compares those with no note against two
lists, `UNCOVERED` and `BEHIND_ONLY`. A page that lost its last mark, or a new page with none, gets a pattern or text
that uses a term: it is never added to a list to make the test pass. A page that gained its first mark is removed
from its list, which the test also demands.

## Troubleshooting

- **`lens: no term gl-…`.** The pattern names a term that is not in `{content}/glossary.json`.
- **A term has no note on a page that uses the word.** The word is in a link or a heading, an earlier match took it,
  the target is a planned article, or the pattern lacks that ending.
- **Two sources disagree on a number.** Write the range both support, or leave the number out, and say so in the
  note.
- **The definition needs three sentences to be true.** Make the first two true without the third.
