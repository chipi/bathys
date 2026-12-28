# House graphics

## Why this exists

**Where things live.** In the paths here `{content}` is the content folder (`content/` of the content repository, or
`BATHYS_CONTENT_DIR`) and `{mockup}` is the mock-up (`web/mockup/` of the content repository, or `BATHYS_MOCKUP_DIR`).
A picture or drawing added or changed gets its stored sizes with `make pictures-sizes`, and its record the file's
`sha256` and `bytes` and a `master` or a `no_master` reason; `make content-check` names what is missing. The content
and pictures repositories are private sibling clones beside this one (`make content-pull`); without them these folders
are the made-up sample's (in `sample/`), which holds no real piece, so writing needs the clones. Commit
there with git, then run `make content-push` here.

Bathys draws its own illustrations: the animals, the scale figures, later the cutaways. They are made with an image
model (Higgsfield) from a written brief, in a small set of fixed styles, so that a page made next year matches a page
made today. An illustration of an animal is a claim about that animal, so each one is checked before it is used.

## Quick reference

| Style | Use | Status |
|---|---|---|
| Flat silhouette | Small figures that show size: the "to scale" row | Chosen (owner, 2026-12-24) |
| Ink and wash | Large explanatory plates | Chosen (owner, 2026-12-24) |
| Gouache | Not used | Set aside (owner, 2026-12-24): its colour changes with each animal, so plates do not read as a set |
| Ink and wash diagram | A scene that explains a mechanism, one or two panels, labels set by the page | First one made (owner asked, 2026-12-24) |
| Blueprint | Story drawings of machines and dives: pale cyan and white line with a soft wash on deep navy, like a 1960 engineering diagram | Liked by the owner in a first test (2026-12-24) |
| Logbook | Story drawings of historical voyages: graphite and sepia ink with a light indigo and ochre wash on aged paper | Liked by the owner in a first test (2026-12-24) |
| Luminous cross-section | The opening picture of a science article: glowing painted cross-sections on a deep navy ground | Chosen (owner, 2026-12-25) |
| Encyclopedia cutaway | An explainer in a science article that carries numbered marks: a realistic painted block on cream paper | Chosen (owner, 2026-12-25) |
| Engraving | Not used | Set aside (owner, 2026-12-24) |

All styles share one ground: flat cream paper `#f4efe4`, no text, no labels, no border, no shadow, no water. Labels
and scale are added by the page, never by the model.

The owner's own photographs come first. A house graphic is made where the owner has no photo of the subject, and
for things a camera cannot show.

## Steps

### 1. Write the brief

One subject per image. A brief has four parts, in this order:

