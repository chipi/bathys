# Connecting content

This recipe wires a new piece into the rest of Bathys, so that a reader reaches it and can go on from it. It is for
whoever adds a place, a species, an organization, a science article, a story, a feature article or a glossary term.
At the end every link a source supports is written once, in the right file, and a command shows it.

**Where things live.** In the paths here `{content}` is the content folder (`content/` of the content repository, or
`BATHYS_CONTENT_DIR`). The content and pictures repositories are private sibling clones beside this one (`make
content-pull`); without them these folders are the made-up sample's (in `sample/`), which holds no real
piece, so writing needs the clones. Commit there with git, then run `make content-push` here.

## Why this exists

A piece with no way in is read by nobody who did not search for it. Some links show on both ends by themselves and
some on one end only, and the content check proves that a link resolves, not that a piece has any.

## Rules

- **A link is a claim.** Write it only where a source states the relation: that the animal lives there, that the
  ship dived there, that the article's subject is shown by that entry. A shared word or a nearby position is not a
  source. A relation has no source field, so the sentence that supports it goes in the piece's research note.
- **A relation is written once**, on the end the table below names. Written from both ends, it can show twice under
  "Read".
- **A `note` on a science article's relation is the link's words** on the article ("In the Atlas").
- **Editing a reviewed piece's text needs its review again.** Adding a relation or a `follow` entry is a smaller
  change than a new sentence with a link; a new claim in a `note` is reviewed.

## The link fields

"Other end" says whether the target shows the link back without a second entry.

| From | To | Field | Where it shows | Other end |
|---|---|---|---|---|
| Asset | Organization | `relations`: `operated_by` | The operator chip; on the organization, its assets | By itself |
| Mission | Organization | `relations`: `run_by` | The operator chip; on the organization, its missions | By itself |
| Mission | Asset | `relations`: `used` | Both panels | By itself |
| Asset | Asset | `relations`: `carried_by` | Both panels | By itself |
| Asset | Place | `relations`: `dived_at` | Both panels, "Linked" | By itself |
| Mission | Place | `relations`: `visited` | Both panels, "Linked" | By itself |
| Species | Place | `relations`: `lives_at` | "lives at" on the species, "home to" on the place | By itself |
| Feature article | Place, species | `relations`: `about` | "Read" on the entry | By itself on the entry. The article links its place, not its species |
| Science article | Catalogue entry | `relations`: `explains` | "In the Atlas" on the article; "Read" on the entry | By itself |
| Catalogue entry | Catalogue entry | `relations`: `see_also` | Both panels, "Linked" | By itself |
| Catalogue entry | Science article | `relations`: `see_also` | "Read" on the entry | **No**: the article shows nothing |
| Science article | Science article | `more` (2 to 4) | "Go on in Science" | **No**: add the line to the other article |
| Science article | Term | `terms` | "Words used here" | **No**: the glossary lists no articles |
| Science article | Data view, or any record | `live.links` | "See it now" | **No** |
| Science article | Science section | `section`, and the section's `articles` | The section's list | Written twice; the content check holds both |
| Story | Catalogue entry, science article, data view | `follow.atlas`, `follow.science`, `follow.data` | The end of the story | **No** |
| Story | Any record | `[words](kind:id)` in a chapter's paragraph | In the paragraph | **No** |
| Catalogue entry | Story | `relations`: `see_also` | "Read" on the entry | **No**: the story names the entry in `follow.atlas` |
| Story | Collection | `collection`, and the collection's `stories` in `{content}/order.json` | The stories index | Written twice |
| Lens pattern | Term, and `target` | `{content}/lens.json` | A note on any page whose words match | **No** |
| Term | Term | `see` | A line of names, not links, under the term | **No**: write it in both |
| Entry of the reading or watch list | Any record | `goes` in `{content}/lists.json` | "Goes with" under the entry | **No** |

The vocabulary and the kinds each relation joins are in `schema/relations.json`; the content check refuses
a pair it does not list. The code is `linksOf` in `web/src/lib/server/catalogue.ts`, and `resolveRef` and
`parseInline` in `web/src/lib/server/refs.ts`.

