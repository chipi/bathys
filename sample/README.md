# The sample: made-up content

Everything here is invented: the places, the animals, the vessels, the people, the numbers and the
sources (all at `example.org`). None of it is true, and none of it is copied from the real content.
It is laid out as a content checkout is, so that the settable folders can point at it
(`scripts/roots.py`):

| Folder | Holds |
|---|---|
| `content/` | every kind and every single file the schemas define, and `checks.json` |
| `docs/research/` | the review file the records cite |

No picture file is committed. `web/scripts/sample-pictures.mjs` draws a plain placeholder for every
picture a record names, except those whose file name starts `missing-`.

Where there is no clone of the content repository and no setting names a folder, every build and check works
on the sample (`content: the sample` is its first line), and `make sample-pictures` draws the placeholders.
Beside a clone, the `-sample` targets choose it:

```bash
make sample-pictures content-check-sample web-check-sample
```

A release build refuses the sample.

## What binds it to the schemas

`scripts/tests/test_sample_coverage.py` walks every schema in `schema/` and fails, naming it, when
a kind, a property or a listed value never appears here, when an optional property is present in
every record that could hold it, or when a relation of `schema/relations.json` is unused. A change
to a schema therefore changes the sample in the same commit. The one exception is an optional
property at the top of a file there is only one of (`ONCE` in that test).

It also holds named cases, most of them past faults: two table rows that begin with the same words,
a story with no picture, a planned article, pieces no reviewer read (a release hides them), a record
whose picture file is missing, an unknown end year with its reason, the owner's photograph under all
rights reserved, a place on the antimeridian, a map of a place with no position (of a region only), a mission with two maps, one of
whose files is missing, text in Cyrillic, Greek and Japanese, and a TODO of
each category. A fault found in the real content becomes a case here in the same fix.

A release check of the sample fails on purpose: the fields a release asks for are left out in a few
records, and `scripts/tests/test_content_check.py` names them.

## Names the code needs

The code links to some records by id, so a body of content holds them: the science sections
`temperature` and `light`, the article `baselines` in `temperature`, and, for a feature article with
a map, a route that `web/src/lib/components/feature/route-maps.json` draws.

## checks.json

Facts that are true of one body of content and not of every valid one. `scripts/content_check.py`
reads all of it but `web`, which the web tests read (`web/tests/body.ts`). The real content has its
own file.
