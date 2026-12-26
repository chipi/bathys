# RFC-019 — The content store: where content, media and masters live, and how a build gets them

> **Status** · Draft v0.5  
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
- Moving a file unpublishes nothing already taken. The public history is
  rewritten last (D218), and what that does and does not achieve is stated
  under Trade-offs.
- No private build of the documentation site. The source packs and reviews
  leave the public documentation with the content.
- The words of the interface (`web/src/lib/strings/`) are code and stay.

## Use cases

- A fresh clone of the public repository builds a small sample site and passes
  every public check, with no access to anything private.
- A machine with access gets the content and every served file with one
  command, and builds the real site.
- An agent writes an article: text, record and source pack go to the content
  repository, its pictures and their masters to theirs; a check fails if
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

**1. Three private repositories for each project, the same on both sites.**

| Repository | Holds | History |
|---|---|---|
| Content | texts and records, translations, the drawings' records and their generation records, source packs and reviews, the mock-up's pages and data | kept for ever: it is the review trail |
| Pictures | every file the site serves that is not code: photographs, our drawings, the mock-up's images, renders, later audio | disposable: made again from the current files when its history grows heavy |
| Masters | the master of each picture | append-only; no build ever holds a credential for it |

Content and pictures are plain git. Masters are in Git LFS, as Orrery's
already are: they are large, written once and never fetched by a build, and
the owner pays for the storage.

Pictures are apart from text on both sites for one reason: git keeps every
version of a file, and a picture that is made again is a whole new file. Text
with fourteen languages grows slowly and its history is wanted; pictures grow
fast and their history is not. Bathys is small today and takes the same
layout, since it grows the same way and a pilot proves only what it shares
with the site it stands for.

**2. The public repository keeps the machine and a sample.** Code, the
schemas in a folder of their own, the checks, and a sample: made-up content
that builds every kind of page, with placeholder images made at test time. A
coverage test walks the schemas and fails when a kind, a property or a listed
value never appears in the sample, or an optional field is never absent. Named
cases keep past faults caught: two table rows that begin alike, a story with
no picture, a planned article, an unreviewed piece hidden in a release, a
record whose file is missing. Every fault the private checks find becomes a
made-up sample case in the same fix. The design documents stay: decisions,
RFCs, visual contracts, recipes, the engineering research.

**One suite, two bodies of content.** No test lives in the content repository.
A test whose claim holds for any valid content runs on the sample in public
and again on the real content in private. A claim that is a fact about the
real content becomes a rule of the content check.

**3. The content repository records the pair last verified.** One file in it
names the commit of the public code its checks last passed against. Its own
CI checks that code out, which needs no credential, brings the served media,
and runs the content check, the release check, the curated import's parse,
the build and the suite on real pages and pictures. A deploy builds a
verified pair.

The record is not a lock on the code. Two things keep the real pair honest.
A change that needs both sides goes branch first: the code on a pushed
branch, the content on a branch whose record names that commit, the private
checks green, then the code landed unchanged and the content after it. And a
scheduled run in the content repository checks the content against the
public head, so a code change that breaks real content shows within a day
though the public checks, on the sample, stayed green.

**4. The content repository holds the media checksums.** Each picture record
carries the served file's SHA-256 and size and the master's SHA-256. These are
the truth. A pull that finds
every checksum has succeeded.

**5. Three behaviours, one small script of our own over plain `git`.**

| Command | What it does |
|---|---|
| `make content-pull` | Brings the content and the served media into one ignored folder, fast-forward only, and checks every media file against its checksum. Where no store is configured it says so and exits clean. A configured store that cannot be read is an error |
| `make content-push` | Pushes masters and pictures first and confirms the remote holds them, then the content. It refuses a served file with no record, and a record with no master or no reason for having none |
| `make content-verify` | Clones the pictures repository afresh, checks every served file against its checksum, and checks through the LFS interface, without downloading, that every master is present on the remote |

The script lives in the public repository, with its tests. It reads the
stores' address from an untracked setting; unset means no store. A build
uses the private checkout where one is present and the sample where none is,
and its first line says which. A release build refuses the sample. `make
serve` builds the two working copies as they stand and prints the pair; it
never pulls, since a pull could collide with uncommitted work.

**6. What a master is.**

