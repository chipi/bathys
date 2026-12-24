# Feature article

## Why this exists

An Atlas feature article has a fixed shape (UXS-001). This recipe is the order of work that fills it, so a new
article matches the six that exist and every fact in it has a source.

## Quick reference

| Step | Output | Where it lives in the mock-up |
|---|---|---|
| 1. Research | A note with facts, months, places, datasets, photos, corrections | `docs/research/` |
| 2. Place record | Facts, route, phases, notes, sources | `web/mockup/places-data.js` |
| 3. Photos | The owner's photos first, then house graphics; one credit record each | `web/mockup/img/places/`, `credits.json` |
| 4. Map | A regional render and the projected route points | `web/mockup/data/route-maps.json` |
| 5. Drawing | One sketch brief, then the graphic | `web/mockup/feature.js`, later the house graphics |
| 6. Text | Kicker, title, dek, about 2,000 words of body blocks | `web/mockup/articles-data.js` |
| 6a. Scientific review | A marked-up review, every mark resolved | with the research note |
| 7. Checks | Provenance, links, screenshots | `scripts/mockup_provenance.py`, `make mockup-shots` |

## Steps

### 1. Research

Ask for the same fields every time:

- What happens, in four to six sentences, with a source for each number.
- Where the animals or events are, month by month.
- Five to twelve places with coordinates, each tied to the source that names it. Mark a place as interpolated when
  no source names it.
- Why it happens, with sources.
- Datasets that exist, with the licence as stated and whether it allows display.
- Openly licensed photos: public domain, CC0, CC BY or CC BY-SA only.
- Corrections to the brief. The premise is often partly wrong; say what is right.

Mark a fact with one source as single, and a fact read from a search summary as unread. Do not print either as
settled.

### 2. The place record

One record per subject: kind, name, where, a one-line curiosity, six facts for the fact band, the science link, the
data note and the sources. For a route:

- `pts`: for each place, the months the subject is there.
- `segs`: pairs of places to join. A third value marks the leg as inferred; it is drawn dotted.
- `phases`: three or four named parts of the year, each with a colour and its months. A phase that is travel has a
  verb or a direction in its name.
- `callouts`: at most two numbered notes, each a short title and one sentence.
- `mapLabels`: two or three sea and land names.

A subject that does not migrate is not called a migration. The Southern Resident orcas are a home range.

### 3. Photos

Ask the owner first: "Do you have good photos of this subject?" The owner's own photographs come before any other
picture, and the article waits for the answer. Where the owner has none, fill with house graphics (the house graphics
recipe), and only then with openly licensed photos.

For a photo that is not the owner's, read the author and the licence from the source's own record, not from a search
result. Save one credit record per file: title, author, licence, source page. Then look at every photo. A caption
baked into the image is cropped off, and a duplicate scene is dropped. If a picture and its description disagree,
reject it. A label on an annotated photo says only what the photo's own description supports.

### 4. The map

Render the region on our globe, straight down with north up, with the route's places projected onto the frame. Pick
the height so the route fills about two thirds of the frame. Look at the render before using it: a southern view once
came out upside down, and a close view once cut the route's end off.

### 5. The drawing

One drawing per article, of the mechanism, not of the animal: the cool band the sardines ride, the bloom the whales
follow. Write its brief as a sentence a reader could check against the cited study. The house graphics recipe makes
the finished picture.

### 6. The text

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

Add the article to the Atlas journeys row, to search, and to the Science article it belongs to. Link the Science
article back.

## Verification

```bash
python3 scripts/mockup_provenance.py --check-links
make mockup-shots
```

The first lists every image, drawing and link and checks that each link answers. The second opens every page on
desktop and phone and reports failed loads, console errors and overflow. Then read the article once against
UXS-001's acceptance criteria.

## Troubleshooting

- **A link answers 403.** Some publishers refuse automated checks. Open it by hand, and note it; do not remove it
  from the list.
- **`make mockup-shots` reports images that did not load, then passes on the next run.** The check's local server
  drops requests on image-heavy pages. Run it again before looking for a broken image.
- **Two place names collide on the map.** The later one is hidden. Shorten the names or drop a place.
- **The locator shows the wrong side of the globe.** It picks the side where the route sits nearest the centre; a
  route near an edge on every side needs a new side rendered.
