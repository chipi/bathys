# Feature article

## Why this exists

**Where things live.** In the paths here `{content}` is the content folder (`content/` of the content repository, or
`BATHYS_CONTENT_DIR`), `{research}` is the source packs and reviews (`docs/research/` of the content repository, or
`BATHYS_RESEARCH_DIR`) and `{pictures}` is the pictures folder (the pictures repository, or `BATHYS_PICTURES_DIR`). A
picture or drawing added or changed gets its stored sizes with `make pictures-sizes`, and its record the file's
`sha256` and `bytes` and a `master` or a `no_master` reason; `make content-check` names what is missing. The content
and pictures repositories are private sibling clones beside this one (`make content-pull`); without them these folders
are the made-up sample's (in `sample/`), which holds no real piece, so writing needs the clones. Commit
there with git, then run `make content-push` here.

An Atlas feature article has a fixed shape (UXS-001). This recipe is the order of work that fills it, so a new
article matches the eight that exist and every fact in it has a source.

## Quick reference

| Step | Output | Where it lives |
|---|---|---|
| 1. Research | A note with facts, months, places, datasets, photos, corrections | `{research}/` |
| 2. Place record | Facts, route, phases, notes, sources | `{content}/place/<id>.json` |
| 3. Photos | The owner's photos first, then house graphics; one credit record each | `{content}/pictures.json`; files under `{pictures}/img/` |
| 4. Map | A regional render and the projected route points | The route-map JSON the build reads (step 4) |
| 5. Drawing | One sketch brief, then the graphic | `{content}/graphics.json`, `sketch-<id>` |
| 6. Text | Kicker, title, dek, about 2,000 words of body blocks | `{content}/feature-article/<id>.json` |
| 6a. Scientific review | A marked-up review, every mark resolved | with the research note |
| 7. Checks | The content check, the built page | `make content-check`, `make web-check`, `/atlas/place/{id}/story` |

## Steps

### 1. Research

Write the note as `{research}/YYYY-MM-DD-<subject>.md`; it is kept with the content, and no index or
navigation lists it. Ask for the same fields every time:

- What happens, with a source for each number.
- Where the animals or events are, month by month.
- Five to twelve places with coordinates, each tied to the source that names it. Mark a place as interpolated when
  no source names it.
- Why it happens, with sources, and the competing explanations.
- How it is known: the studies, their methods and sample sizes.
- History, people, rules in force (each with its year), threats and trend.
- Datasets that exist, with the licence as stated and whether it allows display.
- Two or three quotations, word for word from a page that was opened.
- Corrections to the brief. The premise is often partly wrong; say what is right.

One source of any kind is enough for a fact, a primary source preferred, and an article with a fact that has no
source is not finished (D11; D-numbers label the
owner's decisions). Mark every fact: read (the page was opened), single (one
source). A page that was not opened carries no fact, and a search summary is never a source. A fact measured on
another population or place is labelled as such. A 2,000-word article needs a deep note; the first six needed a
second research pass.

**The day a source was opened** is written in the place record, `"checked": "2026-12-26"`, by the writer or reviewer who opened and
read it that day. No page shows the date. A source nobody opened that day gets none, and `make todo` counts the
sources without one.

### 2. The place record

The record is `{content}/place/{id}.json`, one file per subject (TA §contracts/curated-files, "Place"); its facts are
sourced by the [catalogue recipe](catalogue-entry.md). The article takes the same id. Beside what every catalogue
entry carries (`name`, `curio`, `lede`, `facts`, `card`, `sources`, `relations`), `where` and a `position`, a moving
subject has the route its article draws:

```json
{
  "kind": "migration",
  "where": "… to …",
  "route": "<key>",
  "size": [15, "Gray whale"],
  "months": { "1": "where they are in January" },
  "labels": ["Place 0", "Place 1"],
  "pts": [[7, 8, 9], [6, 7]],
  "segs": [[0, 1], [1, 2, "dash"]],
  "phases": [["Feeding", "#3b8a6b", [1, 2, 3]]],
  "callouts": [[0, "Title", "One sentence.", 10, -4]],
  "mapLabels": [[24, 45, "South Pacific", "sea"]]
}
```

