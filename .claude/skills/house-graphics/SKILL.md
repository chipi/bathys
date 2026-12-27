---
name: house-graphics
description: Make a Bathys illustration (an animal plate, a scale silhouette, a cutaway) in the house style with Higgsfield, check it against a reference and record how it was made. Use when asked to "make a graphic", "draw the whale", "generate the silhouettes", "redo the sketch in our style", or to change the house style.
---

# house-graphics

Follow `docs/recipes/house-graphics.md`; it holds the style sentences, the ground sentence and the record to keep.

**Where things live.** In the paths here `{mockup}` is the mock-up (`web/mockup/` of the content repository, or
`BATHYS_MOCKUP_DIR`).

In short:

1. Write the brief in four parts: subject and view, the style sentence unchanged, the anatomy that tells the species
   apart, the ground sentence.
2. Quote the batch's cost and tell the owner before generating. Generation spends the owner's credits.
3. Check each result against a named photograph or field-guide plate, feature by feature. A miss is regenerated,
   not retouched. An unchecked image is a placeholder and is marked as one.
4. Record it twice under one graphic id: date and reference in `{mockup}/data/graphics.json`, which the site
   serves and which holds no brief, check note, model, product or job; `prompt`, `check`, `checked_by`, `model` and `job_id` in
   `docs/recipes/house-graphics-records.json` of the content repository. No brief is printed on the site.

5. Place a checked drawing with `make drawing-place RAW=… ID=… TO=img/… FIELDS=… DRY_RUN=1`, then without
   `DRY_RUN` (the recipe's "Place it" names the fields). It writes the served file, the master, both records and the
   sizes; the article's `hero` or fig is edited by hand, and nothing is committed.

A refusal such as a daily limit is reported with its exact text; it is not retried in a loop.
