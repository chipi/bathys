---
name: connecting-content
description: Wire a new or existing Bathys piece (place, species, organization, science article, story, feature article, glossary term) into the rest, so that a reader can reach it and go on from it. Use when asked to "connect this", "we need connectivity", "link the new entries", "nothing points to it", "is this an island", or before calling any new piece done.
---

# connecting-content

Follow `docs/recipes/connecting-content.md`: the link fields table, the script that lists a record's links in and
out, and the list each kind of piece has before it is done.

What goes wrong most:

- **A one-way link taken for two-way.** A story's `follow`, an article's `more` and `terms`, and an entry's
  `see_also` to a science article show on one end only.
- **A link no source supports.** A relation is a claim; its supporting sentence goes in the research note.
- **A relation written from both ends,** which can show twice.
- **A Lens target that is a planned article,** which leaves the term with no note.
- **A link into a stub,** or to a record that does not exist.

Report, for each new piece, the script's output, the links left out for lack of a source, the lines still to add in
other files, and the output of `make content-check`. A gap in the link model is reported, not worked around.