Some links need no field. A feature article's page shows every relation of its place, both ways round, and the other
feature articles that have an opening picture. Home features the entry and the science article with the most
relations, so a batch of new relations can change what it shows.

## See the links of one record

Run this from the repository root with the kind and the id (`place ribbon`, `science-article sst`, `term gl-krill`).
It prints every link written in `{content}/`: `out` lines are written by the record, `in` lines point at it.

```bash
python3 - place ribbon <<'EOF'
import json, pathlib, re, sys
sys.path.insert(0, "scripts")
import roots

me = (sys.argv[1], sys.argv[2])
root, links = roots.content_dir(), []
load = lambda p: json.loads(p.read_text())
def add(a, field, b):
    links.append((a, field, b))
def inline(a, node):
    if isinstance(node, str):
        for kind, ident in re.findall(r"\]\(([a-z-]+):([a-z0-9-]+)\)", node):
            add(a, "inline", (kind, ident))
    elif isinstance(node, (dict, list)):
        for v in node.values() if isinstance(node, dict) else node:
            inline(a, v)
for folder in root.iterdir():
    if not folder.is_dir():
        continue
    for p in folder.glob("*.json"):
        d = load(p)
        a = (folder.name, p.stem)
        for r in d.get("relations", []):
            add(a, r["relation"], (r["to_kind"], r["to_id"]))
        for group, refs in d.get("follow", {}).items():
            for r in refs:
                add(a, "follow." + group, (r["kind"], r["id"]))
        for i in d.get("more", []):
            add(a, "more", ("science-article", i))
        for i in d.get("terms", []):
            add(a, "terms", ("term", i))
        for r in d.get("live", {}).get("links", []):
            add(a, "live.links", (r["kind"], r["id"]))
        for i in d.get("articles", []):
            add(a, "articles", ("science-article", i))
        inline(a, d)
for c in load(root / "order.json")["collections"]:
    for i in c["stories"]:
        add(("collection", c["id"]), "stories", ("story", i))
for t in load(root / "glossary.json")["terms"]:
    for i in t.get("see", []):
        add(("term", t["id"]), "see", ("term", i))
for n, item in enumerate(load(root / "lens.json")):
    lens = ("lens", item["term"])
    add(lens, "term", ("term", item["term"]))
    if "target" in item:
        add(lens, "target", (item["target"]["kind"], item["target"]["id"]))
for a, field, b in links:
    if a == me:
        print(f"out  {field:16} {b[0]}/{b[1]}")
    if b == me:
        print(f"in   {field:16} {a[0]}/{a[1]}")
EOF
```

A piece with no `in` line is an island: only the index of its kind and search lead to it.

## What a new piece has before it is done

Run the script for the new piece and hold its output against its table. "Where a source supports it" means the line
is absent, and said to be absent in the research note, when no source does.

### Place

| It has | The script shows |
|---|---|
| A way in from Science: an article that `explains` it, or a `see_also` from the place to one | `in explains science-article/…` or `out see_also science-article/…` |
| The species that live there, written on each species, where a source supports it | `in lives_at species/…` |
| The ships and missions that went there, written on them, where a source supports it | `in dived_at asset/…`, `in visited mission/…` |
| A neighbouring or related place, where a source supports it | `out see_also place/…` or `in see_also place/…` |
| For every story that names it in `follow.atlas`, the way back (reviewed stories) | `in follow.atlas story/…` matched by `out see_also story/…` |
| A full entry, not a stub | `grep -l 'No entry has been written' {content}/place/<id>.json` prints nothing |

### Species

| It has | The script shows |
|---|---|
| At least one place, where a source supports it | `out lives_at place/…` |
| A science article that explains something through it, where one does | `in explains science-article/…` |
| Its feature article, where one exists | `in about feature-article/…` |

### Organization

| It has | The script shows |
|---|---|
| What it operates or runs, written on the asset or mission | `in operated_by asset/…`, `in run_by mission/…` |
| For a body that operates nothing, another tie a source states | `in see_also …` or `in explains …` |

