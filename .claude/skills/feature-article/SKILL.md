---
name: feature-article
description: Write or revise an Atlas feature article for Bathys (a migration, a wreck, a reef) in the fixed magazine format. Use when asked to "add an article", "write up the sardine run", "add a migration", "do a feature on X", or to change the article template.
---

# feature-article

Follow `docs/recipes/feature-article.md` step by step; it is the whole procedure. The look is fixed by
`docs/uxs/UXS-001-atlas-feature-article.md`.

The three things most often got wrong:

- **Facts come only from the research note.** A fact with one source is marked single; a page that was not opened
  carries no fact, and a search summary is never a source. Where the brief's premise is wrong, the article says what is right.
- **Inferred is drawn as inferred.** A leg no study tracked is dotted on the map and called inferred in the text.
- **Look at every picture before using it.** Check each photo shows its subject, and each map render is north-up
  with the whole route in frame.

Finish with `python3 scripts/mockup_provenance.py --check-links` and `make mockup-shots`, and report both outputs.
Drawings and silhouettes go through the `house-graphics` skill.
