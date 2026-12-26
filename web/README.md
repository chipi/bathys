# web: the Bathys site

SvelteKit with the static adapter: the build prerenders the pages from the data files in `../content`, or in
`BATHYS_CONTENT_DIR`; `scripts/roots.mjs` holds that setting and those of the schemas and the picture files. `mockup/` is the reference design and is outside the app's build, lint and tests.

Needs Node 22.17 or later in the 22 line, Node 24, or Node 26 or later; CI uses Node 24. From the repository root:

```bash
make web-install    # npm ci, with the pinned versions
make web-check      # format check, lint, type check, unit tests, production build
```

In this folder, `npm run dev` serves the site as you edit, `npm run format` applies Prettier and `npm test`
runs the unit tests alone.

The build validates every data file against its kind's schema in `schema/` and fails on a file that
breaks it. `tests/build.test.ts` proves it with a broken copy. `make content-check` checks more, across files.

## Tests and the content they run on

One suite runs on two bodies of content: the real one, and the made-up sample under
[`sample/`](../sample/README.md), chosen by `BATHYS_CONTENT_DIR` and the settings beside it. A test
whose claim holds for any valid content reads the body it runs on, and takes the records it needs by
what they are (`tests/body.ts`). A fact about one body is in its `checks.json`, never in a test. A
test of a made-up case (`tests/sample.test.ts`, `tests/todo.test.ts` and those built on
`tests/fixtures/content-copy.ts`) runs on the sample under either setting.
