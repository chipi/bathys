# RFC-019 — The media store: where picture files and their masters live, and how a build gets them

> **Status** · Draft v0.2  
> **TA anchor** · TA §constraints/hermetic-build · TA §constraints/no-provider-data-in-repo · TA §contracts/curated-files · TA §components/picture-ladder  
> **Related** · [ADR-004](../adr/ADR-004-curated-content-as-files.md), [ADR-007](../adr/ADR-007-how-a-picture-is-chosen.md), [ADR-019](../adr/ADR-019-content-is-files-in-two-families.md), RFC-016 (development and operations)  
> **Closes into** · ADR (pending)  
> **Closing slice** · Part 1, the static site  
> **Why this is an RFC** · Media files can live in several places and reach a build in several ways; each choice trades loss, exposure, cost and effort differently, and the choice binds a second, far larger site.

## The question

The code and the text of Bathys are public. Its media files are of four kinds,
and only one of them belongs in a public repository:

| Kind | Rights | In the public repository today |
|---|---|---|
| Our drawings | ours, CC BY 4.0 | 74 of 78, as processed files |
| The owner's photographs | all rights reserved, shown here by permission (D202) | no |
| Photographs and images by others | each its own terms: open licences, some non-commercial or no-derivatives, institutions' terms | no |
| Finished renders built from providers' data, with their callout files | the provider's terms | no |

The last three exist only in an ignored folder of one working copy: 230 files,
162 MB. No command fetches them again. A build from a clean checkout shows our
drawings only, and a lost disk loses the site's photographs. No master is kept
for any picture: not the full-size photograph, not the file a drawing was
processed from, not the original a crop was cut from.

The served files are public already: the site shows them. What a public
repository adds is redistribution: a clone hands every file to anyone, in
bulk, apart from the page that credits it. The masters are different: the
owner's full-size originals are published nowhere.

The documents disagree with the practice. ADR-004 and D24 say the owner's
photographs are committed and other people's pictures are fetched from their
recorded source; the picture recipe says a photograph file is not committed,
and no fetch command exists.

The owner's ruling (D216) frames the answer: everything stays on GitHub; the
files that are not ours to publish live in private repositories; the existing
build and deploy flow takes them from there; masters are kept from now on; and
the design must also fit the sister project, Orrery, which serves about
sixteen times as many bytes of pictures and keeps 10 GB of masters. The
question is the shape of that store and the tool, if any, that drives it.

## Non-goals

- Text, translations and records stay public files reviewed by commit
  (ADR-004, ADR-019). They are ours to publish; a store for them solves no
  problem this project has.
- No page loads content at run time (TA §constraints/hermetic-build).
- Nothing already published is unpublished here. Removing files from a public
  history is a rewrite and a forced push, a separate decision of the owner's.

## Use cases

- A fresh clone on a new machine gets every served file with one command.
- A deploy builds the site with every picture.
- A stranger's fork, and a pull request from it, builds and passes every check
  with no access to the store.
- An agent adds a photograph: the files go to the store, the record to the
  public repository, and a check fails if either is missing.
- A picture is withdrawn: its record names every file to delete, and the
  deletion is real.

## Goals

1. No media file exists in one place only.
2. A public clone never contains a file that is not ours to publish, and the
   public checks pass without those files.
3. The public repository says, file by file, what a build of it must contain.
4. The store proves what it holds, against checksums, on the remote.
5. Every picture has a master, tied to its served file by checksum.
6. No metered cost, and no account-wide quota, stands between a build and its
   files.
7. A credential that a build holds cannot reach a master.
8. One contract carries Orrery: about 21,000 served files (2.6 GB) at fixed
   paths, audio and textures beside them, 10 GB of masters, and checks that
   today open the files.

## Constraints

- TA §constraints/hermetic-build: a build makes no network call; what it needs
  is brought by a separate command before it.
- AGENTS.md, public-safe content: no private repository name in this
  repository, and deployment configuration is described only as a boundary.
- GitHub passes no secret to a workflow started from a fork's pull request or
  by Dependabot; a workflow's own token reads only its own repository.
- GitHub's limits, read on 2026-12-26: a file at most 100 MB, a push at most
  2 GB, a repository "ideally less than 1 GB" and strongly under 5 GB; a
  release asset under 2 GiB, a thousand to a release.
- Git LFS, same date: 10 GiB of storage and 10 GiB of download a month for the
  whole account; every download counts against the owner, a CI run's included;
  over the allowance with no payment method, LFS stops for the account until
  the next month; an object is removed only by deleting its repository or
  asking support. Orrery's masters use at least 9.1 GiB of the 10.

