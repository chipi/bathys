# Spike steps 3 and 4: two prerendered pages and build time

Steps 3 and 4 of [RFC-017](../../rfc/RFC-017-the-spike.md), run on 2026-12-25 with Node 25.3.0 and npm 11.6.2.

**Both steps pass.** The times are not clean: the machine carried a load average above 30 on 14 cores.

| Step | Exit line of RFC-017 | Result | Number |
|---|---|---|---|
| 3 | The build succeeds with no platform running | Pass | exit 0, 0 network attempts |
| 3 | Each page's HTML holds the one-line summary and reads with scripts off | Pass | 2 of 2 pages |
| 4 | Both runs finish and their numbers are in the table (no pass mark) | Pass | 43 and 2,000 entries, exit 0 |

The results table of RFC-017 is not filled in by this run.

## What was built

- `web/`: SvelteKit with the static adapter and TypeScript. `package.json`, `package-lock.json`,
  `svelte.config.js`, `vite.config.ts`, `tsconfig.json`.
- `web/src/routes/atlas/[kind]/[id]/`: the entry page. `+page.server.ts` sets `prerender = true` and lists every
  file in `entries`.
- `web/src/lib/server/content.ts`: the loader. It reads `BATHYS_CONTENT_DIR`, or `../content` from `web/`.
- `web/src/lib/address.ts`: the one helper that builds internal links (RFC-015 §1).
- `web/scripts/synth-entries.mjs`: writes N synthetic entries, copied from the real ones, into a folder outside
  the repository. It refuses a folder inside the repository or one that is not empty.
- `.gitignore`: `web/build/` and `web/.svelte-kit/` added.

`web/mockup/` is not read or written by the app. No `web/static/` folder exists, as there is no file to put in it.

## Versions

```text
$ npm ls --depth=0
├── @sveltejs/adapter-static@3.0.11
├── @sveltejs/kit@2.70.4
├── @sveltejs/vite-plugin-svelte@4.0.4
├── svelte@5.63.0
├── typescript@5.7.2
└── vite@5.4.21
```

The major versions are those of the sister project Orrery. SvelteKit is newer than Orrery's pin (2.61.1), which
`npm audit` reported with more advisories. All 94 `resolved` addresses in the first lock file were on the public
npm registry.

`npm audit` still reports 7 findings (2 low, 3 moderate, 1 high, 1 critical) in SvelteKit, `cookie`, `esbuild`,
`vite` and the Svelte plugin. The fixes it offers are SvelteKit 3 and Vite 8, both new major versions. Several
of the advisories concern a running server or the development server; they were not assessed one by one.

## Commands that were refused

The shell's guard refused three things. None was run another way under the same name.

- `sandbox-exec` (to build with the network denied by the system): not in the allowlist.
- `/usr/bin/time -l`: `'time' is not in the shell allowlist`.
- A `NODE_OPTIONS=` override.

So wall time and peak memory come from a small module loaded into the build process with `node --import`. It
prints `process.uptime()` and `process.resourceUsage().maxRSS` when the process exits. The wall time therefore
leaves out npm's own start, and the memory is that of the Node process with its worker threads, not of the
`esbuild` child process.

```js
import { isMainThread } from 'node:worker_threads';

if (isMainThread) {
  process.on('exit', (code) => {
    const { maxRSS } = process.resourceUsage();
    process.stderr.write(`MEASURE wall=${process.uptime().toFixed(2)}s maxRSS=${maxRSS}KiB exit=${code}\n`);
  });
}
```

## Machine

```text
$ sysctl -n machdep.cpu.brand_string hw.ncpu hw.memsize
Apple M4 Pro
14
51539607552
```

## Step 3

### The build with no platform and no network

The platform's server port (18770 in `ocean/README.md`) had no listener. The spike's database container was
listening on 55433; it was left as it was.

