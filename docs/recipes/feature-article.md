# Feature article

## Why this exists

An Atlas feature article has a fixed shape (UXS-001). This recipe is the order of work that fills it, so a new
article matches the six that exist and every fact in it has a source.

## Quick reference

| Step | Output | Where it lives |
|---|---|---|
| 1. Research | A note with facts, months, places, datasets, photos, corrections | `docs/research/` |
| 2. Place record | Facts, route, phases, notes, sources | `web/mockup/places-data.js` |
| 3. Photos | The owner's photos first, then house graphics; one credit record each | `web/mockup/img/places/`, `credits.json` |
| 4. Map | A regional render and the projected route points | `web/mockup/data/route-maps.json` |
| 5. Drawing | One sketch brief, then the graphic | `web/mockup/feature.js`, later the house graphics |
| 6. Text | Kicker, title, dek, about 2,000 words of body blocks | `content/feature-article/<id>.json` |
| 6a. Scientific review | A marked-up review, every mark resolved | with the research note |
| 7. Checks | Provenance, links, screenshots | `scripts/mockup_provenance.py`, `make mockup-shots` |

## Steps

### 1. Research

Write the note as `docs/research/YYYY-MM-DD-<subject>.md`, add it to `docs/research/README.md` and to the Research
section of `mkdocs.yml`. Ask for the same fields every time:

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
source is not finished (D11; D-numbers are rows of the
[owner's decisions](../wip/2026-12-24-owner-decisions.md)). Mark every fact: read (the page was opened), snippet (a
search result only), single (one source). A fact measured on
another population or place is labelled as such. A 2,000-word article needs a deep note; the first six needed a
second research pass.

### 2. The place record

One record per subject in `web/mockup/places-data.js`. The same id is the key in `PLACES`, in `ARTICLES`
(`articles-data.js`) and in `SIZES` (`feature.js`, which maps the id to its silhouette and plate). Copy this skeleton:

```js
"<id>": {
  kind: "migration",                    // or "range" for a home range
  name: "…", where: "… to …", route: "<key>",   // <key> names the map and its points
  photo: ["img/places/<key>.jpg", "what it shows", "author · licence"],
  curio: "one curious sentence.", curioNote: "single",   // curioNote only when one source
  facts: [["Label", "value"], …],       // six, for the margin
  size: [18, "verify", "Humpback whale"],        // length in metres; "verify" until it has a source
  months: { 1: "where they are in January", … }, // only months with a published record
  labels: ["Place 0", "Place 1", …],    // one per route point, in the order of the map's points
  pts: [[7, 8, 9], [6, 7], …],          // for each point, the months the subject is there
  segs: [[0, 1], [1, 2, "dash"], …],    // legs to draw; a third value marks the leg inferred (dotted)
  phases: [["Feeding", "#3b8a6b", [1, 2, 3]], …], // three or four; colour and months
  callouts: [[0, "Title", "One sentence.", 10, -4], …], // at most two; the point's index first
  mapLabels: [[24, 45, "South Pacific", "sea"], …],     // x and y in percent of the map picture
  science: ["science.html#migrations", "Why animals migrate"], related: [[url, label], …],
  sources: [["Label", "https://…"], …], data: "what data exist and what may be shown.",
},
```

How the map takes its colours, so the data is never bent to fit it: a leg gets the colour of the phase that holds
a month its two end points share, or else the first month of its far end. A phase whose name contains north, south,
run, return or crossing is drawn as travel, with a pointed band in the calendar. If a leg comes out in the wrong
colour, change the phases or split the route's points; do not change a month the sources give.

A subject that does not migrate is not called a migration. The Southern Resident orcas are a home range.

### 3. Photos

Ask the owner first: "Do you have good photos of this subject?" The owner's own photographs come before any other
picture, and the article waits for the answer. Where the owner has none, fill with house graphics (the house graphics
recipe), and only then with openly licensed photos. A photo licensed for non-commercial use is shown, marked on its
credit line and recorded (D16).

For a photo that is not the owner's, choose it by [Picking pictures](picking-pictures.md): several candidates, each
scored from 1 to 5, the opening photo at 4 or 5. Read the author and the licence from the source's own record, not from a search
result. Save one credit record per file: title, author, licence, source page. Then look at every photo. A caption
baked into the image is cropped off, and a duplicate scene is dropped. If a picture and its description disagree,
reject it. A label on an annotated photo says only what the photo's own description supports.

### 4. The map

The map is a render of our own globe from prototype 01, straight down with north up, with the route's points
projected onto the picture.

1. Start the prototype: in `prototypes/01-explorer/cesium`, `npx --no-install vite --host 127.0.0.1 --strictPort`.
2. Render, from `prototypes/01-explorer`, with one `name:lon:lat` per route point, named by its index:
   `node harness/mockup_globe.cjs 'http://127.0.0.1:5173/?tier=2' <out.png> <lon> <lat> <height in metres> 0:<lon>:<lat> 1:<lon>:<lat> …`
   Centre on the route. Use 12,000,000 m for an ocean-wide route and 1,000,000 to 2,000,000 m for a coast; the page
   frames the route itself.
3. Save the picture as `web/mockup/img/places/map-<key>.jpg` (1600px wide) and copy the printed point positions
   into `web/mockup/data/route-maps.json` under `<key>`: `{ "img": "…", "pos": { "0": [left, top], … } }`.
4. The locator needs the same points on a whole-globe side. Render the side of the globe that holds the route with
   the points named `r_<key>_<index>`, and add them to that side in `web/mockup/data/heroes-views.json`. A route that
   fits no existing side needs a new side; hide its button on the Globe if it has no highlights of its own.
5. Look at the render before using it. A southern view once came out upside down, and a close view once cut the
   route's end off.

### 5. The drawing

One diagram per article, of the mechanism, not of the animal: the cool band the sardines ride, the feast and the
fast. Write its brief as scenes a reader could check against the cited study, then make it with the house graphics
recipe (the ink and wash diagram style). The image holds no text; its labels and note are in its record in
`web/mockup/data/graphics.json` under `sketch-<id>`, and the page sets them. A chart of real numbers stays a chart.

The plate (`plate-<key>`) and the scale silhouette (`<key>`) are made the same way. An article without them still
renders: the margin shows no plate and no scale figure.

### 6. The text

One file, `content/feature-article/<id>.json`, with the place's id: `id`, `kicker`, `title`, `dek`, `hero` (a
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
| `{ "type": "fig", "picture", "caption" }` | A photo, named by its record id in `content/pictures.json`. |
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
- The page's one intro line is "Bathys Atlas · <subject>". That the text is drafted with AI is said in the sources
  block at the foot of the page (ADR-002).

### 6a. Scientific review

A reviewer who did not write the text reads it against the research note and the sources, sentence by sentence, and
marks each claim supported, unsupported, overstated or wrong, with the source line that settles it. The reviewer also
checks numbers and units, that single-source facts are not stated as settled, and that every picture and label shows
what the text says it shows. The article is not finished until every mark other than "supported" is resolved, by a
source or by a cut. The review is kept with the research note.

### 7. Wire it in

In the product the article's address is `/atlas/{kind}/{id}/story` (D3); the mock-up's is `migration.html?id=<id>`.

- `web/mockup/atlas.html`: a card in the Journeys row, and the Migrations count.
- `web/mockup/mockup.js`: a line in the search index.
- `web/mockup/science.html`: a link from the Science article it belongs to; the article's `science` field links back.
- `scripts/mockup_provenance.py`: the counts in the "Route maps" and "Field sketches" descriptions.
- `web/mockup/img/places/credits.json`: one record per photo, keyed by the file name without `.jpg`, with `file`,
  `title`, `author_or_credit`, `licence`, `source_page_url`. A record with no author shows no credit line.
- Image files are not committed (`*.jpg` and `*.png` are ignored); a clone needs them fetched again from the records.

## Verification

```bash
python3 scripts/mockup_provenance.py --check-links
make mockup-shots
```

The first rewrites the lists in `web/mockup/data/` (images, original work, links, sources) and checks that each link
answers; it exits 0 even when a link fails, so read its last lines. The second opens pages on desktop and phone and
reports failed loads, console errors and overflow; it prints PASS whenever the pages loaded, so a clean run is one
that says 0 problems. It opens only the first article: open `migration.html?id=<id>` yourself at 1440px and 390px
and check for console errors and sideways scroll.

Then count the words, check that no two figures in the text column are adjacent, and read the article once against
UXS-001's acceptance criteria. The scientific review (6a) is part of verification.

## Troubleshooting

- **A link answers 403.** Some publishers refuse automated checks. Open it by hand, and note it; do not remove it
  from the list.
- **`make mockup-shots` reports images that did not load, then passes on the next run.** The check's local server
  drops requests on image-heavy pages. Run it again before looking for a broken image.
- **Two place names collide on the map.** The later one is hidden. Shorten the names or drop a place.
- **The locator shows the wrong side of the globe.** It picks the side where the route sits nearest the centre; a
  route near an edge on every side needs a new side rendered.
