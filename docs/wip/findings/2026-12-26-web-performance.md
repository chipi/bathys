# Web performance, measured

Measured on 26 December on the development build that `make serve` makes, at
`http://127.0.0.1:8480/`. Nothing in the repository was changed apart from this
file.

## Short answer

The code is small and the text pages are fast. The pictures are not: every
picture goes to the browser at its original size, so most Atlas pages need
between 5 and 31 seconds on a phone to show their picture. A CDN does not fix
that, because the same bytes still reach the phone.

## How it was measured

- Headless Chromium 161, software rendering, on one laptop. The machine was
  heavily loaded (load average 26 to 207), so times are indicative. Byte counts
  and request counts are exact.
- Phone profile: 390 by 844 at 3x, 150 ms added to each request, 1.6 Mbit/s
  down, 750 kbit/s up, processor slowed 4x.
- Desktop profile: 1440 by 900, no throttling.
- Three cold loads for each page and profile; the tables give the median, with
  lowest and highest in brackets. One warm load for each.
- 23 of the 178 pages.
- Other work was going on in the same checkout. The site was stopped in the
  middle of the first run and was brought up again with `make serve`; it is left
  running. The rebuilt site held one more place. All page figures below come
  from the second, complete run; the four pages measured in both runs gave the
  same sizes to within 3 kB.

The site as built: 178 HTML pages (6.1 MB, 1.4 MB gzipped), 1,059 files,
59.8 MB in all, of which pictures are 39.9 MB, the map engine's own files
6.5 MB and the application code 4.4 MB.

## Verdict for each page type

Phone profile unless stated. "Picture or text shown" is the largest contentful
paint (LCP); under 2.5 s is good, over 4 s is slow. "Layout jump" is the
cumulative layout shift (CLS); under 0.1 is good.

| Page | Verdict | The number that says so |
|---|---|---|
| Home `/` | Good | LCP 0.9 s, live figures at 1.3 s, 196 kB |
| Pulse `/pulse` | Good | LCP 1.6 s, figures at 1.2 s, 198 kB |
| Atlas `/atlas` | Slow | LCP 9.1 s; seven pictures, 1.9 MB |
| Kind index, places | Acceptable | Text at 1.0 s; pictures finish at 17 s |
| Kind index, species | Slow | Text at 0.9 s; pictures finish at 23 s, 4.5 to 8.6 MB |
| Place with no photograph | Acceptable to slow | Text at 0.9 s; 3.4 MB of other entries' pictures, 17 s |
| Place with a photograph | Slow | LCP 4.6 s, 12.5 s and 17.4 s on three places |
| Species page | Slow | LCP 30.8 s on the orca; 6.0 MB |
| Mission and asset pages | Slow | LCP 7.3 s and 6.5 s |
| `/science`, a section | Good | LCP 0.9 s; desktop jump up to 0.50 |
| Science article (upwelling) | Acceptable | LCP 3.1 s; one 332 kB picture |
| `/stories`, one story | Good | LCP 0.9 s and 1.0 s |
| Feature article (gray whales) | Slow | LCP 7.7 s; 1.9 MB of pictures |
| `/data` | Good | LCP 0.9 s, 159 kB |
| `/credits` | Acceptable to slow | LCP 1.0 s; 36 MB if read to the end; desktop jump 0.44 |
| `/library` | Acceptable | LCP 1.3 s; 776 kB of HTML, 140 ms of blocked time |
| `/globe` | Acceptable to slow | 1.4 MB, 1.36 s of blocked time |
| An address that does not exist | Broken | Status 404 with an empty body: a blank screen |

## The ten findings, most important first

"Hidden by a CDN" means a CDN in front would remove the cost for the visitor.

| # | Finding | Effort | Hidden by a CDN |
|---|---|---|---|
| 1 | Pictures are served at original size and format | Medium | No |
| 2 | An entry page loads the list that its panel covers | Small | No |
| 3 | Static files carry no `Cache-Control` | Small | Partly |
| 4 | The main picture has no priority and waits behind others | Small | No |
| 5 | Fonts arrive late and move the text | Small | No |
| 6 | The not-found page is blank | Small | No |
| 7 | "Here today" on a place page serves about 20 requests a second | Small | Partly |
| 8 | The Globe is heavy and blocks a phone for over a second | Medium | No |
| 9 | Credits and Library are very long pages | Medium | No |
| 10 | Pulse moves when its figures arrive | Small | No |

