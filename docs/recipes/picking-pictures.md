# Picking pictures

## Why this exists

**Where things live.** In the paths here `{content}` is the content folder (`content/` of the content repository, or
`BATHYS_CONTENT_DIR`). A picture or drawing added or changed gets its stored sizes with `make pictures-sizes`, and its
record the file's `sha256` and `bytes` and a `master` or a `no_master` reason; `make content-check` names what is
missing. The content and pictures repositories are private sibling clones beside this one (`make content-pull`);
without them these folders are the made-up sample's (in `sample/`), which holds no real piece, so writing
needs the clones. Commit there with git, then run `make content-push` here.

A card's main picture is the first thing a reader sees, and the first openly licensed picture found is rarely
the best one. The first catalogue entries took the first picture and several were weak: a crane filling the frame
with the submersible small beneath it, a faded snapshot with a city behind the ship, an upright drawing cut off
by a wide frame, an organization wearing the photo of something it runs. This recipe is the flow that replaces
"the first one found": collect several, judge each against the same list, pick the hero, fill a small gallery,
and write down why. It applies to every catalogue entry and to the photographs in a feature article.

Rights come first and are a separate question: a picture that fails the licence check is never a candidate. A
picture licensed for non-commercial use is a candidate: it is shown, marked on its credit line and recorded, so that
all can be removed in one pass if Bathys ever takes money (D16, "Shown, marked, each recorded"). Whether a picture
whose licence also forbids cropping is shown, and whether non-commercial videos are, is open (O70). D-numbers label
the owner's decisions, O-numbers the open questions.

