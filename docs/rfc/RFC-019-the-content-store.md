# RFC-019 — The content store: where content, media and masters live, and how a build gets them

> **Status** · Draft v0.3  
> **TA anchor** · TA §constraints/hermetic-build · TA §constraints/no-provider-data-in-repo · TA §contracts/curated-files · TA §components/picture-ladder  
> **Related** · [ADR-004](../adr/ADR-004-curated-content-as-files.md), [ADR-007](../adr/ADR-007-how-a-picture-is-chosen.md), [ADR-019](../adr/ADR-019-content-is-files-in-two-families.md), RFC-016 (development and operations)  
> **Closes into** · ADR (pending)  
> **Closing slice** · Part 1, the static site  
> **Why this is an RFC** · Content can live in several places and reach a build in several ways; each choice trades loss, exposure, cost and effort differently, and the choice binds a second, far larger site.

## The question

The public repository holds code and content together. The owner rules (D216,
D217) that it holds code only: all content lives on the private side, on
GitHub, and the build and deploy flow takes it from there. The same line
already divides the platform's code from its data. Masters are kept from now
on, and the design must fit the sister project, Orrery, which serves about
sixteen times as many bytes of pictures and keeps 10 GB of masters.

What counts as content, and where it is today:

| Kind | Rights | Today |
|---|---|---|
| Texts and records: entries, articles, stories, glossary, picture and drawing records (261 files, 1.7 MB) | ours, published under CC BY 4.0 | public repository |
| Source packs and reviews of each piece (189 files, 4 MB) | ours, with quotations | public repository |
| Our drawings, as processed files (76 files, 30 MB) | ours, CC BY 4.0 | public repository |
| The mock-up with its copies of content | ours | public repository |
| The owner's photographs | all rights reserved, shown by permission (D202) | one working copy only |
| Photographs and images by others | each its own terms | one working copy only |
| Finished renders from providers' data | the provider's terms | one working copy only |
| Masters of any picture | as the picture | not kept |

The last four rows are 230 files, 162 MB, in an ignored folder: a lost disk
loses them, and a clean checkout builds a site with our drawings only.

Two things are true whatever is decided. The site publishes what it shows; a
private repository changes who can take the files in bulk, not who can read a
page. And what a public history already holds stays there until that history
is rewritten.

The question is the shape of the private side, how the two sides meet in a
build, and the tool, if any, that drives it.

## Non-goals

- No page loads content at run time (TA §constraints/hermetic-build). The site
  stays static files.
- No editing interface, accounts or workflow engine. Content stays files that
  agents write and reviews read by commit (ADR-004, ADR-019); only the
  repository they sit in changes.
- Nothing already published is unpublished by moving a file. Rewriting the
  public history is a forced push, a separate decision of the owner's (Open
  questions).

## Use cases

- A fresh clone of the public repository builds a small sample site and passes
  every public check, with no access to anything private.
- A machine with access gets the content and every served file with one
  command, and builds the real site.
- An agent writes an article: text, record and source pack go to the content
  repository; a photograph's files go to the media stores; a check fails if
  one is missing.
- A deploy builds one named pair: a commit of the code and a commit of the
  content.
- A picture is withdrawn: its record names every file to delete, and the
  deletion is real.

## Goals

1. The public repository contains no content: code, schemas, sample content,
   tests and design documents only.
2. No content file exists in one place only.
3. Content keeps its history and its review by commit.
4. A build is a named pair of commits, and the content side says, file by
   file, which media it must contain.
5. The stores prove what they hold, against checksums, on the remote.
6. Every picture has a master, tied to its served file by checksum.
7. A credential that a build holds cannot reach a master.
8. One contract carries Orrery: about 21,000 served files (2.6 GB) at fixed
   paths, audio and textures, 14 locales of text, 10 GB of masters.

## Constraints

- TA §constraints/hermetic-build: a build makes no network call; what it needs
  is brought by a separate command before it.
- AGENTS.md, public-safe content: no private repository name in this
  repository, and deployment configuration is described only as a boundary.
- GitHub passes no secret to a workflow started from a fork's pull request or
  by Dependabot; a workflow's own token reads only its own repository. A
  workflow in a private repository reads a public one freely.
- GitHub's limits, read on 2026-12-26: a file at most 100 MB, a push at most
  2 GB, a repository "ideally less than 1 GB" and strongly under 5 GB; a
  release asset under 2 GiB. Workflows are free in public repositories and
  metered in private ones beyond a monthly allowance.
