# RFC-020 — Sharing and search: the head of a page, share pictures, the sitemap

> **Status** · Draft v0.4  
> **TA anchor** · TA §components/web-app · TA §contracts/page-head · TA §constraints/rights-never-inferred  
> **Related** · [RFC-015](RFC-015-web-application.md), [RFC-007](RFC-007-provenance-manifests-and-credits.md), [RFC-012](RFC-012-search.md), [ADR-013](../adr/ADR-013-prerendered-pages-own-origin-and-event-share-picture.md)  
> **Closes into** · ADR-022 (pending)  
> **Closing slice** · Part 1, the static site  
> **Why this is an RFC** · Which pictures a link preview may carry, how they are cut to a card's shape, and which
> pages a search engine is asked to keep each have more than one defensible answer.

## The question

A link to a page of Bathys is pasted into a message, a feed or a search result. What appears there comes from
the page's head, read by a program that runs no script. A search engine finds the pages by following links, or
faster from a list the site hands it.

Three things are open. A preview is fetched by another service, kept there and shown again, cut to that
service's shape and without the caption under the picture on our page: how a picture's credit travels with
it. A card is wide and most pictures are not: what shapes them, when, and where the result is kept. And some
addresses are not pages of their own: a glossary term, an event, a gallery picture, a day on the Globe.

## Use cases

- A reader sends an Atlas entry, a story or a science article to a friend, who sees its name, a line about it
  and a picture before opening it.
- A search engine lists a page under its own name and line, at one address whatever query the reader carried.
- The owner hands a search engine the sitemap after a release.

## Goals

- One head for every page, from one place in the code.
- A unique, lasting address for each thing that has a page.
- No picture shown elsewhere without its credit.
- A reader can pass a page on from the page itself.
- Nothing from a third party in the pages, and no new dependency.

## Constraints

Nothing in this repository states where the site runs. Pages are prerendered (ADR-013). The web app stores
nothing in the browser (TA §constraints/no-browser-storage) and calls its own origin only
(§constraints/own-origin-only). Rights are never inferred (§constraints/rights-never-inferred). A release
shows no unreviewed piece.

## Proposed approach

### The site's address

One build setting, `PUBLIC_BATHYS_SITE_URL`, an origin with no path, from the environment or `web/.env`.
Empty by default. Set, every indexable page names its canonical address and `og:url`, its share picture is an
absolute address, and the build makes the cards of the pictures and writes `sitemap.xml` and `robots.txt`. Empty, the build writes none of these,
says so in one line, and the words of the head stay. A value that is not an origin fails the build. It is read
at build time, so a release is built with it set; `make release-build` passes the environment through.

### The head

`PageHead.svelte` writes it for every page from `head.ts`:

| Field | What it says |
|---|---|
| Title | As the page had it: the piece's name, then "· Bathys"; "Bathys" for Home. `og:title` drops the suffix |
| Description | The record's own line: an entry's `curio`, or its lede's first sentence; a science article's `line`; a story's and a feature article's `dek`; a section's `line`; a catalogue's intro; a page's own line. A page with none gets the site's line. Cut at a word past 300 characters, never written by the build |
| Canonical | The origin and the page's path, with no query |
| `og:type` | `article` for an Atlas entry, a story, a science article and a feature article; `website` otherwise |
| `article:published_time` | A story's `published`; no other record holds such a day |
| Share picture | Below: a card of 1200 by 630, shown as `summary_large_image` |
| Robots | `noindex` on the not-found page and on the one shell of every event |

The Privacy page writes its own title and description; the layout adds the rest of its head.

### Which pictures are offered

Every picture a piece shows may be its share picture, whatever its licence: the owner's decision, which covers
the owner's own photographs and pictures by others. A piece offers the first of its own pictures whose file is
there: an entry's picture, then its gallery; an article's, a story's or a feature article's opening picture.
With none, the page has the site's card. A drawing on a transparent ground is offered like any other, laid on its
pages' ground. Listing pages, Home and the Globe offer no picture of their own.