## Proposed approach

**1. Two private repositories for each project.** A *served store* holds the
files the site serves and the public repository may not hold, at the paths the
site serves them from. A *masters store* holds the masters. A build's
credential reads the served store only; nothing automated holds a credential
for the masters.

**2. Plain git, no LFS, for Bathys.** Every file is under 100 MB. The masters
store is append-only: a master is written once, so its history does not grow.
The served store is disposable: it can be squashed or rebuilt at any time,
because the public repository, not the store's history, says what a build
contains. The pull is a shallow clone, so it never downloads old versions.

**3. The public repository holds the checksums.** Each picture record carries
the served file's SHA-256 and size (it does today, for photographs) and gains
the master's SHA-256; drawings' records gain both. Stored files that have no
record, such as renders and their callout files, are listed with their class
and reason. These checksums are the truth. One line names the served store's
commit as a hint for speed, nothing more: a pull that finds every checksum
has succeeded, whatever commit it came from.

Public checks then run on the list with no files: a record with no stored
file, a stored file with no record or class, a picture with no master.

**4. Three behaviours, one small script of our own over plain `git`.**

| Command | What it does |
|---|---|
| `make pictures-pull` | Brings the served store into the ignored picture folder and checks every file against the public checksums. It is the only route into that folder. With no access it says so, counts what is missing and exits clean: the site shows its placeholders, as today |
| `make pictures-push` | Pushes new files to the stores first, confirms the remote holds them, then writes the checksums. It refuses a file with no record or class |
| `make pictures-verify` | Clones the served store afresh and checks every file; checks that every master is present on the remote. A full download of the masters is a separate, named drill |

The script has its own tests. `make serve` runs the pull before the build.

**5. Checks with pictures.** Public checks run on placeholders, as today. A
job that holds the served store's credential runs on pushes to the main branch
only, never on a pull request: it pulls, builds, and runs the tests that need
pictures. It stores no artifact and no cache of the media. How a deploy is
given its credential is outside this repository (RFC-016).

**6. What a master is.**

| Kind | Master |
|---|---|
| The owner's photograph | the full-size file the owner supplies |
| A photograph by others | the file as downloaded from its source page, before any crop or resize, with the date; the source address stays recorded, so a re-fetch remains a way back |
| Our drawing | the generated file before the ground is removed and it is resized, where it still exists |
| A render from providers' data | none: it is rebuilt from the data by its recipe |

The tie between a master and its served file is the pair of checksums. No step
regenerates one from the other yet: crops are made by hand.

**7. Withdrawal.** A withdrawn picture leaves its record, both stores and the
stores' histories. The served store is squashed; the masters store has the one
file's history removed.

**8. Orrery, by the same contract.** The contract is the public checksum list
and the three behaviours; the transport behind them may differ. Its checks
that only need to know a file exists run from the list in public CI. Its
served files travel either as a shallow clone of a served store or as archives
for each folder, pinned by digest, attached to releases of a private
repository; which, is decided by measurement (Closing evidence 9). Its masters
stay as they are until its own rights pass says which may not be public.

## Alternatives considered

| Alternative | For | Against: the reason it is set aside |
|---|---|---|
| A content repository or CMS for all content, loaded at run time | one home for everything | text and records are ours to publish and are locked as files (ADR-004, ADR-019); a run-time load ends prerendered pages and breaks the hermetic build; the site still shows whatever it shows |
| Keep the files in the public repository | a clone is the site | hands every file to every cloner, apart from its credit |
| One private repository for served files and masters | one place | a build's credential then reaches the full-size originals |
| Git LFS for masters | Orrery's convention; partial fetch built in | the account's allowance is nearly used; over it, with no payment method, LFS stops for both projects; an object cannot be deleted, so a withdrawal is not real; Orrery's masters once failed to upload unnoticed for want of a hook. The price is not the reason: it is cents a month |
| Git LFS for served files | one mechanism | every CI run downloads them against the account's 10 GiB a month; a model from recent run counts puts Bathys at 46 to 173 GiB a month |
| A git submodule | git pins the commit | the files still need copying to the served paths; a fork's recursive checkout fails (by reasoning, not run); it makes the store's commit the truth, which a squash breaks |
| LFS pointers in public, objects on another server | paths stay in one tree | moves every LFS object of the repository; GitHub does not document a private repository as that server (not run) |
| DVC | checksums and partial pulls built in; widely known | has no GitHub remote, so the files leave GitHub |
| git-annex | the most complete tool | symlinks or pointers in the tree, and far more machinery than three commands |
| Archives on releases of a private repository | no download limit; each archive deletable; no history growth | for 230 files a shallow clone is simpler. For Orrery's served files it is a full candidate, decided by measurement |
| A container registry holding an archive | a Docker build copies from it | free "currently", by the provider's own words; a second kind of login on every laptop |
| A bucket or a home machine | cheapest per byte | not on GitHub; a second system to run and to give a build a way into |
| The backup alone, with a copy script | nearly all the safety, today | no tie to masters, no check that the two sides agree, nothing Orrery can take. The proposal is this plus exactly those three things |

