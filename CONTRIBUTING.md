# Contributing to Bathys

Bathys is an ocean encyclopedia with live data. This repository holds its code, its schemas, its design documents
and a made-up sample of content. The site's real content is kept in private repositories and is not needed to
work on the code.

## What you can do with this repository alone

Everything that concerns code. A clone builds a small sample site and passes every check.

```bash
make ci-fast     # secret scan, content check, format, lint, docs, web check: all on the sample
make serve       # the site on this machine
make gates-docs  # format, lint and docs: the check of a change to documents only
```

Each check prints `content: the sample` as its first line. That is expected.

## Rules of the road

- Read `AGENTS.md` first: how documents are written here, and what never enters a public repository.
- A change to a schema needs the sample to follow. A coverage test fails when a kind, a property or a listed value
  is missing from `sample/`, or an optional property is never absent.
- A test holds for any valid content. It picks a record by what it is, never by a real name.
- No content, no real picture, no dataset, and no name or address of a private repository in a commit.
- Run `make docs-check` before a commit that touches `docs/`, and end the commit message with a
  `Cross-doc check:` section (`AGENTS.md` says how).

## With access to the content

The whole way of working, from pulling the content to pushing a piece and building a release, is in
[Working here](docs/recipes/working-here.md).

## Licence

Code is under the MIT licence (`LICENSE`). What applies to the site's content is in `CONTENT-LICENSE.md`.