A preview shows no caption, so the credit is inside the picture. This records what Bathys does; it is not legal
advice, and it gives no one a licence: the photographs stay under the terms of
[the content's licences](https://github.com/chipi/bathys/blob/main/CONTENT-LICENSE.md).

### The card

A card is a JPEG of 1200 by 630 at `/share/p/{id}.jpg`, `{id}` the picture's record. The picture stands whole
above a band of the card's own ground: scaled to fit, never cut, never drawn over, so that a licence which
allows no changed picture is kept. The band holds the credit and the name "bathys":

| Record | Credit on the card |
|---|---|
| A picture | `author_or_credit`, a middle dot, `licence`, as the record gives them |
| A drawing, whose record names no author | "Bathys illustration" and the licence, the line its pages print |
| A render of others' data under `providers-terms` | The author line alone, which names the providers; its terms are a sentence |

A picture with a transparent ground is laid on the ground its pages show it on: a drawing on the paper's cream,
since its ink is dark, and any other picture on the card's dark ground. The page offers no card for a PNG
that holds transparency, as "Which pictures are offered" says.

The letters are 30 pixels high, down to 24 before a third line; a long credit takes more lines and the picture
less height. A credit is never cut short. A letter the font does not hold fails the build.

### Where the card is made

After the build, `web/scripts/postbuild.mjs` reads which cards the built pages name, takes each credit from the
content's records, and `scripts/share_cards.py` draws them with Pillow, from the pictures the build holds. A
card is made from the record as it stands, so none is stale and none is committed. With no site address no page
names a card, so the checks in public CI need no Pillow; with one set, a machine without Pillow fails the
build.

The site's card is drawn into the build by `share-card.mjs`: the name on a ground that darkens with depth,
three depth lines under it.

### Addresses

Entries, catalogues, sections, science articles, stories and feature articles each have a page and an address
that stands (IA §url-structure). Nothing moves. A glossary term is at `/science/glossary#{id}`, a gallery picture at
`?img=`, a place on the Globe at `?hero=`: each is a link a reader can send, and each previews as the page
under it, since a fragment or a query is not read into a prerendered head. An event's page is one shell, so it
previews with the site's card and is kept out of search engines; its own tags are the event share picture's
job (TA §contracts/event-share-picture).

### The sitemap and the robots file

A step after the build (`postbuild.mjs`) reads the built pages. `sitemap.xml` lists each one without
`noindex`, once. A release builds no page for what it hides, so none is listed. There is no `lastmod`: no
record holds the day a page last changed. One file, far under the 50,000 addresses a sitemap may hold.
`robots.txt` allows everything and names the sitemap; `/api/` is not shut, because a search engine that renders
a page reads its figures there. Where a delivery network writes its own `robots.txt`, that one wins and the
sitemap is handed to the search engine by hand.

The same step checks every built page and fails the build on a fault: one title, one description of 20 to 300
characters, its own canonical address and no other, a share picture that is in the build at the size the head
says; with no address set, none of the three.

### The share control

One component, `ShareButton.svelte`, in the top bar of every page and, since an entry's panel covers the bar, in
the panel's head (UXS-003). What it offers is the address the browser shows, with its query, and the page's
title.

- Where the browser has a share sheet, a press opens it. A reader who closes the sheet has answered: nothing
  else happens.
- Where it has none, or the sheet fails, the press copies the address and "Link copied" stands for four seconds.
- Where neither can be had, as on a page read over plain HTTP from another machine, the note says so and shows
  the address to select. Escape or another page removes it.

The note is a live region that stands empty in the page, so that a screen reader announces what appears in it.
While the sheet is open the button takes no second press.

### What stays out

No tracking parameter, no third party's share button or script, no browser storage. No `llms.txt` and no feed.
Structured data is the later slice.

### Structured data, the later slice

JSON-LD written beside the tags, its shape checked by a test: `BreadcrumbList` on entries, sections and
articles; `Article` on stories, science articles and feature articles, with the date only where the record
holds one; `WebSite` on Home. No `Dataset`: a dataset entry invites download and re-use, and Bathys offers
neither and shows a provider's values only where its terms allow.

## Alternatives considered

- **A production address written in the code**, as the sister project Orrery does. Set aside: this repository
  does not say where the site runs, and a copy of the site would claim to be the original.
- **Share stubs**, a second prerendered page per thing with its own tags that forwards a reader, as Orrery
  does. Set aside: Orrery needs them because its things open by query on one page. Each thing here has a page
  of its own.
- **A sitemap written from the content's list of records.** Set aside: it holds the build's publishing rules a
  second time, and can name a page the build did not make. The built pages are the list.
- **Tags added to the built HTML by a script.** Set aside: the pages would differ from what the code renders,
  and a change of page in the browser would leave the old tags.
- **Cards drawn in a browser** from a template, as Orrery does, with the title on the card. Set aside: the web
  build has no browser.
- **An image library for the web build** (`sharp`). Set aside: a new dependency, where Pillow is approved and
  draws the letters too.
- **Cards made once in the picture pipeline** and kept beside the stored sizes. Set aside: a credit corrected
  in a record would leave the old one on the card until the pipeline ran again, and hundreds of files would
  stand in the pictures repository.
- **A picture cut to fill the card** round its focal point. Set aside: some licences allow no changed picture,
  and Bathys shows the photographs under them unmodified.
- **Only the pictures whose terms ask for no credit**, the rule of the first draft. Set aside by the owner's
  decision: most pages had the site's card.
- **Every picture with its credit in `og:image:alt`.** Set aside: no service is bound to show that text.
- **No share control**, since every browser shares or copies the address it shows. Set aside by the owner's
  decision.

## Trade-offs

A picture that is not wide stands between two bands of dark ground. A service keeps a card after Bathys has
removed the picture, the credit with it. The build of a release needs Python with Pillow, and public CI, which
sets no address, draws no card: the drawing is tested where Pillow is, and the choice of cards everywhere. The
build fails on a head that is wrong, which a writer can cause with a record whose picture is missing from the
build.

## Open questions

- Should Home and the listing pages offer a picture?
- Should a glossary term get a page of its own?
- Which day is a page's `lastmod`, if a record is to hold one?

Events stay out of search engines, as the not-found page does.

## Closing evidence

A release build with the address set passes the check of the built pages; a link to an entry, a story and a
science article, pasted into two services, shows the name, the line and the card with its credit legible; a search engine accepts
the sitemap. The gate of Part 1.

## How this closes

ADR-022 locks the address setting, the card with its credit, the share control, and the sitemap built from the
pages.

## Links

- [IA §url-structure](../uxs/BA_IA.md#url-structure), [IA §entry-points](../uxs/BA_IA.md#entry-points)
- [TA §contracts/page-head](../adr/BA_TA.md#page-head)
- [The content's licences](https://github.com/chipi/bathys/blob/main/CONTENT-LICENSE.md)

## Changelog

- v0.4 · 2026-12-28 · §the card: a transparent picture is laid on its pages' ground, not on whatever stands under
  its transparency.
- v0.3 · 2026-12-27 · A glossary term's address is on the glossary's own page.
- v0.2 · 2026-12-27 · By the owner's decisions: every picture may be a share picture, on a card made at build
  time with its credit drawn into it, and every page has a share control. The rule by licence is gone.
- v0.1 · 2026-12-27 · Draft, with the first slice built: the head, the share pictures as stored, the site's
  card, the sitemap, the robots file and the check of the built pages.