```text
$ lsof -nP -iTCP:18770 -iTCP:55433 -sTCP:LISTEN
com.docke 25069 ... TCP 127.0.0.1:55433 (LISTEN)
```

A second module, loaded the same way, makes `net.Socket.prototype.connect`, `dns.lookup` and `fetch` throw and
logs each attempt. A control script shows that it refuses:

```text
$ node --import netguard.mjs control.mjs
fetch network refused: fetch
socket network refused: connect

$ node --import netguard.mjs node_modules/vite/bin/vite.js build
EXIT=0
$ cat guard.log
loaded pid=97004 main=true
loaded pid=97004 main=false
loaded pid=97004 main=false
loaded pid=97004 main=false
$ grep -c ATTEMPT guard.log
0
```

It was loaded in the main thread and three workers. It does not cover child processes (`esbuild`) or UDP.

The output has no script, stylesheet, image or frame from another host. Its 148 absolute addresses in HTML are
all source links (`<a href>`).

```text
$ grep -rhoE '<(script|link|img|iframe)[^>]*(src|href)="(https?:)?//[^>]*>' build | wc -l
0
```

### Time and size, 43 entries

Three runs, each after removing `build/` and `.svelte-kit/`:

```text
$ node --import measure.mjs node_modules/vite/bin/vite.js build
12:36  up 34 days, 21:34, 26 users, load averages: 39.09 35.55 33.41
MEASURE wall=1.92s maxRSS=592816KiB exit=0
12:36  up 34 days, 21:34, 26 users, load averages: 37.24 35.23 33.31
MEASURE wall=1.69s maxRSS=607360KiB exit=0
12:36  up 34 days, 21:34, 26 users, load averages: 37.24 35.23 33.31
MEASURE wall=1.76s maxRSS=630336KiB exit=0

$ wc -c ...
    4546 build/atlas/mission/challenger-expedition.html
    3133 build/atlas/asset/alvin.html
    1526 build/atlas/mission/challenger-expedition/__data.json
     774 build/atlas/asset/alvin/__data.json
```

`alvin.html` is 1,165 bytes gzipped. All the JavaScript of the site is 99,073 bytes (38,388 gzipped, all chunks
joined), and a page preloads it.

### The summary in the HTML, scripts off

The summary appears three times in each file: the description tag, the paragraph and the data the script uses
to hydrate. So the check removes the head and every script first, and looks for the paragraph:

```text
$ perl -0pe 's/<script\b.*?<\/script>//gs; s/<head>.*?<\/head>//s' FILE.html | grep -o '<p>SUMMARY</p>'
== mission/challenger-expedition
<p>The first expedition to study the whole ocean.</p>
== asset/alvin
<p>Carried the first people to a hydrothermal vent in 1977 and dived to the Titanic in 1986</p>
```

The name, the facts, the relations and the sources are in the same markup.

## Step 4

```text
$ node scripts/synth-entries.mjs 2000 SCRATCH/content-2000
2000 synthetic entries from 43 real ones written to SCRATCH/content-2000

$ BATHYS_CONTENT_DIR=SCRATCH/content-2000 node --import measure.mjs node_modules/vite/bin/vite.js build
12:37  up 34 days, 21:35, 26 users, load averages: 31.62 34.16 33.00
MEASURE wall=3.84s maxRSS=799360KiB exit=0
12:37  up 34 days, 21:35, 26 users, load averages: 34.53 34.72 33.20
MEASURE wall=3.68s maxRSS=807360KiB exit=0
```

| Run | Wall time | Maximum resident set size | `du -sh build` | Files | HTML pages |
|---|---|---|---|---|---|
| 43 entries (3 runs) | 1.69 to 1.92 s | 579 to 616 MiB | 536K | 103 | 44 |
| 2,000 entries (2 runs) | 3.68 to 3.84 s | 781 to 788 MiB | 18M | 4,017 | 2,001 |

The pages are the entries and `404.html`. Each entry writes two files, its HTML and its `__data.json`. In the
2,000 run the HTML files sum to 7,590,993 bytes and the data files to 2,233,340.

