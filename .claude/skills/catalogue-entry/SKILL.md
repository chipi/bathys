---
name: catalogue-entry
description: Add or change an entry in a Bathys Atlas catalogue (a research asset such as a ship or submersible, a mission, an organization, a place, a species) using the one card-and-panel pattern. Use when asked to "add a vessel", "add this ship", "add a mission", "add an organization", "add a place", "add a species", "add these 20 assets", or to start a new catalogue of another kind.
---

# catalogue-entry

Follow `docs/recipes/catalogue-entry.md`; it holds the record skeleton and the checks.

**Where things live.** In the paths here `{mockup}` is the mock-up (`web/mockup/` of the content repository, or
`BATHYS_MOCKUP_DIR`).

What goes wrong most:

- `org`, when given, must be a key of `ORGS` in `{mockup}/assets-data.js`, or the page renders empty.
- Every operator has an entry in `{mockup}/orgs-data.js`, a person and a partnership included: add it in the same
  change as the record that names it. Record the day you checked the sources in `checked`.
- Places and species are derived from the place records: add the record, not a second copy. A species card takes
  figures by their label, so a renamed label drops a row without an error.
- Entries link by id (a mission's `assets`, an asset's `org`); never write the same name in two places.
- Every fact has a source; one of any kind is enough, a primary source preferred. An entry with an unsourced fact is
  not finished (the product's build fails on it): it carries `v: false`, or `sample: true` for an invented stand-in.
- `today`, `records` and `timeline` are filled from data in the product; a new entry writes none of them. There is no
  error-report link.
- An entry a Globe highlight opens needs its lines in `HEROES` and `ENTRY` in `{mockup}/heroes.js` and a pin in
  `{mockup}/data/heroes-views.json`.
- Ask the owner for a photo before looking elsewhere. What the entry opens with is stated in
  `docs/recipes/picking-pictures.md`, "What a page opens with".

Finish by opening the entry at `?id=<id>` at 1440px and 390px (the panel covers the phone screen) and by reporting
the output of `make mockup-shots`.