- Git LFS, same date: 10 GiB of storage and of download a month for the whole
  account, then a price per GiB; an object is removed only by deleting its
  repository or asking support. Orrery's masters use at least 9.1 GiB. The
  owner pays for storage where needed, so the allowance is a cost, not a wall,
  once a payment method and a spending limit above zero are set.

## Proposed approach

**1. Three private repositories for each project, by how each kind changes.**

| Repository | Holds | History |
|---|---|---|
| Content | texts, records, source packs, reviews, the mock-up | kept for ever: it is the review trail |
| Served media | every file the site serves that is not code: photographs, our drawings, renders, later audio | disposable: squashed or rebuilt at will |
| Masters | the master of each picture | append-only; no build ever holds a credential for it |

All plain git for Bathys: every file is under 100 MB.

**2. The public repository keeps the machine and a sample.** Code, schemas,
the checks, and a small set of made-up sample content with a few of our own
drawings, enough to build every kind of page. Public tests read the sample.
The design documents stay: decisions, RFCs, visual contracts, recipes.

**3. The content repository pins the code, not the reverse.** One file in it
names the commit of the public code its checks last passed against. Its own
CI checks that code out, which needs no credential, brings the served media,
and runs the content check, the release check, the build and the tests that
need real pages and pictures. Every check that needs content therefore runs,
on every content change, where the content is. A deploy builds that pair.

**4. The content repository holds the media checksums.** Each picture record
carries the served file's SHA-256 and size and the master's SHA-256. These are
the truth; the served store's commit is a hint for speed. A pull that finds
every checksum has succeeded.

**5. Three behaviours, one small script of our own over plain `git`.**

| Command | What it does |
|---|---|
| `make content-pull` | Brings the content and the served media into ignored folders and checks every media file against its checksum. With no access it says so and exits clean: the build then uses the sample |
| `make content-push` | Pushes media to the stores first, confirms the remote holds them, then the records. It refuses a file with no record |
| `make content-verify` | Clones the stores afresh, checks every file, and checks that every master is present on the remote |

The script lives in the public repository, with its tests. `make serve` runs
the pull before the build.

**6. What a master is.**

| Kind | Master |
|---|---|
| The owner's photograph | the full-size file the owner supplies |
| A photograph by others | the file as downloaded from its source page, before any crop or resize, with the date; the source address stays recorded |
| Our drawing | the generated file before the ground is removed and it is resized, where it still exists |
| A render from providers' data | none: it is rebuilt from the data by its recipe |

The tie between a master and its served file is the pair of checksums.

**7. Withdrawal.** A withdrawn picture leaves its record, both media stores and
their histories. The served store is squashed; the masters store has the one
file's history removed.

**8. Orrery, by the same contract.** The contract is the three kinds of
repository, the checksums and the three behaviours; the transport may differ.
Its served files travel as a shallow clone or as archives for each folder,
pinned by digest, on releases of a private repository: decided by measurement
(Closing evidence 9). Its masters may stay in LFS, paid for. Its translations
are content.

## Alternatives considered

| Alternative | For | Against: the reason it is set aside |
|---|---|---|
| A content management system, loaded at run time | one home, an editing interface | ends prerendered pages and the hermetic build; adds a server and a database to a site of files; the site still shows whatever it shows |
| A database or a library over one as the store of record | queries, an API | agents write content as files and reviews read commits; a database means building history and review again. A derived index can be added later without moving the truth |
| Keep texts and drawings public, move only what is not ours | far less work: no sample content, public CI checks real content for nothing | set aside by the owner's ruling: one rule, code here and content there, with no judgement file by file of what may be public |
| One private repository for everything | one place | media history bloats the review trail; a build's credential reaches the masters; a withdrawal cannot squash without losing text history |
| Git LFS for served files | one mechanism | every build downloads them against a monthly allowance: a model from recent run counts puts Bathys at 46 to 173 GiB a month |
| Git LFS for masters | Orrery's convention | an object cannot be deleted, so a withdrawal is not real; Orrery's masters once failed to upload unnoticed for want of a hook. Paid storage removes the allowance as an obstacle, not these |
| A git submodule | git pins the commit | publishes the private address in `.gitmodules`; a fork's recursive checkout fails (by reasoning, not run); the pin points the wrong way: code would pin content |
| DVC | checksums and partial pulls built in | has no GitHub remote, so the files leave GitHub |
| git-annex | the most complete tool | symlinks or pointers in the tree, and far more machinery than three commands |
| Archives on releases of a private repository | no download limit; each archive deletable; no history growth | for Bathys a shallow clone is simpler. For Orrery's served files it is a full candidate |
| A container registry, a bucket, a home machine | cheap; a Docker build copies from a registry | the registry is free "currently", by the provider's words; the others are not on GitHub |