### 1. Pictures are served at original size and format

- Cost: orca page 5.9 MB of pictures and 30.8 s; species index 8.4 MB; Credits
  10 MB on arrival on desktop and 36 MB read to the end, for thumbnails shown at
  96 by 64. A card shown at 86 by 53 downloads `site/wrecks/13.jpg`, 1,800 by
  1,200 and 1.5 MB.
- Cause: `web/scripts/pictures.mjs` copies each original unchanged. No `img`
  in the site has `srcset`. The served site holds 98 JPEG, 15 PNG, no WebP and
  no AVIF; 71 files are over 200 kB and 18 over 500 kB.
- Fix: make two or three widths of each picture (about 200, 800 and 1,600
  pixels) in WebP at build time and name them in `srcset`. Keep the originals
  out of the pages.
- Gain: the pages in the table above drop from megabytes to a few hundred kB.
  By arithmetic at 200 kB/s, an estimate, the 31 s page falls to 2 to 3 s.
- Note: this needs an image library in the build. Pillow is present in the
  data side's environment; adding one to `web/` is a new dependency and needs
  the owner's approval.

Copies converted for comparison, sizes in kB:

| File | Now | WebP, same width | WebP, 800 wide | WebP, 400 wide |
|---|---|---|---|---|
| `places/gray-3.jpg` (1,520 wide) | 2,204 | 237 | 54 | 16 |
| `site/wrecks/13.jpg` (1,800) | 1,512 | 521 | 108 | 29 |
| `graphics/plate-humpback.png` (1,800) | 1,578 | 368 | 115 | 36 |
| `graphics/plate-orca.png` (1,344) | 1,388 | 53 | 33 | 13 |
| `graphics/sil-orca.png` (1,344) | 970 | 23 | 21 | 10 |
| `graphics/sketch-marine-iguanas.jpg` (2,200) | 545 | 292 | 45 | 12 |
| `assets/hms-challenger.jpg` (1,280) | 886 | 519 | 163 | 33 |

AVIF is a further 20 to 50 per cent smaller on these files. The drawings: the
served site holds 37 files under `media/img/graphics/`, 16.3 MB; the species
index names 15 of them.

### 2. An entry page loads the list that its panel covers

- Cost: a place page opened from a link downloads the whole catalogue of places
  behind its panel: six pictures, 3.2 MB, on a phone where the panel fills the
  screen (`width: 100vw`). On desktop the list appears after load and the page
  grows from 900 to 6,067 pixels, a layout jump of 0.26 to 0.33. With scripts
  blocked the jump is 0.006.
- Cause: `web/src/routes/atlas/[kind]/+layout.svelte` line 29 fetches
  `/index/{kind}.json` after load and draws every card under the open panel.
- Fix: on narrow screens, fetch and draw the list only when the panel closes.
  On desktop, draw it after the panel's picture has loaded and reserve its
  height.
- Gain: 3.2 MB and about 16 s of download on every place page on a phone;
  the desktop jump goes.

### 3. Static files carry no `Cache-Control`

- Cost: HTML, scripts, styles, fonts and pictures are sent with `ETag` and
  `Last-Modified` only. The browser guesses how long to keep them. On the phone
  profile a second view asked again for 25 to 31 files (all `304`, 4 kB) and
  painted at 0.52 to 0.59 s; a cached view paints in under 0.1 s.
- Cause: `stack/Caddyfile`, the `handle` blocks from line 33, set no header.
- Fix: `public, max-age=31536000, immutable` for `/_app/immutable/*`;
  `no-cache` for HTML; a day for `/media/*`, `/fonts/*` and `/search/*`, whose
  names do not change with their content.
- Gain: a second view and each further page cost no round trips for code.
- A CDN shortens each check but the browser still makes it, and a CDN takes its
  own rules from these headers. The public server's configuration is outside
  this repository and was not measured.