| Kind | Master |
|---|---|
| The owner's photograph | the full-size file the owner supplies |
| A photograph by others | the file as downloaded from its source page, before any crop or resize, with the date; the source address stays recorded |
| Our drawing | the generated file before the ground is removed and it is resized, where it still exists |
| A render from providers' data | none: it is rebuilt from the data by its recipe |

The tie between a master and its served file is the pair of checksums.

**7. Withdrawal.** A withdrawn picture leaves its record, the pictures
repository and the masters. The pictures repository is made again from the
current files, which removes the file and its history together: it is
disposable for this reason. A master in LFS is removed by the host's support,
or by making the masters repository again. The record's own history stays in
the content repository, and says what was withdrawn and why.

**8. Bathys is the pilot for Orrery, and the two are identical.** The same
three repositories, the same records with their checksums, the same three
commands, the same checks in the content repository's CI, the same way a
build brings its files: a shallow clone of the content and the pictures
repositories. Only the sizes differ: Orrery's 2.6 GB of served files go up in
pushes under 2 GB. If a measurement shows that a clone of that size is too
slow for a build (Closing evidence 9), the way a build brings pictures changes
on both sites together, to archives for each folder pinned by digest.
Translations are content.

## Alternatives considered

| Alternative | For | Against: the reason it is set aside |
|---|---|---|
| A content management system, loaded at run time | one home, an editing interface | ends prerendered pages and the hermetic build; adds a server and a database to a site of files; the site still shows whatever it shows |
| A database or a library over one as the store of record | queries, an API | agents write content as files and reviews read commits; a database means building history and review again. A derived index can be added later without moving the truth |
| Keep texts and drawings public, move only what is not ours | far less work: no sample content, public CI checks real content for nothing | set aside by the owner's ruling: one rule, code here and content there, with no judgement file by file of what may be public |
| One private repository for everything, masters too | one place | a build's credential reaches the full-size originals |
| Pictures in the content repository | a piece lands in one commit; one repository fewer | right at 190 MB, wrong at 2.6 GB: every re-made picture stays in the text's history, and shedding it rewrites the review trail. A layout only the small site can use is not a pilot |
| Git LFS for served files | one mechanism | every build downloads them against a monthly allowance: a model from recent run counts puts Bathys at 46 to 173 GiB a month |
| Git LFS for masters | Orrery's convention | an object cannot be deleted, so a withdrawal is not real; Orrery's masters once failed to upload unnoticed for want of a hook. Paid storage removes the allowance as an obstacle, not these |
| A git submodule | git pins the commit | publishes the private address in `.gitmodules`; a fork's recursive checkout fails (by reasoning, not run); the pin points the wrong way: code would pin content |
| DVC | checksums and partial pulls built in | has no GitHub remote, so the files leave GitHub |
| git-annex | the most complete tool | symlinks or pointers in the tree, and far more machinery than three commands |
| Archives on releases of a private repository | no download limit; each archive deletable; no history growth | for Bathys a shallow clone is simpler. For Orrery's served files it is a full candidate |
| A container registry, a bucket, a home machine | cheap; a Docker build copies from a registry | the registry is free "currently", by the provider's words; the others are not on GitHub |

## Trade-offs

- **Public tests stop reading real content.** Nineteen test files open content
  files by path today, and others name real entries. Each is sorted by the
  rule above. This is most of the work, and its failure is silent: a claim
  about 261 real files becomes a claim about a handful of made-up ones and
  passes. The defence is to run both bodies of content until the cutover.
- **Checks on real content move to private CI**, which is metered. They are
  light; the cost is to be measured (Closing evidence 8).
- **A public pull request never sees real content.** A fault that only real
  content shows, as two articles did on 2026-12-26, is caught in the content
  repository's CI, after the code merges, unless that CI is also run against
  the pull request by hand.
- **Four repositories move together.** The record of the verified pair and the
  checksums make a mismatch a failed check; an agent still makes several
  commits where it made one, and a piece does not land in a single commit.
- **LFS storage is paid** above the account's allowance, and an LFS object is
  removed only by the host's support or by making its repository again.
- **The published text was offered under CC BY 4.0.** That offer stands for
  every copy already taken. While the site states CC BY 4.0, anyone may copy
  its text and drawings from the pages, with credit: a private repository then
  protects the photographs, others' pictures, the packs and the masters, and
  nothing else.