## Trade-offs

- **Public tests stop reading real content.** Between 15 test files that open
  content files by path and about 43 that name real entries are rewritten onto
  the sample. This is most of the work.
- **Checks on real content move to private CI**, which is metered. They are
  light; the cost is to be measured (Closing evidence 8).
- **A public pull request never sees real content.** A fault that only real
  content shows, as two articles did on 2026-12-26, is caught in the content
  repository's CI, after the code merges, unless that CI is also run against
  the pull request by hand.
- **Four repositories move together.** The pins and checksums make a mismatch a
  failed check; an agent still makes several commits where it made one.
- **The published text was offered under CC BY 4.0.** That offer stands for
  every copy already taken, and the site's own licence statement is a separate
  choice from where the files sit.
- **An old code commit is not promised its exact content for ever**: a
  withdrawn file is gone, on purpose.

## Open questions

1. Whether the public history is rewritten to remove the content already in
   it. The repository has no forks and little history; it is as cheap now as it
   will be. It is a forced push to the main branch.
2. Whether the mock-up moves with the content or stays as a public prototype.
3. Whether the recipes, which say how a piece is written, are method (public,
   proposed) or content.
4. What licence the published site states for its text and drawings once the
   files are private: CC BY 4.0 as now (proposed), or another.
5. Whether our drawings' masters still exist at the generator.
6. Whether every past pair must rebuild exactly, or the current one
   (proposed).

## Closing evidence

At the gate of part 1, the static site, each as a command and its output:

1. The public repository's `content/` holds only the sample; no stored media
   checksum and no real entry id appears among its files.
2. From a fresh public clone with no access, every public check passes and the
   sample site builds. A pull request from a fork passes.
3. With access, one command brings content and media, every media file
   matching its checksum, and the real site builds.
4. The content repository's CI passes against the pinned code: content check,
   release check, build, and the tests that need real pages and pictures.
5. `make content-verify` passes against fresh clones; it fails when a stored
   file is altered, when a master is absent, and when a record names a file
   the remote lacks.
6. Every picture record names a master, or says why it has none.
7. Drills: the served store deleted and rebuilt from a working copy; one
   picture withdrawn from the record, both stores and their histories; the
   working copy's ignored folders emptied and restored byte for byte.
8. The private CI's minutes for a month of content work, measured.
9. For Orrery: a table of its checks, each marked as passing from records
   alone or needing files; and the time and bytes of a pull, measured on a
   stand-in of 2.6 GB with three re-encodes in its history, as a shallow clone
   and as archives.

## How this closes

- ADR: the three kinds of repository, the sample, the pin from content to
  code, the checksums, the three behaviours and withdrawal. It supersedes
  ADR-004 and ADR-019 where they place content files in this repository, and
  D24.
- TA: §constraints/hermetic-build names the pull; §contracts/curated-files
  says where the files live; `CONTENT-LICENSE.md` and the recipes follow.
- Orrery takes the contract through its own decision record.

## Links

- [TA §constraints/hermetic-build](../adr/BA_TA.md)
- [The picture recipe](../recipes/picking-pictures.md), [the house-graphics recipe](../recipes/house-graphics.md)
- GitHub Docs, read 2026-12-26: repository limits; about releases; Git LFS
  billing; removing files from Git LFS; using secrets in GitHub Actions;
  billing for GitHub Actions.

## Changelog

- v0.3 · 2026-12-26 · The owner rules that the public repository holds code
  only (D217). Texts, records, source packs and our drawings join the private
  side; a content repository keeps their history and pins the code it is
  checked against; public tests read a sample; storage is paid where needed.
- v0.2 · 2026-12-26 · After an independent review. Masters leave LFS for a
  repository no build can read; checksums are the truth and the store's commit
  a hint; non-goals; withdrawal; closing evidence rewritten; figures
  corrected.
- v0.1 · 2026-12-26 · First draft, from a study of both sites and of GitHub's
  limits and prices as they read today.