### 4. The main picture has no priority and waits behind others

- Cost: on the hammerhead page the picture is 101 kB and still takes 4.6 s,
  because it shares the line with 3.2 MB of card pictures.
- Cause: no `img` carries `fetchpriority` or `decoding`; 1,722 of 1,839 have no
  `width` and `height`. See `web/src/lib/components/atlas/EntryPanel.svelte`
  line 144, `web/src/lib/components/science/Article.svelte` line 24 and
  `web/src/lib/components/feature/Article.svelte` line 21.
- Fix: `fetchpriority="high"` and dimensions on the one main picture of a page;
  `decoding="async"` on the rest. 1,818 are already `loading="lazy"`.
- Gain: with findings 1 and 2, the picture arrives in the first two seconds.

### 5. Fonts arrive late and move the text

- Cost: on desktop the layout jumps 0.50 on a science section and 0.44 on
  Credits. With fonts blocked both are 0.000. The jump depends on which wins,
  the font or the first paint, so it does not happen on every load.
- Cause: `web/src/app.html` preloads no font, and
  `web/src/lib/styles/00-fonts.css` swaps with no matched fallback.
- Fix: preload the two fonts every page uses (Figtree, 20 kB; JetBrains Mono,
  40 kB) and give the fallback a matched size (`size-adjust` and the ascent and
  descent overrides).
- Gain: the jumps go.

### 6. The not-found page is blank

- Cost: a mistyped or old address gives status 404 and zero bytes. The build
  makes `404.html` and it is never sent.
- Cause: `stack/Caddyfile` has no `handle_errors`.
- Fix: serve `/404.html` with status 404. The public server needs the same.

### 7. "Here today" serves about 20 requests a second

- Cost: `/api/app/ocean/places/{id}/today` gave 28, 22 and 22 requests a second
  at 1, 8 and 32 at once, and 22, 19 and 18 on the second run. At 32 at once
  the middle answer took 1.5 to 1.7 s. Every place page calls it.
- Cause: to find the newest day, `ocean/bathys_ocean/days.py` line 26 sets a
  window of 366, and `_newest` then reads 366 `current.json` files and asks the
  database about all of them. It also lists every day folder (2,550 on this
  machine). Timed alone: 3.5 ms to list and 16 ms to read the pointers.
- Fix: try the newest few days first and widen only if none is held, or keep
  the answer for a minute.
- Gain: the file work falls from about 20 ms to under 1 ms; capacity rises
  several times, an estimate not yet measured.
- A CDN keeps each place's answer for 15 minutes, which hides it for popular
  places only.
- These files belong to work in progress by others.

### 8. The Globe is heavy and blocks a phone

- Cost: 1.44 MB on the wire, 5.1 MB unpacked, 80 requests; 1.36 s of blocked
  time on the phone profile and 0.9 s on desktop (software rendering, which
  overstates it). One script, the map engine, is 3.9 MB, 1.0 MB compressed.
- Cause: CesiumJS. It is loaded only on `/globe`, by the dynamic import in
  `web/src/lib/components/globe/Stage.svelte` line 43; no other page downloads
  it.
- Fix: compress ahead of time with Brotli (the engine is 788 kB with Brotli
  against 1,038 kB with zstd as measured on the file); show a still picture of
  the globe until the engine is ready; then try to import less of the engine.
- Gain: 250 kB, about 1.2 s on the phone profile, from Brotli alone.
- The page is being built by others; measure it again when it is finished.

### 9. Credits and Library are very long pages

- Cost: Library is 776 kB of HTML (126 kB compressed), 6,634 elements, 117,526
  pixels tall on a phone, with 140 ms of blocked time and first paint at 1.3 s
  against 0.9 s elsewhere. About 200 kB of it is the same content a second
  time, as data for the script. Credits has 105 pictures.
- Cause: everything is on one page
  (`web/src/routes/library/+page.svelte`,
  `web/src/routes/credits/+page.svelte`).
- Fix: `content-visibility: auto` on each section, and finding 1 for the
  thumbnails; split Library by subject if it keeps growing.

### 10. Pulse moves when its figures arrive