The synthetic entries are copies of the real ones, with their relations pointed at other copies. They say
nothing about a build with longer pages, pictures, catalogues or more routes.

## Other checks

```text
$ node scripts/synth-entries.mjs 5 ../content/x
refusing to write inside the repository: .../content/x
EXIT=2

$ BATHYS_CONTENT_DIR=SCRATCH/content-broken node node_modules/vite/bin/vite.js build
Error: mission/argo-0: no file for asset/no-such-float
EXIT=1
```

`content-broken` is the synthetic folder with one relation added to a file that does not exist.

The gitleaks tree scan passes on `web/src`, `web/scripts`, `web/package.json`, `web/package-lock.json` and
`web/svelte.config.js`.

## Build warnings

- A build with no `.svelte-kit/` folder warns that `tsconfig.json` extends a missing file. `npm ci` creates it
  through the `prepare` script (`svelte-kit sync`), so a clean checkout does not see it.
- Svelte warns that `{@const}` is deprecated, in a file that SvelteKit generates.

## What the documents did not settle, and what was decided

1. **Which minor versions.** Same majors as Orrery, and the newest SvelteKit 2.
2. **Adapter settings** are Orrery's: `pages` and `assets` in `build`, `fallback: '404.html'`, `strict`,
   `paths.relative: false`. With no root page, `404.html` is an empty shell.
3. **Client script stays on.** An entry page hydrates, so its data is written twice (in the HTML and in
   `__data.json`), and navigation between entries can stay in the browser as RFC-015 §2 asks. `csr = false`
   would halve the files and ship no script.
4. **What the build checks.** RFC-015 §1 says a file that fails its schema fails the build. No schema library is
   approved, so the loader checks only that the id is the file's name, the relation is in the vocabulary and a
   target of a kind that has files exists. `scripts/content_check.py` still does the rest, and the build does not
   run it.
5. **An organization has no file**, so its relation reads as the bare id (`operated by whoi`). This is not fit
   for a reader.
6. **Only an entry's own relations are shown.** RV Atlantis does not say that it carries Alvin. The vocabulary
   has the inverse phrase for it.
7. **No catalogue link.** RFC-015 §2 says an entry links to its catalogue; `/atlas/{kind}` does not exist yet.
8. **The summary** is `curio`. The fallback to the first sentence of `lede` is written and no file reaches it,
   as the schemas require `curio`.
9. **The variable** is `BATHYS_CONTENT_DIR`, read relative to `web/`.
10. **No Node version is pinned** beyond `>=20`. The run used 25.3.0, which is not a long-term support line.
11. **No styles from the mock-up.** Four layout rules of our own.

## What steps 5 and 6 meet

Neither is blocked by the web app. Read, not run:

- Step 5: the two `intl` relations of step 2 (O98) still name no organization; the files have no date fields
  for `date_start` and `date_end`; TA §contracts/curated-import compares a hash of a file's "canonical form",
  and no document defines that form.
- Step 6: no place file or place schema exists yet (the step makes one up as test data, which fits in a copy of
  `content/` read through `BATHYS_CONTENT_DIR`). The app has no module that calls a route, no proxy to the
  platform for development, and records no commit for the comparison with route 17.

## Not verified

- No page was opened in a browser: neither with scripts off nor hydration with scripts on. The dev server and
  `npm run preview` were not run.
- No clean checkout was made. `npm ci` was run once from a removed `node_modules/`.
- Type checking does not pass: `tsc --noEmit` reports 3 errors, all because `@types/node` is not installed, and
  installing it is not approved. `svelte-check` is not installed, so `.svelte` files were not type-checked.
- Whether two builds give the same bytes was not compared (RFC-015 constraint).
- `content/` was not checked against its schemas in this run.
- Nothing ran on deployment hardware, and no quiet-machine time was measured.
- `make docs-check` was not run.
