---
name: content-pipeline
description: Take a piece of Bathys content the whole way, from source pack through independent review, wiring, pictures, checks and the push of both repositories. Use when asked to "write and ship a piece", "run the article pipeline", "what are the steps for new content", "review this piece", or when content of more than one kind goes out together.
---

# content-pipeline

Follow `docs/recipes/content-pipeline.md`; it holds the steps, the rules and the push order. The recipe of the
piece's kind holds its shape.

The short list:

1. Write the piece and its source pack: every source opened, the sentence each fact rests on quoted, `reviewed:
   false`.
2. Review by someone who did not write it: every source opened again, MUST-FIX with exact replacement text, what
   could not be opened, what was not checked.
3. The writer applies it exactly, adds "Review applied" to the pack and sets `reviewed`.
4. Wire it in: links, Lens, lists, glossary (`connecting-content` skill).
5. Pictures: checked against a named reference by someone other than the maker, placed with `make drawing-place`
   or recorded with `make pictures-sizes`, a drawing captioned as one.
6. `make content-check`, `make release-check`; for code also `make check-touched`. Look at the page at 1440 and
   390.
7. Commit in the clones, `make content-push`, push the code. The host runs everything: watch it until green.

The traps:

- A claim stronger than its source, a hedge dropped, one study told as a rule.
- A fact from a page that was not opened. Fetch with a browser-style label; never work round a paywall, login or
  captcha; put nothing personal in a request.
- A review of added passages that does not name the full review covering the rest, or `reviewed` set on a piece
  never read whole.
- Anything a reader could plan a dive from; a grave given a position or shown as a place to visit.
- A writer, reviewer or checker launching helpers: only the coordinating session does.
- The wrong push order: code first when the content uses a new schema field, content first when the new code needs
  new content.

Report what the check commands printed, the screenshots, what was not opened and what was not checked.