- Cost: layout jump 0.05 on phone and 0.08 on desktop.
- Cause: the chart and the figure list are smaller before the answer than
  after it (`ul.pulse-figs`, `div.chart`; `web/src/routes/pulse/+page.svelte`).
- Fix: give both their final minimum height.

## Smaller items

- Styles are one 110 kB file (26 kB on the wire) that blocks the first paint.
  A typical page uses 6 to 14 kB of it. Splitting it saves about 20 kB.
- Compression is done on each request; `web/vite.config.ts` line 39 has
  `precompress: false`. Stock Caddy makes no Brotli on the fly but serves
  precompressed files.
- The API is one Python process with one worker
  (`PODCAST_SERVE_WORKERS` is unset).
- No link preloads on hover, so a click waits for the next page's data.
- `nunito-var.woff2` (39 kB) was downloaded by none of the measured pages.

## What is good and should stay

- Code is small: 63 to 78 kB of script on the wire on every page but the Globe.
- Every page is prerendered and readable before any script runs.
- The map engine stays on the Globe.
- Search loads nothing until it is opened; then 9 files, 171 kB, and a few kB
  of passages while typing. The Lens fetches 4 kB when turned on.
- A slow or dead API does not break a page: figures show "Loading", then after
  8 s (`web/src/lib/api.ts` line 3) "Data unavailable" with "Try again"; a dead
  API says so at once; the text stays.
- The live routes already send `public, max-age=300, s-maxage=900` and `ETag`,
  and answer `304`. Day files with a revision are `immutable`.
- Server time for a static page is 2 to 7 ms.
- Text pages block the processor for close to 0 ms.

Should text pages ship no script at all? No. The header's search and the Lens
need it, and the cost is small.

## Budgets to hold

Adding a check to CI is a change to a gate and needs the owner's approval.

| Budget, bytes on the wire | Limit | Today |
|---|---|---|
| Script, any page but the Globe | 90 kB | 63 to 78 kB |
| Script, Globe | 1.2 MB | 1.16 MB |
| Styles | 35 kB | 27 to 29 kB |
| HTML, any page but Library | 40 kB | up to 19 kB |
| Fonts, any page but a feature article | 100 kB | 61 to 92 kB |
| Main picture | 200 kB | up to 1.5 MB |
| Card or thumbnail picture | 40 kB | up to 1.5 MB |
| Any page but the Globe, cold | 700 kB | up to 6 MB (phone) |
| LCP, phone profile | 2.5 s | up to 31 s |
| Layout jump | 0.1 | up to 0.50 |
| Live route, 95th percentile at 8 at once | 300 ms | up to 504 ms |

How to enforce:

- A script in `make web-check`, after the build, that reads the Vite manifest
  and the built folder: script and style bytes per route, HTML bytes, the size
  and pixel width of every picture a page names. No browser, seconds to run,
  same answer on every machine.
- Browser assertions in `stack/tests/`, run by `make stack-test`: bytes per
  page, layout jump, and the status and body of the not-found page. Keep LCP
  as a reported number at first; on shared CI runners it is too noisy to fail
  a build.

## Transfer, cold load

kB on the wire. "Data" is the live routes. Phone profile; desktop differs where
a second figure is given (more pictures are in view).

