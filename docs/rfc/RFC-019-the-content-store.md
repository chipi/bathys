# RFC-019 — The content store: where content, media and masters live, and how a build gets them

> **Status** · Closed v0.9 into [ADR-020](../adr/ADR-020-content-lives-in-private-repositories.md)  
> **TA anchor** · TA §constraints/hermetic-build · TA §constraints/no-provider-data-in-repo · TA §contracts/curated-files · TA §components/picture-ladder  
> **Related** · [ADR-004](../adr/ADR-004-curated-content-as-files.md), [ADR-007](../adr/ADR-007-how-a-picture-is-chosen.md), [ADR-019](../adr/ADR-019-content-is-files-in-two-families.md), RFC-016 (development and operations)  
> **Closes into** · [ADR-020](../adr/ADR-020-content-lives-in-private-repositories.md)  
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

The last four rows were 230 files, 162 MB, in one folder that git ignores: a lost disk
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
| Pictures | every file the site serves that is not code: photographs, our drawings, the mock-up's images, renders, later audio, each with the smaller sizes made from it | disposable: made again from the current files when its history grows heavy |
| Masters | the master of each picture | append-only, except for a withdrawal; no build ever holds a credential for it |

Content and pictures are plain git. Masters are in Git LFS, as Orrery's
already are: they are large, written once and never fetched by a build, and
the owner pays for the storage. A stopped LFS budget stops pushes of masters
and nothing else, since no build uses LFS.

Pictures are apart from text on both sites for one reason: git keeps every
version of a file, and a picture that is made again is a whole new file. Text
with fourteen languages grows slowly and its history is wanted; pictures grow
fast and their history is not.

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

**3. Sibling clones.** The content and pictures repositories are cloned beside
the code, as ordinary working copies; the settable roots point at them.
Agents write and commit there with plain git. A session stays rooted in the
code repository, where the skills, recipes, checks and commands are; each
private repository carries a short guide of its own. The skills and recipes
speak of the roots, not of fixed folders.

**4. The sizes are made once and stored (D221).** The smaller sizes of a
picture are made locally, by the ladder script, when the picture is added or
changed, and are committed to the pictures repository beside it, as Orrery
does. A build encodes nothing.

**5. What ties the three together.**

- Each picture and drawing record carries the served file's SHA-256 and size
  and its master's SHA-256, or the reason it has no master. A served file has
  a record or sits on a short list of exemptions with reasons.
- The content repository records the root tree of the pictures repository it
  goes with: one line that fixes every served file and survives that
  repository being made again.
- The pair last verified, a commit of the code and a commit of the content,
  is the one whose silent job is green. A deploy builds only such a pair.

The checks on real content run in two places, and the private repositories
run nothing: they are storage. The push command runs them on the machine that
pushes and refuses a push that fails. Then a job in the public repository,
which the host does not meter, brings the content and the pictures with a
read-only credential and runs the content check, the release check, the
curated import's parse, the build and the suite on real pages and pictures
(D223). It runs on pushes to the main branch, nightly and when the push
command starts it, never on a pull request. Its log is public, so it is
silent: one wrapper captures everything the real content could print and
shows only pass or fail and a count; the job stores no artifact and no
cache, and a test fails if either is added. A failure names the pair, and
the pair is run again locally to see why.

The record is not a lock on the code. A change that needs both sides goes
branch first: the code on a pushed branch, the content on a branch checked
against it, then the code landed unchanged and the content after it. Landing
a code change starts the private check on that commit and watches it; a
daily run against the public head is the backstop.

**6. Three commands, one small script of our own over plain `git`.**

| Command | What it does |
|---|---|
| `make content-pull` | Clones what is absent. Content: fast-forward only, which refuses a working copy with uncommitted work. Pictures: brought to the recorded tree and checked against it, after refusing if the local copy holds an uncommitted file. Where no store is configured it says so and exits clean. A configured store that cannot be read is an error |
| `make content-push` | Pushes masters first, with `git lfs push` run by the script itself, and asks the LFS interface for every object before going on; then pictures; then content. It refuses a served file with no record or exemption, and a record with no master or reason |
| `make content-verify` | Clones the pictures repository afresh and checks its tree and every file's checksum; asks the LFS interface, without downloading, that every master is present |

The script lives in the public repository, with its tests. It reads each
repository's address from an untracked setting; unset means no store. A build
uses the sibling clones where they are present and the sample where they are
not, and its first line says which. A release build refuses the sample and a
content working copy that is uncommitted or unpushed, and writes the pair
into the built site. `make serve` builds the working copies as they stand
and never pulls.

