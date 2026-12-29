---
name: working-here
description: >-
  How to work in the Bathys repository now that it holds code and a made-up sample only, with the content, pictures and masters in private sibling clones. Use when starting work in this repository, when a check or a build prints "content: the sample", when asked to write, change or push content or add a picture, when a folder such as `content/` or `web/mockup/` "is missing", before a release build, or when the Real content job fails.
---

# working-here

Follow `docs/recipes/working-here.md`; it is the whole procedure. The decision behind it is ADR-020.

First, run `make body`. Its one line says what every check and build will run on:

- `content: the content repository at <folder>`: the real content. Write in the sibling clones.
- `content: the sample`: the made-up content in `sample/`. Nothing real is here. To work on real content run
  `make content-pull`; if it says no store is configured, ask the owner for the store's settings
  (`.content-store.env`), and do not guess an address.

Then:

1. Stay in this repository for commands, checks, recipes and skills. Write content in the content clone and
   pictures in the pictures clone; commit there with plain git.
2. A new or changed picture: `make pictures-sizes`, then its record's `sha256`, `bytes` and a `master` or a
   `no_master` reason. `make content-check` names what is missing.
3. Send content only with `make content-push`. It checks first and refuses on a fault. Never push a clone by hand
   to get round a refusal: fix the cause.
4. A test holds for any valid content and picks a record by what it is. A fact about the real content goes in the
   content's `checks.json`. A fault found in real content gets a made-up case in `sample/`.
5. The Real content job shows only pass or fail. On a failure, `make content-pull` and run the failing check here.
6. Never put in this repository: a content file, a real picture, a source pack, or the name or address of a
   private repository. This repository is public.