| Page | Requests | Total | Unpacked | HTML | CSS | JS | Fonts | Pictures | Data |
|---|---|---|---|---|---|---|---|---|---|
| `/` | 28 | 196 | 373 | 4 | 28 | 71 | 92 | 0 | 1 |
| `/pulse` | 27 | 198 | 685 | 3 | 29 | 72 | 61 | 0 | 33 |
| `/atlas` | 31 | 2,128 | 2,299 | 5 | 27 | 67 | 92 | 1,937 | 0 |
| `/atlas/place` | 29 / 32 | 3,343 / 4,128 | 3,579 | 12 | 27 | 69 | 61 | 3,173 / 3,958 | 0 |
| `/atlas/species` | 27 / 30 | 4,475 / 8,603 | 4,658 | 5 | 27 | 69 | 61 | 4,313 / 8,440 | 0 |
| `.../place/great-barrier-reef` | 36 / 39 | 3,354 / 4,141 | 3,563 | 6 | 28 | 78 | 61 | 3,173 / 3,958 | 1 |
| `.../place/cocos` | 36 / 39 | 3,357 / 4,142 | 3,580 | 6 | 28 | 78 | 61 | 3,173 / 3,958 | 4 |
| `.../place/galapagos-hammerheads` | 37 / 39 | 3,459 / 4,143 | 3,684 | 9 | 28 | 78 | 61 | 3,274 / 3,958 | 2 |
| `.../place/thistlegorm` | 36 / 39 | 3,354 / 4,140 | 3,564 | 6 | 28 | 78 | 61 | 3,173 / 3,958 | 1 |
| `.../species/orca` | 34 / 35 | 6,045 / 8,617 | 6,246 | 7 | 28 | 78 | 61 | 5,868 / 8,440 | 0 |
| `.../mission/challenger-expedition` | 33 / 39 | 2,674 / 4,287 | 2,875 | 8 | 28 | 78 | 61 | 2,496 / 4,109 | 0 |
| `.../asset/alvin` | 37 / 60 | 2,202 / 9,055 | 2,415 | 7 | 28 | 78 | 61 | 2,021 / 8,875 | 0 |
| `/science` | 21 | 163 | 357 | 11 | 27 | 64 | 61 | 0 | 0 |
| `/science/light` | 25 | 398 | 570 | 5 | 28 | 66 | 61 | 239 | 0 |
| `/science/currents/upwelling` | 28 | 507 | 712 | 11 | 29 | 74 | 61 | 332 | 0 |
| `/stories` | 24 / 27 | 668 / 1,320 | 845 | 6 | 28 | 63 | 61 | 510 / 1,163 | 0 |
| `/stories/sst-2023` | 23 | 325 | 567 | 18 | 28 | 67 | 92 | 121 | 0 |
| `.../place/gray-whales/story` | 27 / 28 | 2,240 / 2,756 | 2,452 | 15 | 27 | 69 | 195 | 1,935 / 2,451 | 0 |
| `/data` | 24 | 159 | 328 | 3 | 27 | 67 | 61 | 0 | 1 |
| `/credits` | 31 / 53 | 2,414 / 10,315 | 2,719 | 19 | 27 | 66 | 61 | 2,241 / 10,142 | 0 |
| `/library` | 23 | 279 | 1,091 | 126 | 27 | 65 | 61 | 0 | 0 |
| `/globe` | 80 / 113 | 1,441 / 1,560 | 5,117 | 3 | 29 | 1,157 | 61 | 6 + tiles 54 | 0 |
| not found | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

A click from one page to the next, desktop: Home to Atlas 1.9 MB; Atlas to the
places index 2.5 MB; to one place 16 kB; to Stories 1.2 MB; to Pulse 40 kB.

## Rendering, phone profile

Milliseconds. FCP is the first text on screen; TBT the time the page could not
respond. The added delay makes up almost all of the 151 ms to first byte.

