---
name: science-article
description: Write or revise a science article for the Bathys Science encyclopedia (one concept on one page, for readers from 7 to 77) in its one fixed shape, with its source pack, pictures and links to the live data. Use when asked to "write a science article", "write up bioluminescence", "add an article to the Light section", "fill the science sections", or to change the science article template.
---

# science-article

Follow `docs/recipes/science-article.md` step by step; it is the whole procedure. The worked example is the article on
marine heatwaves: its source pack and review are among `{research}/`, and its text is in the mock-up's science article
data.

**Where things live.** In the paths here `{research}` is the source packs and reviews (`docs/research/` of the content
repository, cloned beside this one, or `BATHYS_RESEARCH_DIR`) and `{mockup}` is the mock-up (`web/mockup/` of the
content repository, or `BATHYS_MOCKUP_DIR`).

What goes wrong most, from the reviews of the first ones:

- **A number without its condition.** Say what was counted, where, over which years and against which baseline.
- **A causal word the source does not use.** "That is why" and "because" join two true facts into a claim nobody made.
- **A source used and not listed.** Every figure's paper is in the article's `sources`.
- **One case told as a rule,** and one side of an argument without the other.
- **A picture that teaches something false.** Check the scene is possible before asking for it, and say in the
  caption what it simplifies.

A science article explains how something works. One animal, one place or one ship is an Atlas entry: use the
`catalogue-entry` skill. Pictures are made by the `house-graphics` recipe in the two Science styles; a writer without
the image tool writes the briefs and leaves the pictures to the coordinating session.

The writer does not review its own article. Hand it over as a draft (`reviewed: false`) with the pack, and report
the output of `python3 scripts/mockup_provenance.py` and `make docs-check`.
