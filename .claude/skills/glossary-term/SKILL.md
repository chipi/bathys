---
name: glossary-term
description: Write or change a Bathys glossary term and its Science Lens patterns, with its source, the hit list of every pattern, the independent review and the review record. Use when asked to "add a term", "add it to the glossary", "define this word", "the Lens marks the wrong word", "this page has no Lens note", or to review the glossary.
---

# glossary-term

Follow `docs/recipes/glossary-term.md`; it holds the term's shape, the hit-list script and the checks.

**Where things live.** In the paths here `{content}` is the content folder (`content/` of the content repository,
cloned beside this one, or `BATHYS_CONTENT_DIR`).

What goes wrong most:

- **A definition wider than its source.** "Each", "all" and "whales" for what holds of most, or of one species.
- **The first two sentences.** A Lens note shows exactly those: both true, whole and clear on their own.
- **A pattern that marks another meaning** (soft corals, a body's name, an everyday phrase). Run the hit list and
  read every line before adding or widening a pattern.
- **A review record older than the definitions.** A changed `d` is not finished until `reviewed` names a review that
  read it.
- **One place changed of two.** `{content}/glossary.json` and BA-00 §7 carry the same sentences.
- **A coverage list edited to pass.** A page without a note gets a pattern or a term in its text.

The writer does not review its own definition. Report the output of `make content-check`, of the Lens tests and of
`make docs-check`, and name the terms still waiting for review.