| Page | FCP | LCP | What the LCP is | TBT | Jump | Load event |
|---|---|---|---|---|---|---|
| `/` | 916 (908-1040) | 916 (908-1040) | heading | 0 | 0.000 | 1,556 |
| `/pulse` | 884 (872-900) | 1,592 (1584-1600) | "as of" line | 3 | 0.051 | 1,526 |
| `/atlas` | 920 (904-920) | 9,052 (9000-9052) | humpback card | 0 | 0.001 | 11,267 |
| `/atlas/place` | 968 (944-992) | 968 (944-992) | intro text | 0 | 0.000 | 17,304 |
| `/atlas/species` | 904 (900-920) | 904 (900-920) | intro text | 0 | 0.000 | 22,963 |
| great-barrier-reef | 888 (888-912) | 888 (888-912) | intro text | 1 | 0.004 | 17,329 |
| cocos | 940 (928-944) | 12,460 (12452-12464) | its photograph | 0 | 0.006 | 17,360 |
| galapagos-hammerheads | 924 (920-936) | 4,564 (4524-4896) | its photograph | 2 | 0.004 | 17,846 |
| thistlegorm | 928 (912-928) | 17,372 (17364-17376) | its photograph | 2 | 0.006 | 17,338 |
| orca | 904 (892-916) | 30,788 (30772-30808) | its drawing | 0 | 0.004 | 30,766 |
| challenger-expedition | 936 (916-960) | 7,320 (7208-7340) | a card | 0 | 0.007 (to 0.244) | 13,923 |
| alvin | 948 (944-960) | 6,544 (6488-6548) | its photograph | 0 | 0.006 | 11,618 |
| `/science` | 924 (920-924) | 924 (920-924) | intro text | 0 | 0.000 | 1,403 |
| `/science/light` | 908 (896-928) | 908 (896-928) | text | 2 | 0.007 | 2,593 |
| upwelling | 924 (908-940) | 3,088 (3088-3088) | main picture | 0 | 0.000 | 3,079 |
| `/stories` | 896 (876-896) | 896 (876-896) | text | 0 | 0.000 | 3,930 |
| sst-2023 | 1,044 (1024-1364) | 1,044 (1024-1364) | text | 0 | 0.012 | 2,028 |
| gray-whales story | 1,072 (1048-1092) | 7,744 (7728-7756) | main picture | 0 | 0.014 | 11,597 |
| `/data` | 896 (880-904) | 896 (880-904) | text | 0 | 0.000 | 1,383 |
| `/credits` | 980 (964-996) | 980 (964-996) | text | 10 | 0.059 | 12,697 |
| `/library` | 1,320 (1316-1332) | 1,320 (1316-1332) | a link | 142 | 0.000 | 1,886 |
| `/globe` | 856 (848-860) | 856 (848-860) | credit line, not the globe | 1,356 | 0.052 | 1,479 |

Live figures on screen: Home 1,306 ms (1306-1389), Pulse 1,201 ms (1197-1217).

## Rendering, desktop, no throttling

First byte 3 to 12 ms; first text 48 to 120 ms; LCP 48 to 168 ms; TBT 0 on all
but the Globe (901 ms); live figures at 120 ms on Home and 132 ms on Pulse.
Layout jumps over 0.01:

| Page | Jump |
|---|---|
| `/science/light` | 0.502 |
| `/credits` | 0.442 |
| Atlas entry pages (seven measured) | 0.235 to 0.273, challenger to 0.33 |
| `/pulse` | 0.083 (0.076-0.093) |
| `/library` | 0.070 |
| `/globe` | 0.012 |
| `/stories` | 0.011 |

## Headers and protocol

| What | Compressed | `Cache-Control` | `ETag` / `Last-Modified` |
|---|---|---|---|
| HTML | zstd or gzip | none | yes / yes |
| `/_app/immutable/*` | zstd or gzip | none | yes / yes |
| `/fonts/*` | no (already is) | none | yes / yes |
| `/media/*` | no (already is) | none | yes / yes |
| `/search/*.json`, tiles manifest | zstd or gzip | none | yes / yes |
| Live JSON routes | zstd or gzip | `public, max-age=300, s-maxage=900` | yes / no |
| Day file with `rev` | gzip, from the API | `public, max-age=31536000, immutable` | yes / no |

Bodies under 512 bytes are not compressed. No Brotli. Locally everything is
HTTP/1.1, because `stack/Caddyfile` turns HTTPS off; it sets no protocol
option. HTTP/2 and HTTP/3 were not measured.

## Scripts and styles

Largest files, kB raw and gzipped:

| File | What is in it | Raw | Gzipped | Loaded by |
|---|---|---|---|---|
| `chunks/Cqei6GoP.js` | CesiumJS, from `lib/globe/engine.ts` | 3,930 | 1,032 | Globe only |
| `chunks/DUaAdsTO.js` | Svelte runtime | 53 | 20 | every page |
| `chunks/BQAlHk66.js` | SvelteKit router | 41 | 15 | every page |
| `nodes/0` | shell: header, search, Lens, footer | 27 | 10 | every page |
| `nodes/7` | feature article | 20 | 8 | that page |
| `nodes/6` | Atlas entry panel | 19 | 7 | entry pages |
| `nodes/17` | science article | 14 | 5 | that page |
| `nodes/19` | story | 13 | 5 | that page |
| `nodes/14` | Pulse | 12 | 5 | Pulse |
| `assets/0.css` | all shared styles | 110 | 23 | every page |