1. **Subject and view.** Common name, scientific name, "single adult", the view ("exact side profile, swimming
   left"), "whole animal in frame with clear margin".
2. **Style.** One of the style sentences below, unchanged.
3. **Anatomy.** The features that tell this species from its neighbours, read from a field guide or a species page:
   fin shapes and positions, proportions, markings.
4. **Ground.** The shared ground sentence.

Style sentences:

- **Flat silhouette:** "Elegant flat silhouette. One solid dark slate colour (#2b3440) with only two or three subtle
  tonal shapes, crisp clean vector-like edges, like the scale silhouettes in a science magazine infographic."
- **Ink and wash:** "Fine dark ink line drawing with a restrained two-colour wash: deep ocean blue-grey for the body
  and a soft pale teal for highlights, in the manner of a modern editorial natural-history plate."
- **Blueprint:** "A technical expedition illustration in the style of a mid-century engineering cutaway and naval
  blueprint: fine white and pale cyan ink lines with soft cyan wash shading on a deep navy-blue ground, precise and
  calm, like a diagram from a 1960 science magazine." Its ground is navy, not cream: it sits on the dark catalogue
  panel.
- **Logbook:** "An expedition logbook illustration: loose confident graphite pencil and sepia ink sketch with a light
  wash of indigo and warm ochre on aged cream paper, like a field drawing made by a ship's artist, with visible
  pencil construction lines."
- **Gouache:** "Scientific field-guide illustration. Delicate gouache and watercolour over pencil, muted natural
  colours."

Ground sentence: "Plain flat cream paper background (#f4efe4). No text, no labels, no border, no cast shadow, no
water."

### 2. Quote, then generate

Ask for the cost of the whole batch before submitting it. The first runs cost under one credit an image at 16:9.
Submit independent subjects as one batch and keep each job's id.

**Correcting a drawing** (D117). A drawing with a fault is corrected from the existing one, not drawn afresh: give the
model that drawing and an instruction that names one fault and nothing else ("the peak on the back reads as a fin").
One fault to an instruction. Check the result against the reference as a new drawing, keep the earlier file, set the
record's new `aspect` and `date`, say in `modifications` what was corrected, and add the instruction and its check note
to the making record.

### 3. Check against a reference

Put the result beside a photograph or a field-guide plate of the species and check, feature by feature, what the
brief's anatomy part lists. Reject and regenerate on any miss. From the first runs:

- A sardine came back with a shark's dorsal fin. Rejected; a brief that names the family, counts the fins and says
  what the fish is not gave a usable one.
- A hammerhead in exact side profile hides the hammer and reads as any shark. A side view with the head turned
  slightly toward the viewer works; a view from above came back with the dorsal fin drawn sideways and was rejected.
- Both plate styles drew the hammerhead with fins near the tail that still need counting against a reference.
- Whale flukes are often turned to face the viewer. In a true profile the fluke is a thin line; decide per figure
  whether the turned fluke is acceptable and say so in the record.

A picture that has not passed this check is a placeholder and is marked as one.

### 4. Record how it was made

One record per image, in two places under the same graphic id (D12, "Strip from the served file, keep in the
runbook"; D49, the brief and the check note stay in the repository beside this recipe and not on the site; the shapes
are in TA §contracts/curated-files and RFC-007):

| Where | Served to readers | Holds |
|---|---|---|
| `{content}/graphics.json` | Yes | `file`, `aspect`, `style`, `tool` (the words "image model"), `date`, `modifications`, `reference` (file, and url and licence where there are any), and where the drawing needs them `name`, `sci`, `look`, `labels`, `note`, `length_m`, `focal`, `no_free_area` |
| `docs/recipes/house-graphics-records.json` of the content repository | No | `model`, `job_id`, `prompt` (the full brief), `check` (the check note), `checked_by` |

The served file names no model, tool product or job, and carries no brief and no check note. A new drawing gets both
records. The served shape is `schema/graphics.schema.json`, which takes no brief and no check note. A label
is `[title, text]`; a position `[x, y, …]` in percent is allowed and no release asks for one, since the page shows a
label as a titled line above the drawing (D113). The mock-up's `{mockup}/data/graphics.json` is not the record any
more. D-numbers label the
owner's decisions.

What the reader sees (owner, 2026-12-24;
[ADR-008](../adr/ADR-008-house-illustration-styles.md)): a page never says an illustration is generated and never
names the tool. A caption says "Bathys illustration" and what it was checked against. "Generated" is said on the
Colophon, the page for our own work, once per section: that the illustrations are generated from written briefs and
checked against references (D49), without naming a product. No brief is printed.

Where a drawing opens a feature article, its record carries both texts: `name` is the text alternative, what is in the
picture, and `note` is the caption the reader sees. A science article and a story keep both in the article's `hero`
(`alt`, `caption`). The page adds "Bathys illustration" to a drawing's caption unless the caption names it already, so
it is never written twice.

A drawing may be an Atlas entry's picture: the entry names its record in `pic`, or a species in `gallery`. A card and
every list of entries that shows it prints "Bathys illustration · CC BY 4.0" by the picture, so that it is not taken
for a photograph. The entry's panel prints the record's `note` under the picture as its caption, then the same line, or
the licence alone where the note already says "Bathys illustration". A drawing with no `note` has only the line. The
species plates view shows plates without it: a plate on its paper is plainly a drawing. A card crops at 16:10, so look
at the card before reusing a feature opener, and leave its `focal` as the opener needs it.

A drawing that a page crops (a feature opener on a phone, the 21:9 opener of a science article, a card) may record
`focal`, `[x, y]` as fractions of its sides, the point that stays in view, as a photograph does. Choose it by looking
at the picture and at the page at 1440 and 390 wide.

A feature opener lays a drawing's title over the lower corner away from `focal` from 1400px up, and a photograph's
from 600px up; below that the title stands under the picture. Where the subject fills the
frame and no corner is free, set `no_free_area` to `true`: the title then stands under the picture. A photograph's
record takes the same field.

### 5. Place it

A checked drawing is placed by one command, which makes the served file, keeps the raw file as its master, writes
both records and makes the stored sizes:

```bash
make drawing-place RAW=<generated file> ID=<id> TO=img/science/<name>.jpg FIELDS=<fields.json> DRY_RUN=1
```

`DRY_RUN=1` prints what it does and writes nothing; leave it out to place. `FIELDS` is one JSON object, kept
outside this repository: `prompt`, `model`, `job_id`, `check`, `checked_by`, `modifications`, `style`, `date` and
`reference` (`file`, `url`, `licence`), with `aspect`, `name`, `sci`, `look`, `note`, `labels` and `length_m` where
the drawing has them, and `focal`. A served `.jpg` is the raw picture as JPEG at quality 88, not resized; a served `.png` is the
raw PNG as it is, so a cut-out ground is cut before placing. The command refuses an id or a path that exists, an
empty reference or check, and the sample. It edits no article and commits nothing: the `hero`, or a figure's
`picture` and marks, stay an edit by hand.

The page scales a silhouette to its length on the ruler and adds the name and the number. A plate sits in a wide
figure with a caption and its record.

## Verification

- `{content}/graphics.json` has a record with no brief, check note, model, product name or job id, and
  `make content-check` passes.
- `docs/recipes/house-graphics-records.json` of the content repository has the model, job id, brief, check note and checker under the same graphic
  id.
- The reference check is written down, with the reference named.
- The image has the cream ground and no text in it.
- The figure reads at phone width.

## Troubleshooting

- **"Daily generation limit" on submission.** The account's plan sets a daily cap that is separate from credits.
  Wait for the reset or change the plan; do not resubmit in a loop. Jobs accepted before the refusal still run.
- **The ground is not flat cream.** Say the hex value and "plain flat"; a paper texture creeps in otherwise. A
  texture that remains is removed when the image is cut out.
- **The model adds a label or a signature.** Regenerate. Do not paint it out.
- **Two images of one set differ in colour.** Use the style sentence unchanged, with the hex value in it.
