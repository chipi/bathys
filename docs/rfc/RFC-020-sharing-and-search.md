# RFC-020 — Sharing and search: the head of a page, share pictures, the sitemap

> **Status** · Draft v0.1  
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
service's shape and without the caption under the picture on our page: which of our pictures may travel like
that. A card is wide and most pictures are not: what cuts them, when, and where the result is kept. And some
addresses are not pages of their own: a glossary term, an event, a gallery picture, a day on the Globe.

## Use cases

- A reader sends an Atlas entry, a story or a science article to a friend, who sees its name, a line about it
  and a picture before opening it.
- A search engine lists a page under its own name and line, at one address whatever query the reader carried.
- The owner hands a search engine the sitemap after a release.

## Goals

- One head for every page, from one place in the code.
- A unique, lasting address for each thing that has a page.
- No picture offered for re-use beyond what its terms allow.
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
absolute address, and the build writes `sitemap.xml` and `robots.txt`. Empty, the build writes none of these,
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
| Share picture | Below. `summary_large_image` for a wide one, `summary` for one narrower than 1.2 to 1 |
| Robots | `noindex` on the not-found page and on the one shell of every event |

The Privacy page writes its own title and description; the layout adds the rest of its head.

### Which pictures may be offered

| The picture's terms | Offered | Why |
|---|---|---|
| Public domain, CC0 | Yes | Nothing is asked of who shows it again |
| Our own drawings, and our own pictures under CC BY 4.0 | Yes | Bathys is the licensor; a drawing with a transparent ground is left out, since a service lays it on a colour of its own |
| CC BY, others' | No | The credit must go with it, and a preview shows none |
| CC BY-SA | No | As CC BY; a cut picture is also an adapted one, and Bathys shows these unmodified |
| Non-commercial (CC BY-NC, BY-NC-SA) | No | The services that show previews are commercial, and these pictures stay ones that can be removed in one pass; a copy kept elsewhere cannot |
| The owner's photographs, all rights reserved | No, until the owner says otherwise | The permission is for Bathys only, and a preview is shown by another service |
| Renders of providers' data | No | A picture that travels needs the providers' credit inside it ([the terms as read](../research/2026-12-27-globe-still-and-providers-terms.md)) |

A piece offers the first of its own pictures that may be offered: an entry's picture, then its gallery; an
article's, a story's or a feature article's opening picture. With none, the page has the site's card. The
table is a rule about what a preview is, read conservatively; it is not legal advice.

### The picture's shape and file

A picture is offered as it is stored: its own file where that is a JPEG or PNG of at most 1 MB, which every
service reads, else its stored WebP copy up to 1200 pixels wide. The service cuts it to its shape.

The later slice makes a card of 1200 by 630 for each offerable picture in the picture pipeline
(`scripts/picture_ladder.py`, Pillow), cut round the picture's focal point, kept beside the other sizes and
copied by the build. It changes the stored sizes of every offerable picture at once, so it is run over the
pictures repository in the same session that lands it, or the content gates fail on stale sizes.

The site's card is drawn into the build by `share-card.mjs`: the name on a ground that darkens with depth,
three depth lines under it. No picture is committed.

### Addresses

Entries, catalogues, sections, science articles, stories and feature articles each have a page and an address
that stands (IA §url-structure). Nothing moves. A glossary term stays at `/science#{id}`, a gallery picture at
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

### What stays out

No tracking parameter, no third party's share button or script, no browser storage. No share control in
version 1: every browser and phone shares or copies the address it shows, and each thing with a page has one.
No `llms.txt` and no feed. Structured data is the later slice.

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
- **Cards drawn in a browser** from a template, as Orrery does, with title and credit on the card. It would
  let CC BY pictures travel with their credit. Set aside for now: the web build has no browser, and hundreds of
  card files would be made again with every change of the template.
- **An image library for the web build** (`sharp`). Set aside: a new dependency, where the pipeline that makes
  the sizes has one.
- **Every picture with its credit in `og:image:alt`.** Set aside: no service is bound to show that text.

## Trade-offs

Many pages share the site's card: most pictures of Bathys are under terms that ask for a credit, or are the
owner's. Until the cut cards exist a service cuts a picture where it likes. The build now fails on a head that
is wrong, which a writer can cause with a record whose picture is missing from the build.

## Open questions

- May the owner's photographs be share pictures?
- Should CC BY pictures travel on a card with the credit drawn into it?
- Should events be indexed, and should a glossary term get a page of its own?
- Which day is a page's `lastmod`, if a record is to hold one?

## Closing evidence

A release build with the address set passes the check of the built pages; a link to an entry, a story and a
science article, pasted into two services, shows the name, the line and the picture; a search engine accepts
the sitemap. The gate of Part 1.

## How this closes

ADR-022 locks the address setting, the rule of which pictures may be offered, and the sitemap built from the
pages.

## Links

- [IA §url-structure](../uxs/BA_IA.md#url-structure), [IA §entry-points](../uxs/BA_IA.md#entry-points)
- [TA §contracts/page-head](../adr/BA_TA.md#page-head)
- [The content's licences](https://github.com/chipi/bathys/blob/main/CONTENT-LICENSE.md)

## Changelog

- v0.1 · 2026-12-27 · Draft, with the first slice built: the head, the share pictures as stored, the site's
  card, the sitemap, the robots file and the check of the built pages.