Every other script file is under 9 kB raw. No source maps are built; the
module names come from the Vite manifest and the generated route files.

A text page loads 145 to 175 kB of script unpacked and runs about 80 to 100 kB
of it. Styles used on arrival, of about 111 kB: Home 12, Pulse 10, a place 14,
upwelling 10, a story 11, Data 6, Globe 7.

## Fonts

| File | kB | Used |
|---|---|---|
| Figtree (variable) | 20 | every page |
| JetBrains Mono (variable) | 40 | every page |
| Bodoni Moda italic (variable) | 30 | Home, Atlas, stories |
| Source Serif 4 (variable) | 51 | feature article |
| Source Serif 4 italic (variable) | 52 | feature article |
| Nunito (variable) | 39 | no measured page |

All WOFF2, all `font-display: swap`, none preloaded. Each family is one
variable file; which weights each page draws was not checked.

## Live routes

| Call | Bytes on the wire | Time, idle | Called by |
|---|---|---|---|
| `/today` | 1.1 kB | about 40 ms | Home, Pulse |
| `/series/sst_anomaly_global` | 32 kB (341 kB unpacked) | 15 to 35 ms | Pulse |
| `/places/{id}/today` | 1.0 kB | 30 to 260 ms | place pages |
| `/places/{id}/timeline` | 0.3 to 2.5 kB | 40 ms | place pages |
| `/datasets` | 0.6 kB | 140 ms | Data |
| `/days` | 81 bytes | 210 ms (one call) | Globe's time bar |
| `/day-files/{day}?rev=` | 946 kB | 10 to 25 ms | not called by a measured page |

`/floats` answered 404: it is not there.

What a CDN can keep: the data changes once a day. Day files with a revision,
and `/_app/immutable/`, for a year. The live JSON already allows 15 minutes; it
can allow a day if `make refresh` purges the CDN, or add
`stale-while-revalidate`.

## The server

Requests a second, with the middle response time in ms, at 1, 8 and 32 at once.
Two runs of 7 s each, machine load 43 to 184. The load generator ran on the same
machine, and the static files pass through Docker's port forwarding.

| Target | 1 | 8 | 32 |
|---|---|---|---|
| Home page | 358 / 309 (2 ms) | 599 / 993 (6-12 ms) | 390 / 358 (62-66 ms) |
| A place page | 155 / 199 (4-6 ms) | 459 / 999 (7-14 ms) | 710 / 1,014 (26-38 ms) |
| `/today` | 24 / 25 (36 ms) | 109 / 74 (50-98 ms) | 157 / 78 (192-376 ms) |
| `/series/...` | 53 / 47 (17 ms) | 76 / 83 (90-97 ms) | 83 / 88 (350-369 ms) |
| Place today | 28 / 22 (32-40 ms) | 22 / 19 (359-413 ms) | 22 / 18 (1,471-1,671 ms) |
| Day file | 25 / 63 (12-36 ms) | 14 / 59 (77-145 ms) | 56 / 80 (306-553 ms) |

No errors. The day file had single answers of 21.5 s (first run) and 7.6 s and
5.3 s (second); the cause was not looked into.

What limits it: static pages, the machine and the port forwarding. The API, one
Python process with one worker, so calls share one processor core.

## What a release build changes

`make release-build` runs `release-check` and then the same Vite build with
`BATHYS_RELEASE=1`. The code is bundled and minified the same way, so script
and style sizes are not expected to differ; content and pictures that the
release rules leave out would. It was not run.

## Not measured

- The release build, the public server, a CDN, TLS, HTTP/2 and HTTP/3.
- A real phone, a real mobile network, Safari and Firefox.
- Response to taps and typing (INP), memory, battery.
- The Globe's frame rate, and the download and decoding of a day file in the
  browser.
- The other 155 pages, among them the event page and the colophon.
- The effect of any fix above: every gain is an estimate until measured again.