`kind` is `migration`, or `range` for a home range. `route` names the map and its points. `size` is the length in
metres and the animal's name. `months` holds only months with a published record. There is one `labels` item and one
`pts` item per route point, in the order of the map's points; `pts` says the months the subject is there. A third
value `dash` in `segs` marks an inferred leg. `phases` are three or four; `callouts` at most two, the point's index
first; `mapLabels` are x and y in percent of the map picture.

How the map takes its colours, so the data is never bent to fit it: a leg gets the colour of the phase that holds
a month its two end points share, or else the first month of its far end. A phase whose name contains north, south,
run, return or crossing is drawn as travel, with a pointed band in the calendar. If a leg comes out in the wrong
colour, change the phases or split the route's points; do not change a month the sources give.

A subject that does not migrate is not called a migration. The Southern Resident orcas are a home range.

### 3. Photos

Ask the owner first: "Do you have good photos of this subject?" The article waits for the answer. The opening photo
follows [What a page opens with](picking-pictures.md#what-a-page-opens-with). A photo licensed for non-commercial use
is shown, marked on its credit line and recorded (D16).

For a photo that is not the owner's, choose it by [Picking pictures](picking-pictures.md): several candidates, each
scored from 1 to 5. Read the author and the licence from the source's own record, not from a search
result. Save one credit record per file: title, author, licence, source page. Then look at every photo. A caption
baked into the image is dealt with as picking pictures says (step 3), and a duplicate scene is dropped. If a picture and its description disagree,
reject it. A label on an annotated photo says only what the photo's own description supports.

### 4. The map

The map is a render of our own globe from prototype 01, straight down with north up, with the route's points
projected onto the picture.

1. Start the prototype: in `prototypes/01-explorer/cesium`, `npx --no-install vite --host 127.0.0.1 --strictPort`.
2. Render, from `prototypes/01-explorer`, with one `name:lon:lat` per route point, named by its index:
   `node harness/mockup_globe.cjs 'http://127.0.0.1:5173/?tier=2' <out.png> <lon> <lat> <height in metres> 0:<lon>:<lat> 1:<lon>:<lat> …`
   Centre on the route. Use 12,000,000 m for an ocean-wide route and 1,000,000 to 2,000,000 m for a coast; the page
   frames the route itself.
3. Save the picture as `map-<key>.jpg` (1600px wide) with a picture record `map-<key>` in `{content}/pictures.json`,
   and copy the printed point positions into the route-map JSON under `<key>`:
   `{ "img": "…", "pos": { "0": [left, top], … } }`. That JSON is not in `{content}/`: it is
   `web/src/lib/components/feature/route-maps.json`.
4. The built page draws the route on the plain map and has no locator globe.
5. Look at the render before using it. A southern view once came out upside down, and a close view once cut the
   route's end off.

### 5. The drawing

One diagram per article, of the mechanism, not of the animal: the cool band the sardines ride, the feast and the
fast. Write its brief as scenes a reader could check against the cited study, then make it with the house graphics
recipe (the ink and wash diagram style). The image holds no text; its labels and note are in its record in
`{content}/graphics.json` under `sketch-<id>`, and the page sets them. A chart of real numbers stays a chart.

The plate (`plate-<key>`) and the scale silhouette (`<key>`) are made the same way. An article without them still
renders: the margin shows no plate and no scale figure.

### 6. The text

Units are metric first, imperial in brackets ([content pipeline](content-pipeline.md), "Rules that hold at every
step").

One file, `{content}/feature-article/<id>.json`, with the place's id: `id`, `kicker`, `title`, `dek`, `hero` (a
picture id), `body`, `relations` and `reviewed`. `relations` says the article is `about` the place, and the species
where its subject is an animal. It has no source list of its own: its sources are the place's. `make content-check`
checks the shape. The body is a list of blocks:

| Block | What it is |
|---|---|
| `{ "type": "p", "text" }` | A paragraph. The first one gets the raised initial. |
| `{ "type": "h", "text" }` | A section head. |
| `{ "type": "quote", "text", "who" }` | A pull quote, word for word, with speaker, place and year. |
| `{ "type": "sketch" }` | The diagram (or the chart, with `"chart"`). |
| `{ "type": "afig", "picture", "caption", "labels" }` | A photo with labels, each `[x, y, title, text, "l" or "r"]`; x and y in percent. |
| `{ "type": "fig", "picture", "caption" }` | A photo, named by its record id in `{content}/pictures.json`. |
| `{ "type": "scale" }` | The scale figure; put it first, it hangs in the margin under the map. |
| `{ "type": "plate" }`, `"map"`, `"season"` | Placed by the page at the top of the margin; their position in the list does not matter. |

- Kicker: kind and region. Title: three or four words. Dek: one sentence that carries the whole story.
- Open on a scene, then say plainly what the subject is.
- About 2,000 words (1,800 to 2,400), in five to seven sections. The research note has to be deep enough to carry
  that length; if it is not, research more before writing, and do not pad.
- No two pictures in the text column sit next to each other: at least three paragraphs, about 300 words, between
  them. Count the figures first, then write to fill the spaces between them.
- At most two quotations, each taken word for word from a source and attributed.
- Use only facts from the research note. Where sources disagree, say so; do not pick one.
- Say what is not known. An inferred leg is called inferred in the text and on the map.
- The page's one intro line is "Bathys Atlas · <subject>". No line says that the text is drafted with AI: the Colophon
  says that of the whole site, once (ADR-032).

### 6a. Scientific review

A reviewer who did not write the text reads it against the research note and the sources, sentence by sentence, and
marks each claim supported, unsupported, overstated or wrong, with the source line that settles it. The reviewer also
checks numbers and units, that single-source facts are not stated as settled, and that every picture and label shows
what the text says it shows. The article is not finished until every mark other than "supported" is resolved, by a
source or by a cut. The review is kept with the research note.

### 7. Wire it in

The article's address is `/atlas/place/{id}/story` (D3), and it appears there when its file exists. The build reads
the place's record from `{content}/place/{id}.json`, the article from `{content}/feature-article/{id}.json` and the
pictures' records from `{content}/pictures.json` and `{content}/graphics.json`. The route map's dot positions are not in
`{content}/`: they are the JSON the build's feature view reads (step 4). The Atlas index, the search index and the
links of related entries are derived, so nothing else is wired. The mock-up's scripts are not edited.

- One picture record per photo in `{content}/pictures.json`.
- Image files are not committed (`*.jpg` and `*.png` are ignored); a clone needs them fetched again from the records.

## Verification

```bash
make content-check
make web-check
```

Open `/atlas/place/{id}/story` at 1440px and 390px (`npm run dev` in `web/`): no console error, no sideways scroll,
every picture with its credit line. Then count the words, check that no two figures in the text column are adjacent,
and read the article once against UXS-001's acceptance criteria. The scientific review (6a) is part of verification:
when every mark is resolved, `reviewed` holds `{ "on": "<date>", "file": "<review file in {research}>" }`
(ADR-018). Until then a release build gives it no page (ADR-019). No page says whether it was reviewed.

## Troubleshooting

- **A link answers 403.** Some publishers refuse automated checks. Open it by hand, and note it; do not remove it
  from the list.
- **Two place names collide on the map.** The later one is hidden. Shorten the names or drop a place.
- **The mock-up's locator shows the wrong side of the globe.** It picks the side where the route sits nearest the centre; a
  route near an edge on every side needs a new side rendered.
