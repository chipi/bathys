---
name: picking-pictures
description: Choose the hero picture and the gallery for a Bathys catalogue entry or feature article by collecting candidates, scoring each with the owner's local vision model, and recording why. Use when asked to "find a picture for", "pick a hero", "the hero image is weak", "fill the gallery", "re-pick the images", or when adding any entry that needs a photo.
---

# picking-pictures

Follow `docs/recipes/picking-pictures.md`; it holds the score table, the caps and the record fields.

The order that matters:

1. Ask the owner for photographs before any search.
2. Collect six or more licensed candidates where they exist; a picture whose licence is not read is not a candidate.
   One licensed for non-commercial use is a candidate: shown, marked on its credit line and recorded.
3. Score them, one entry at a time, with that entry's name and kind:
   `python3 scripts/score_images.py --subject "<name>" --kind "<kind>" --out scores.json <files>`.
   It needs `BATHYS_VISION_URL` (the owner's local model). Never send pictures to a paid service for scoring.
4. Read the result: the final score from 1 to 5, the model's sentence, and any limit that applied.
5. Look at the top three yourself. The hero is the highest final score at 4 or 5 that shows the thing itself.
6. Gallery: two to five items, the hero included, at most one video, each adding something different.
7. Nothing at the bar: a photograph at 3 of the real thing stays (the recipe's rule, not yet confirmed by the
   owner); at 2 or below, our own drawing or the kind's drawing.
8. Record score, the model's mark, its sentence, the focal point and your reason in `credits.json`; list the
   rejected ones with reasons.

The scale, in one line each (the recipe has examples from our own catalogue for every level):

- 5 outstanding: the subject is the point of the frame, in its element, sharp, striking.
- 4 good: clearly the subject, large and sharp, ordinary view or setting.
- 3 usable: something weakens it (indoors, small, faded, an engraving or drawing).
- 2 weak: something else dominates (a crane, a deck of people, cables).
- 1 unusable: subject absent, or a diagram, logo, map or text.

What goes wrong most:

- Asking a model for a bare score. The prompt asks for facts first, then a mark on the scale with examples, then
  one sentence of explanation. Keep that order if the prompt is changed.
- Adding the facts into a score. The model overstates frame share and quality; facts are limits only.
- Reading many pictures in one request. One picture per request, or the answers get mixed up.
- An organization borrowing the photo of one thing it runs: the model marks it 5. Check records, find its own.
- An upright picture in a wide frame: check the 16:9 crop before choosing.
- The model does not establish identity. What the picture is of comes from its source page.

When the scale or a limit changes, re-score the example pictures named in the recipe's table and confirm they
still land on their level.

Finish by opening the entry at 1440px and 390px and reporting the scores of the hero and gallery.