An asset has `out operated_by`, and a mission `out run_by` or a `no_operator` sentence; the schema asks for one. A
person who operated is no relation, so the script shows none: the entry names them in `person_operators` (D263).

### Science article

| It has | The script shows |
|---|---|
| Its section, on both sides | `in articles science-section/<section>` |
| Two to four articles to go on to | `out more science-article/…` |
| At least one full article that goes on to it | `in more science-article/…` |
| Its words | `out terms term/…` |
| The entries that show it, where a source supports it | `out explains …` |
| "See it now", only where Bathys measures the subject | `out live.links …` |
| The data view's and the glossary's way back: a Lens pattern that leads to it | `in target lens/gl-…` |

The writer of a single article cannot always edit its neighbours. The lines that must be added to other files are
listed in the research note, and the piece is done when they are in.

### Story

| It has | The script shows |
|---|---|
| Its place in a collection | `in stories collection/<id>` |
| The science it rests on | `out follow.science …` or `out inline science-article/…` |
| The entries it is about, where they exist | `out follow.atlas …` |
| Where its subject can be seen today, where Bathys measures it | `out follow.data view/…` |

An entry that a story names in `follow.atlas` shows nothing until the entry adds `see_also` to the story. Add it once
the story is reviewed: a release gives an unreviewed story no page, and the relation still links to it. Nothing on a
science article shows a story.

### Feature article

| It has | The script shows |
|---|---|
| The same id as its place, which exists | `out about place/<id>` |
| The species it is about, where its subject is an animal | `out about species/…` |
| Ways on: the place's relations, which its page lists | The script for `place <id>` shows them |

### Glossary term

| It has | The script shows |
|---|---|
| A way in: an article that uses it, or a Lens pattern | `in terms science-article/…` or `in term lens/gl-…` |
| Related terms, each naming the other | `out see term/…` and `in see term/…` |

The [glossary term recipe](glossary-term.md) covers the pattern and its hit list.

## When the target is not written yet

- **A science article.** Give it a planned file (`id`, `section`, `title`, `state: "planned"`, perhaps `line`) and
  list it in its section. Links to it can be written now: its title shows without a link, and the link appears when
  `state` is `full` (in a release, also reviewed). A planned article carries no links of its own. Do not point a
  Lens pattern at it: the term then has no note at all.
- **Any other kind.** There is no planned state, and a link to a missing file fails the content check. Name the
  target and the link to add in the research note, and add it in the change that writes the target.
- **A stub.** An entry that exists and says nothing still receives links. Fill it before adding more, or report it.

## Gaps in the link model

These need a build task. They are not rules to work around.

- No field shows a story on a science article: `relations` lists it under "In the Atlas" and `live.links` under
  "See it now". On a catalogue entry it takes a second entry, `see_also`, since a story's `follow` lists are one-way
  and the story schema has no `relations`.
- A `see_also` to an unreviewed story links, in a release, to a page that is not built.
- A science article's paragraphs, a feature article's body and a glossary definition take no inline links. The
  content check resolves `[words](kind:id)` in them, but only a story's paragraphs render it.
- `see` names related terms without linking them.
- A relation has no source field.
- The vocabulary has no relation for an organization that manages or studies a place; `see_also` says only that the
  two are related.
- No check fails on a record with no `in` line.
- The Lens coverage test does not ask the Science pages.

## Verification

```bash
make content-check
make web-check
```

`make content-check` ends with `faults: 0`: every link written resolves. Then run the script for the new piece, hold
it against its table, and open the pages at both ends at 1440px and 390px (`npm run dev` in `web/`).

## Troubleshooting

- **`relation '…' does not join … to …`.** The vocabulary does not allow that pair; `see_also` and `explains` are
  the open ones (`explains` only from a science article).
- **`no such record`.** The id is misspelt, or the target has no file.
- **The link does not show on the other end.** Find the row in "The link fields"; a "No" needs its own entry, or
  cannot be shown.
- **The same title shows twice under "Read".** The relation is written from both ends; remove one.