Two checks stand behind the commands, because a plain `git push` goes round
them: the silent job fails on a pictures tree that does not match, and a
scheduled job in the masters repository reads the content records with a
read-only key and fails on a missing master. That credential points the safe
way: nothing that builds can read a master.

**Making the pictures repository again** is one script: it builds a fresh
history from the current files, pushes it in parts under 2 GB to a side
branch, and moves the main branch in one small push, so a build never clones
half a repository.

**7. What a master is.**

| Kind | Master |
|---|---|
| The owner's photograph | the largest file to hand: the camera original where the owner supplies it, otherwise the largest size the owner's site serves, and the record says which |
| A photograph by others | the file as downloaded from its source page, before any crop or resize, with the date; the source address stays recorded |
| Our drawing | the generated file before the ground is removed and it is resized, where it still exists |
| A render from providers' data | none: it is rebuilt from the data by its recipe |

**8. Withdrawal, in two grades.** *Withdrawn*, the default: the picture leaves
its record, the site, the current files of the pictures repository and the
masters. *Purged*, on a legal demand: the pictures repository is deleted and
created again from the current files; the master's LFS object is removed by
the host's support, or the masters repository is made again; a list says
which purges are still pending. Other copies are named and dealt with: the
archive of the public repository as it stood, and working copies. The
record's own history stays in the content repository, and says what was
withdrawn and why.

**9. Bathys is the pilot for Orrery, and the two are identical** in layout,
records, commands, checks and the way a build brings its files: a shallow
clone of the content and the pictures repositories. If a measurement shows
that a clone of Orrery's size is too slow for a build (Closing evidence 9),
the way a build brings pictures changes on both sites together, to archives
for each folder pinned by digest. Translations are content.

One thing differs, and is named: Orrery's cutover is
its own: it has forks, and its masters are public LFS objects today, which a
rewrite of history does not remove. Its masters are not copied to a private
repository before that cutover is decided, since LFS storage is one-way.

## Alternatives considered

| Alternative | For | Against: the reason it is set aside |
|---|---|---|
| A content management system, loaded at run time | one home, an editing interface | ends prerendered pages and the hermetic build; adds a server and a database to a site of files; the site still shows whatever it shows |
| A database or a library over one as the store of record | queries, an API | agents write content as files and reviews read commits; a database means building history and review again. A derived index can be added later without moving the truth |
| Keep texts and drawings public, move only what is not ours | far less work: no sample content, public CI checks real content for nothing | set aside by the owner's ruling: one rule, code here and content there, with no judgement file by file of what may be public |
| One private repository for everything, masters too | one place | a build's credential reaches the full-size originals |
| Pictures in the content repository | a piece lands in one commit; one repository fewer | right at 190 MB, wrong at 2.6 GB: every re-made picture stays in the text's history, and shedding it rewrites the review trail. A layout only the small site can use is not a pilot |
| The smaller sizes made at each build | nothing derived is stored | Orrery stores them and its CI never encodes; identical wins, and a build that encodes nothing is faster (D221) |
| Git LFS for served files | one mechanism | every build downloads them, paid by the gigabyte: a model from recent run counts puts Orrery at tens to hundreds of dollars a month |
| Masters in plain git | no LFS, real deletion by a rewrite | right at 0.6 GB, wrong at 10 GB, the host's advised ceiling for a repository. LFS is taken on both sites, with its limit on deletion stated under withdrawal and three guards against a failed upload |
| A git submodule | git pins the commit | publishes the private address in `.gitmodules`; a fork's recursive checkout fails (by reasoning, not run); the pin points the wrong way: code would pin content |
| DVC | checksums and partial pulls built in | has no GitHub remote, so the files leave GitHub |
| git-annex | the most complete tool | symlinks or pointers in the tree, and far more machinery than three commands |
| Archives on releases of a private repository | no download limit; each archive deletable; no history growth | a shallow clone is simpler. It is the fallback for both sites if a measured clone proves too slow |
| A container registry, a bucket, a home machine | cheap; a Docker build copies from a registry | the registry is free "currently", by the provider's words; the others are not on GitHub |

## Trade-offs

- **Public tests stop reading real content.** Nineteen test files open content
  files by path today, and others name real entries. Each is sorted by the
  rule above. This is most of the work, and its failure is silent: a claim
  about 261 real files becomes a claim about a handful of made-up ones and
  passes. The defence is to run both bodies of content until the cutover.
- **The silent job cannot be read.** It costs nothing, but a failure shows no
  detail in its log; the pair is run again locally. A step that prints
  content into a public log would be a leak, so a test guards the wrapper.
- **A public pull request never sees real content.** A fault that only real
  content shows, as two articles did on 2026-12-26, is caught by the silent
  job on the main branch, after the code merges, or locally before.
