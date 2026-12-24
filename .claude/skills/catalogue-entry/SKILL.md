---
name: catalogue-entry
description: Add or change an entry in a Bathys Atlas catalogue (a research asset such as a ship or submersible, a mission, an organization, a place, a species) using the one card-and-panel pattern. Use when asked to "add a vessel", "add this ship", "add a mission", "add an organization", "add a place", "add a species", "add these 20 assets", or to start a new catalogue of another kind.
---

# catalogue-entry

Follow `docs/recipes/catalogue-entry.md`; it holds the record skeleton and the checks.

What goes wrong most:

- `org`, when given, must be a key of `ORGS` in `web/mockup/assets-data.js`, or the page renders empty.
- Places and species are derived from the place records: add the record, not a second copy. A species card takes
  figures by their label, so a renamed label drops a row without an error.
- Entries link by id (a mission's `assets`, an asset's `org`); never write the same name in two places.
- A fact not read on a named source means `v: false`; an invented stand-in means `sample: true`. The first release
  refuses an entry that is still marked (owner, 2026-12-24), so verify it before it is called done.
- Ask the owner for a photo before looking elsewhere.

Finish by opening the entry at `?id=<id>` at 1440px and 390px (the panel covers the phone screen) and by reporting
the output of `make mockup-shots`.