## Trade-offs

- Three repositories move together. The push writes the stores first and the
  checksums last, and the main-branch job fails if they disagree; an agent
  still makes more than one commit.
- The public list shows paths, sizes and checksums. Paths and the served
  files' checksums are public today, and a checksum of a master reveals
  nothing.
- Public pull requests never see a photograph. Faults that only show with
  pictures (a path whose letter case differs, a ladder that fails on one file,
  a layout with real proportions, the Credits page) are caught on the main
  branch, after merge, or locally.
- An old commit of the public repository is not promised its exact pictures
  for ever: a withdrawn file is gone, on purpose.
- A private repository is a copy held on a service. The stores hold the
  owner's photographs, files under open licences, institutions' images under
  their terms, and renders whose provider terms are recorded; each record says
  which.

## Open questions

1. Whether every past commit must rebuild with its exact pictures, or only the
   current one. The proposal is the current one; "every past commit" forbids
   squashing and makes a withdrawal incomplete.
2. Whether our drawings' masters go to the masters store or, being ours, to the
   public repository. Whether the generator still holds the earlier ones is
   not yet checked.
3. Whether the stored renders stay in the served store or are rebuilt by their
   recipes on demand.
4. Orrery's audio and textures: the same store, by the same list.

## Closing evidence

At the gate of part 1, the static site, each as a command and its output:

1. From a fresh clone of the public repository on a machine with access, one
   command brings every stored file, each matching its public checksum.
2. With the picture folder emptied and the pull run again, the stored files
   are byte-identical to before.
3. From a fresh clone with no access, every public check passes and the pull
   reports the count it could not bring. A pull request from a fork passes.
4. The main-branch job pulls, builds and passes the tests that need pictures.
5. `make pictures-verify` passes against a fresh clone of the remote; it fails
   when one stored file is altered, when one master is absent, and when the
   checksums name a file the remote lacks.
6. Every picture record names a master, or says why it has none.
7. No stored file's checksum appears among the files of the public repository,
   and no workflow that pulls stores an artifact or a cache of the media.
8. Drills: the served store deleted and rebuilt from a working copy; one
   picture withdrawn from the record, both stores and their histories.
9. For Orrery: a table of its checks, each marked as passing from the list
   alone or needing files; and the time and the bytes of a pull, measured on a
   stand-in of 2.6 GB with three re-encodes in its history, as a shallow clone
   and as archives.

## How this closes

- ADR: the two stores, the checksums in the records, the three behaviours,
  withdrawal, and the job with pictures. It supersedes the parts of ADR-004 and
  D24 that say the owner's photographs are committed and others' pictures are
  fetched from their source.
- TA: §constraints/hermetic-build names the pull; §contracts/curated-files
  gains the checksums and the classes; the picture recipe and the
  house-graphics recipe say where a master goes.
- Orrery takes the contract through its own decision record.

## Links

- [TA §constraints/hermetic-build](../adr/BA_TA.md)
- [The picture recipe](../recipes/picking-pictures.md), [the house-graphics recipe](../recipes/house-graphics.md)
- GitHub Docs, read 2026-12-26: repository limits; about releases; Git LFS
  billing; removing files from Git LFS; using secrets in GitHub Actions.

## Changelog

- v0.2 · 2026-12-26 · After an independent review. Masters leave LFS for a
  second private repository that no build can read; the checksums in the
  public records are the truth and the store's commit a hint; non-goals;
  withdrawal; a job with pictures on the main branch; archives as a full
  candidate for Orrery's served files; closing evidence rewritten; figures
  corrected ("sixteen times", "74 of 78", "modelled").
- v0.1 · 2026-12-26 · First draft, from a study of both sites and of GitHub's
  limits and prices as they read today.