Which licences pass, and what each asks, is in [Licences we accept](#licences-we-accept).

## Licences we accept

The open licences below are accepted (D280). The image's own page is read every time: a licence named for a site, a
collection or an account says nothing certain about one picture. The record keeps the licence line as the page
states it, the author, the page address and the day it was read.

Every row that asks attribution needs the author or provider and the licence name on the credit line, the licence's
address in `licence_url`, and a note of any change (`resized`, `cropped`).

| `licence_id` | Display name | The credit line also carries | Conditions |
|---|---|---|---|
| `PD` | Public domain | the author or agency | none from copyright; no suggestion of endorsement |
| `CC0-1.0` | CC0 1.0 | the author | none |
| `CC-BY-2.0` to `CC-BY-4.0` | CC BY, with its version | attribution | versions before 4.0 also ask the title |
| `CC-BY-SA-2.0` to `CC-BY-SA-4.0` | CC BY-SA, with its version | attribution | a resized or cropped copy stays under the same licence |
| `CC-BY-NC-2.0` to `CC-BY-NC-4.0` | CC BY-NC, with its version | attribution | non-commercial use only; marked and recorded (D16) |
| `CC-BY-NC-SA-2.0` to `CC-BY-NC-SA-4.0` | CC BY-NC-SA, with its version | attribution | both of the two rows above |
| `CC-BY-ND-4.0`, `CC-BY-NC-ND-4.0` | CC BY-ND, CC BY-NC-ND | attribution | resized only, never cropped or marked up; whether it is shown at all is open (O70) |
| `CC-BY-3.0-IGO`, `CC-BY-SA-3.0-IGO` | CC BY IGO, CC BY-SA IGO 3.0 | attribution | as CC BY and CC BY-SA |
| `LO-1.0`, `LO-2.0` | Licence Ouverte 1.0, 2.0 | the provider and the date the picture was last updated | a link to the source may carry the attribution; no official status implied |
| `OGL-UK-3.0` | Open Government Licence v3.0 | the provider's statement, or "Contains public sector information licensed under the Open Government Licence v3.0." | excludes logos, crests, personal data and third-party rights; Crown copyright outside this licence is not covered |
| `OGL-CA-2.0` | Open Government Licence – Canada | the provider's statement, or "Contains information licensed under the Open Government Licence – Canada." | excludes logos, official symbols and third-party rights |
| `DL-DE-BY-2.0` | dl-de/by-2-0 | the provider, `dl-de/by-2-0` and the dataset's address, as far as the provider gives them | changes are marked |
| `DL-DE-ZERO-2.0` | dl-de/zero-2-0 | the provider | none |
| `IODL-2.0` | Italian Open Data License 2.0 | the source and the licensor | no official status implied |
| `NLOD-2.0` | Norwegian Licence for Open Government Data | the licensor's statement, or "Contains data under the Norwegian licence for Open Government data (NLOD) distributed by [licensor]." | changes are marked; excludes personal data and third-party rights |
| `PDDL-1.0` | ODC Public Domain Dedication and Licence | the source | none; read whether it covers the pictures or only the database |
| `ODC-BY-1.0` | ODC Attribution License | attribution | covers database rights; each picture's own copyright is read separately |
| `Copernicus-Sentinel` | Copernicus Sentinel data legal notice | "Copernicus Sentinel data [year]", or "Contains modified Copernicus Sentinel data [year]" | Sentinel data and service information only |
| `GFDL-1.2`, `GFDL-1.3` | GNU Free Documentation License | attribution | the site serves a copy of the whole licence; until it does, only a file that also offers a CC licence is used, under that one |
| `FAL-1.3` | Free Art License | the authors and where the original is | the licence is attached or its address given; changes are marked; a changed copy stays under it |

Two statements are not licences and are judged picture by picture. "No known copyright restrictions" (Flickr
Commons) is an institution's finding, given without warranty. The Public Domain Mark labels a work someone believes
free of copyright; it grants nothing. A picture that passes on either is recorded as `PD`, with the statement quoted
in `licence`.

A work of a United States federal employee is public domain. On an agency's own site, a picture credited to a
partner or a contractor is not public domain by that fact alone; the page's own credit and terms apply. NASA content
is credited to NASA, without its insignia and without implying endorsement. ESA and EUMETSAT pictures pass only where
the picture's own page names an open licence.

### Wikimedia Commons

A picture on Commons is accepted under the licence its file page states, with the credit that page gives (D282).
Bathys does not investigate how the file came to be there. It reads the file page and records the licence line, the
author, the page address and the day; it honours the licence's conditions; it does not use a file that the page marks
as nominated for deletion, as lacking permission or source, or as disputed; and it takes the picture down when
Commons deletes the file. Where a file offers several licences, one is chosen and recorded.

### Not accepted

- "All rights reserved", or terms that allow personal use only, on the site the picture is taken from. This does not
  apply to a picture taken from Commons.
- A licence that forbids a change the picture needs: a picture under an `ND` licence that must be cropped or marked up.
- A page that names no licence and no terms that allow our use.

### Frames an agency has published

Much of the deep sea has no picture but what a vehicle's camera recorded. Such a frame is used when the agency or
institute that made the dive has itself published it as a picture, on its own site or in its own picture gallery,
under a licence above, and the file is large enough (step 1). The picture's own page is the source: it shows a still
picture with its credit and terms. The record names that page like any other.

A frame we would take from a video ourselves is never used: no screenshot of a player, no frame exported from a
downloaded file or a stream, whatever the video's licence. A video's poster image and a thumbnail of a clip are not
published pictures either. The owner decided this.

### Removal pass

The records of pictures taken from Commons are checked against Commons from time to time: the file page still exists
and its licence is unchanged. A picture whose file is gone is removed. A script can do this from `source_page_url`.
The non-commercial pictures have their own pass (D16).

## The owner's own photographs

All rights are reserved by the photographer. Bathys shows these photographs with the photographer's permission,
which is for Bathys only: ask the photographer before you reuse one (D202). No open licence covers them, neither
Bathys's for its text nor the one for its drawings.

A record of one carries `own: true`, a credit that opens with `Photo ©`, `licence: "All rights reserved"`,
`licence_id: "all-rights-reserved"` and no `licence_url`. `make content-check` fails on any other licence for such
a record, and on these two values for a picture by others. The pages add "shown with the photographer's
permission" to every credit line; the record does not repeat it. A photograph file is not committed.

## What a page opens with

A page and its card open on a good photograph: the owner's own first; if there is none, another good photograph;
only where no good photograph is found, our drawing (D200). Good is a final score of 4 or 5, or a 3 of the real
thing (step 5). The owner's own photograph at that bar leads, ahead of a higher score by others. On an entry with no
`pic`, the first id of its `gallery` is the opening picture; a place's opening picture is its `pic`. A species' plate
that no longer opens its page stays in the gallery and in its feature article. A science article opens by the same
order; where it explains an idea that no photograph shows, that order ends at our drawing, and an explainer of an idea
stays a drawing ([Science article](science-article.md)). The other recipes point here and do not restate the order.

## Quick reference

| Rule | Value |
|---|---|
| Ask the owner for photos | first, before any search |
| Candidates per entry | six or more where they exist, from more than one source |
| Scale | 1 to 5, each level with a description and examples |
| Bar for a hero | a final score of 4 or 5; a photograph at 3 of the real thing stays (step 5) |
| Hero | the owner's own at the bar; else the highest score among pictures that show the thing itself |
| Gallery | two or three items at least, five at most, the hero included; one may be a video |
| Nothing reaches the bar | a photograph at 3 of the real thing stays; at 2 or below, our drawing of the thing or of its kind |
| Scoring | a local vision model; no paid service |
| Record | score and reason beside the credit; rejected pictures with the reason |

## Steps

### 1. Ask, then collect

Ask the owner whether they have photographs of the subject. Then search: the operator's own media pages, public
agencies, Wikimedia Commons. Keep every candidate whose licence is read and allows our use, with its author,
licence and page address. Download each into a folder outside the repository. A candidate under 600 pixels on its
short side stays out; the size is the original's, not the preview's.

A source's search is often refused when it is busy. The categories of a picture already in use are a steadier
way in: list the files of each category the current picture belongs to.

### 2. Score each candidate

```bash
python3 scripts/score_images.py --subject "Alvin" --kind "crewed submersible" --out scores.json candidates/*.jpg
```

The script sends each picture to a local vision model and prints one line per picture, best first. The endpoint
is set in the environment (`BATHYS_VISION_URL`, and `BATHYS_VISION_KEY` or `BATHYS_VISION_KEY_CMD`); it is the
owner's own model and nothing is sent to a paid service.

The prompt works in two parts, in this order.

**Facts first.** The model states what is in the frame before it judges: the medium (photo, engraving, drawing,
render, diagram); one sentence on what the picture shows; the role of the subject (main, shares the frame,
minor, absent); the largest competing thing; the share of the frame the subject covers; the setting (in its
element, launch or recovery, docked, indoors); technical quality and impact from 1 to 5; whether the subject
survives a 16:9 crop; and the focal point.

**Then one mark from 1 to 5 with a one-sentence explanation.** Every level of the scale has a description and
examples in the prompt, and the model is told that most pictures are a 3 and a 5 is rare.

| Score | Meaning | In the prompt | From our own catalogue |
|---|---|---|---|
| 5 | Outstanding. The subject is the whole point of the frame, in its element, sharp and striking | A submersible lit against dark water, filling half the frame; a research ship under way, close, in good light | Alvin under water; Nautile with a diver beside it; Jason breaking the surface in spray |
| 4 | Good. Clearly the subject, large and sharp, in an ordinary view or setting | A ship alongside a quay, filling the frame, in clear light | Falkor (too) at the quay; Trieste on its crane, black and white; Aquarius on the seabed in blue haze |
| 3 | Usable. Recognisable, but something weakens it | A submersible in a workshop; a ship small on the horizon; an 1870s engraving of a ship | Shinkai 6500 in its hall; the engraving of HMS Challenger; Calypso, faded, with a city behind her |
| 2 | Weak. Something else dominates and the subject is secondary | A crane with a small vehicle hanging from it; a deck full of people; cables with part of an instrument | The diving saucer under an orange crane; Deep Discoverer under its crane; RV Lulu, where the deck crew and Alvin fill the frame |
| 1 | Unusable. The subject is absent or not recognisable, or it is a diagram, a logo, a map or text | | none in the first fifty |

The explanation names what helps and what weakens the picture, in the model's words: "The vehicle is clearly
visible and sharp, but the large crane dominates the frame and occupies more space than the subject."

**Limits.** The script lowers the mark where the facts require it, and prints the limit that applied:

| Fact | Final score at most |
|---|---|
| The subject is absent, or the picture is a diagram | 1 |
| The subject is a minor part of the frame, or covers under a tenth of it | 2 |
| The subject shares the frame with something as prominent | 3 |
| Indoors: a hall, a workshop, a museum | 3 |
| An engraving, a drawing or a render | 3 |
| Low technical quality (2 or less) | 3 |
| Under 600 pixels on the short side | 3 |
| Part of the subject is lost in a wide crop | 4 |

The score is evidence. A person looks at the top three before choosing, and overrules the model when it is
wrong; the override and its reason go in the record.

#### What the first fifty pictures taught

The scale was worked out on the fifty hero pictures the catalogue had on 24 December 2026.

- **A bare mark from 1 to 10 is useless.** Asked only for a score, the local model gave 9 or 10 to 28 of 50
  pictures, and gave the same picture 6, 7 and 8 on three cards.
- **Facts before the mark, and a scale with examples, fix that.** With this prompt the fifty spread as 5 at
  score 5, 21 at 4, 19 at 3 and 5 at 2.
- **Do not add the facts up into a score.** A first version did. The local model overstates the share of the
  frame (0.6 where a second model said 0.4) and the quality, so the sum came out about a point high. The
  model's own anchored mark is steadier; the facts serve as limits.
- **A second model agrees.** A small general model given the same prompt, one picture at a time, gave the same
  final score on 16 of 26 pictures and within one point on 25. The one wide gap was an instrument on a deck
  beside a coil of rope: 4 from the local model, 2 from the other. A person decides those.
- **A model that reads many pictures in one sitting mixes them up.** The first comparison had one agent read 25
  pictures and then answer; some answers described the wrong picture. Score one picture per request.
- **The model does not see a borrowed picture.** An organization wearing the photograph of one thing it runs
  scored 5. That rule is checked by comparing records, not by the model.

### 3. Pick the hero

The order is [What a page opens with](#what-a-page-opens-with). Among pictures by others the hero is the highest final
score, at 4 or 5, that shows the thing itself: the ship, the vehicle, the habitat, the place of the expedition. It is not a press event, a building, a model in a museum or a portrait of
a person. For a mission, the hero shows the mission's own moment or its main machine at that time. For an
organization, the hero is its own: its building, its fleet together, its people at work. An organization never
borrows the hero of one thing it runs, because two cards then look the same.

A drawing, an engraving or a render scores 3 at most, below the bar on purpose. It is the hero only when the
thing no longer exists, was never photographed under a free licence or is not built yet, or when every photograph
found is at 2 or below (step 5); the caption says which, and the record says no photograph reached the bar.

**A mark baked into the picture** (a name, a caption, a logo in a corner) is cropped off where the licence allows a
changed copy and the crop keeps the whole subject. The licences with `ND` in their id forbid changes, so such a
picture is not a hero and another is chosen. A cropped picture keeps the author's name from the mark on its credit
line, says `cropped` after the licence name in `licence`, and takes the `sha256` of the cropped file; `why` says what
was cut. The original stays on its source page.

### 4. Fill the gallery

Two or three items at least, five at most, the hero included. Each item adds something the others do not: in
use, a detail, the inside, on its support ship, then and now. Two views of the same angle count as one. At most
one item is a video, chosen by hand, on a research asset or a mission: `videos`, with `title` as the channel writes it, `credit`
(the channel), `licence` as read on its page, `source` (the https address of the page), and `date` and `length_s`
where the page gives them. Its tile is a link to that page: nothing of the video is copied, and no still or
thumbnail of it is ever used. The tile shows the entry's own picture, or the picture of ours that `poster` names (a
drawing, or a photograph of our own). An entry with one good picture has a gallery of one; the gap
is noted for the owner's photographs, not filled with weak pictures.

A place names its opening picture in `pic` and the rest, four at most, in `gallery`, which does not name the `pic`
again. An asset's and a species' further pictures are their `gallery`. Each item shows its own record's caption and
credit.

### 5. When nothing reaches the bar

A photograph at 3 that shows the real thing (in a museum, in a hall) stays as the hero, and the entry is listed
for the owner's photographs. At 2 or below, where the thing is not the subject of any picture found, use our own
drawing of the thing, made by the [house graphics](house-graphics.md) recipe and checked against
references, or the stand-in drawing of its kind. A weak photograph is not better than a good drawing. The entry
keeps a note of what was looked for, so the search is not repeated blind.

The owner decided this (D28; [ADR-007](../adr/ADR-007-how-a-picture-is-chosen.md)): our drawing replaces a
photograph only at 2 or below, or when there is none.

### 6. Record the choice

In `{content}/pictures.json`, keyed by picture id, beside the credit of each picture in use: `score` (the final score),
`model_score`, `subject` (the model's sentence), `focal` (two numbers from 0 to 1), `picked` and `why` (one line, the
person's). Rejected candidates go in `rejected`, a list on the entry's hero record: the page address, the score and the
reason. A picture the owner flags as bad goes there too, with the owner's reason, and stays out. A record also carries
`licence_id`, `licence_url` where the licence asks attribution, `sha256` for a picture by others and `own: true` for
ours; the shape is `schema/pictures.schema.json`.

A picture licensed for non-commercial use keeps that licence in `licence`, which the page prints on the credit line,
and its record is the list the removal pass reads (D16). The fields for it are `licence_id` and, where the basis is a
decision and not the licence id, `non_commercial` or `no_derivatives` (TA §contracts/curated-files).

The focal point sets the crop: the page positions the picture so that point stays in view at 16:9, 4:3 and 1:1.

**A render of ours that shows others' data** is a picture record, not a drawing record: it is ours in the making
(`own: true`, an empty `source_page_url`) and not ours to license as a whole. Its `author_or_credit` names every
provider whose work is in it, `licence_id` is `providers-terms`, `licence` says in words that it is shown with those
credits and is not under CC BY 4.0 as a whole, and `caption` says the day of the data. `/credits` and the Colophon
list such records apart from our drawings. Home's picture of the Globe is one; it is made again with
`node web/scripts/globe-still.mjs --day YYYY-MM-DD --out FILE` against a running site, with the
record's own file in `{pictures}` (`--view`, `--size` and `--url` are optional), then `make pictures-sizes` and the new `sha256`, `bytes` and day in
the record.

## Verification

- Every entry's hero has a final score of 4 or 5, or is a photograph at 3 of the real thing on an entry listed for
  the owner's photographs, or is a drawing with a caption that says why.
- Every picture licensed for non-commercial use shows that licence on its credit line.
- No two cards in one catalogue show the same hero.
- Every gallery has at most five items and at most one video.
- Open the entry at 1440 and 390 pixels wide: the subject is inside the frame in the hero, the card and the
  thumbnail.
- `make content-check` passes, and `make release-check` names no licence field of the picture.
- After `make web-check`, `/credits` lists the picture with its author, licence and the pages that use it.

## Troubleshooting

- **A strong picture comes back at 3 with "under 600 px".** The size limit was applied to a small preview.
  Score with the original's width and height.
- **The model marks everything 4 or 5.** Read its factual answers; the limits exist for this. If a class of
  weak picture still passes, add an example to the scale or a limit in `scripts/score_images.py`, re-score the
  example pictures in the table above, and say so in the commit.
- **Two cards give the same picture different marks.** The subject text differs. Score a picture for the entry
  it is a candidate for, with that entry's name and kind.
- **The model misnames the subject.** It judges the picture, not the identity: a ship is a ship. Identity comes
  from the source page, never from the model.
- **The best picture by others is all rights reserved.** It is not a candidate. Note it for the owner's permission round.
- **`BATHYS_VISION_URL is not set`.** The local model's address is not in the environment. Without the model,
  mark by eye against the scale above and record `model_score` as empty.