- **What the rewrite does not do.** The site still publishes every page.
  Copies, clones and archives already made are untouched. Commit messages
  stay, and many name content. Old commits stay fetchable by their hash on the
  host until it collects them, on no published schedule; an old clone that
  merges and pushes would put the history back. Old commits no longer build.
- **An old code commit is not promised its exact content for ever**: a
  withdrawn file is gone, on purpose.

## Open questions

1. What the published site states for its text and drawings: CC BY 4.0 as
   now, or all rights reserved from a stated date. It decides what the private
   side protects.
2. Whether the decisions register goes on quoting titles of content, since it
   stays public.
3. Whether our drawings' masters still exist at the generator.
4. Whether the masters store's "append-only" is a habit or a rule the host
   enforces, which depends on the account's plan.

Decided since v0.3 (D218): the public history is rewritten, last; the mock-up
moves. The recipes are method and stay, with their examples pointing at the
sample.

## Closing evidence

At the gate of part 1, the static site, each as a command and its output:

1. The public repository holds no content: the paths of the boundary list are
   absent, and no stored media checksum appears among its files.
2. From a fresh public clone with no store configured, every public check
   passes and the sample site builds. A run that holds no secret passes. The
   coverage test fails when a schema property is dropped from the sample.
3. With access, one command brings content and media, every media file
   matching its checksum, and the real site builds.
4. The content repository's CI passes against the pinned code: content check,
   release check, build, and the tests that need real pages and pictures.
5. `make content-verify` passes against fresh clones; it fails when a stored
   file is altered, when a master is absent, and when a record names a file
   the remote lacks.
6. Every picture record names a master, or says why it has none.
7. Drills: the pictures repository made again from the current files; one
   picture withdrawn from the record, the pictures repository and the masters;
   the
   working copy's ignored folders emptied and restored byte for byte.
8. The private CI's minutes for a month of content work, measured.
9. For Orrery: a table of its checks, each marked as passing from records
   alone or needing files; and the time and bytes of a pull, measured on a
   stand-in of 2.6 GB with three re-encodes in its history, as a shallow clone
   and as archives.

## The boundary and the order of work

What moves, as paths of today:

| To | Paths |
|---|---|
| Content | `content/` except the schemas; the source packs and reviews under `docs/research/`; `web/mockup/` except its images; the drawings' generation records; the generated TODO list |
| Pictures | `web/mockup/img/` and the ignored picture folder |
| Masters | the masters, at the paths of their served files |
| Stays public | the schemas, moved to a folder of their own; the engineering research; recipes; the decisions register; interface strings |

Slices, each ended by its gate; the public repository stays the only place
content is written until slice 5:

| # | Slice | Gate |
|---|---|---|
| 1 | The private repositories are filled by a rehearsal extraction | each folder's tree hash equals the public one; the verify command passes |
| 2 | The site, the checks and the scripts read content, schemas, research and media from settable roots, defaults unchanged | every check green with the content folder moved outside the tree |
| 3 | The sample and its coverage test; tests sorted family by family; public CI runs the suite on both bodies of content | green on both; no test's count on the real content has dropped |
| 4 | The content repository's checks run on the rehearsal copy | green; a broken content commit goes red; the scheduled run works; minutes measured |
| 5 | The cutover, in one sitting: re-extract, remove from the public head, relink, and the ADR, in the same commit | a fresh clone with no store is green; the real build matches the build before the cutover, file for file |
| 6 | The drills of the closing evidence | each drill's output |
| 7 | The rewrite of the public history | the new head's tree equals the old head's; no moved path remains in any commit |

## How this closes

- ADR: the three private repositories, the sample, the record from content to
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

- v0.5 · 2026-12-26 · One layout for both sites (D220): content, pictures
  and masters each in a private repository of their own, on Bathys as on
  Orrery. Masters go to Git LFS on both, paid for. A draft that put Bathys's
  pictures with its text is set aside in the alternatives, with its reason.
- v0.4 · 2026-12-26 · After a second independent review, and D218. The record
  in the content repository is the pair last verified, with a branch-first
  order for changes on both sides and a scheduled run against the public
  head; a release refuses the sample and a configured store that fails is an
  error; the sample is made-up, with a coverage test and placeholder images;
  one suite runs on two bodies of content; the boundary as paths and the
  order of work as slices; what withdrawal and the rewrite do not achieve.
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