- **Four repositories move together.** The record of the verified pair and the
  checksums make a mismatch a failed check; an agent still makes several
  commits where it made one, and a piece does not land in a single commit.
- **LFS storage is paid** above the account's allowance, and an LFS object is
  removed only by the host's support or by making its repository again.
- **Orrery's pictures repository is born at 2.6 GB**, above the host's "ideally
  less than 1 GB", and one bulk re-encode doubles it: making it again is a
  step of every bulk re-encode there.
- **The documentation site loses the source packs.** It serves them today, with
  a full-text index. The cutover removes them and redeploys; copies held by
  search engines and archives are out of reach.
- **The public documents still name pieces.** The decisions register and commit
  messages stay public (Open questions).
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
4. The silent job passes on a pair: content check, release check, build, and
   the tests that need real pages and pictures. Its log holds no line of
   content when a check is made to fail on purpose.
5. `make content-verify` passes against fresh clones; it fails when a stored
   file is altered, when a master is absent, and when a record names a file
   the remote lacks.
6. Every picture record names a master, or says why it has none.
7. Drills: the pictures repository made again from the current files; one
   picture withdrawn from the record, the pictures repository and the masters;
   the
   sibling clones removed and brought back byte for byte.
8. The host's bill shows no minutes for the private repositories after a
   month of content work.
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
| Stays public | the schemas, moved to a folder of their own; the engineering research; recipes; interface strings |

Slices, each ended by its gate; the public repository stays the only place
content is written until slice 7:

| # | Slice | Gate |
|---|---|---|
| 1 | Rehearsal: content extracted with its history, without images; the pictures repository holds every served file as one commit; the masters repository under LFS | each content folder's tree hash equals the public one; every served file's checksum equals the working copy's; every master answers from the LFS interface |
| 2 | Settable roots, defaults unchanged; the schemas in a folder of their own | every check green with the content folder moved outside the tree |
| 3 | Checksums on drawing records; a master or a reason on every record; the stored sizes; the pictures tree recorded; the list of research pages that stay | the content check fails on a record without |
| 4 | The three commands on sibling clones; the make-again script; skills and recipes speak of roots | verify passes on a fresh clone and fails on three tampers; a pull survives the repository being made again |
| 5 | The sample and its coverage test; tests sorted; public CI runs the suite on both bodies of content | green on both; no test's count on the real content has dropped |
| 6 | The silent job on real content; the masters-side check; the job started by a push of content and by a code landing | green; a broken content commit goes red; no content in its log; clone time measured |
| 7 | The cutover, in one sitting: content extracted again, removed from the public head, the documentation site's navigation and links, and the ADR, in the same commit | a fresh clone with no store is green; the real build matches the build before, file for file; the old addresses of the source packs on the documentation site answer "not found" |
| 8 | The drills, with the masters repository made again and the rewrite rehearsed on a throwaway private copy | each drill's output |
| 9 | The rewrite of the public history: content, the source packs under every past name, the whole mock-up, the generation records, the TODO list | the new head's tree equals the old head's; no moved path remains in any commit; a list of distinctive content strings is absent from all history |

The forced push of slice 9 cannot be undone. Immediately before it the
repository is mirrored again to its private archive, the mirror's head is
compared with the public one, and a verified bundle of the whole history is
kept in two places.

## How this closes

- ADR: the three private repositories, the stored sizes, the sample, the record from content to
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

- v0.9 · 2026-12-27 · The decisions register leaves the public repository for the private content, by
  the owner's decision after the close (D239): the public documents state what is decided. The table of
  what stays public no longer lists it, and the open point on the register quoting titles is settled by the
  move.
- v0.8 · 2026-12-27 · Closed into ADR-020 at its gates: the drills ran, the public history was rewritten, and
  every workflow is green on the rewritten head.

- v0.7 · 2026-12-27 · Slice 7, the cutover, is done (D226): a fresh copy with no store is green on the sample, and
  the real build matches the build before it file for file, `release.json` apart, which now names the pair. The
  old addresses of the source packs on the documentation site are checked after the site is published. The ADR
  is not written: the RFC closes after the drills.
- v0.6 · 2026-12-26 · After a third independent review of the identical
  layout at both sites' sizes, and D221. Sibling clones in place of an ignored
  folder; the sizes of a picture made once and stored, on both sites; the
  pictures repository's tree recorded by the content; who writes the verified
  pair; guards on LFS uploads and a masters-side check; withdrawal in two
  grades; a make-again script that pushes in parts; the two named differences
  between the sites; the documentation site at the cutover; nine slices.
  The checks on real content run on the pushing machine and then in a silent
  job of the public repository, unmetered; the private repositories run
  nothing (D223).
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
