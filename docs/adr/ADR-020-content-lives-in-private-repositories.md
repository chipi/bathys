# ADR-020 — The public repository holds code; content, pictures and masters live in private repositories

> **Status** · Accepted  
> **Date** · 2026-12-27  
> **Decider** · the owner  
> **TA anchor** · TA §constraints/hermetic-build · TA §contracts/curated-files · TA §components/picture-ladder  
> **Related RFC** · [RFC-019](../rfc/RFC-019-the-content-store.md) (the content store)  
> **Amends** · [ADR-004](ADR-004-curated-content-as-files.md) and [ADR-019](ADR-019-content-is-files-in-two-families.md),
> in one part each: where the files sit. Content is still files, reviewed by commit, in two families, and a release
> is still a stricter build of the same files.

## Context

The repository was public with code and content together. Some of the content is not ours to hand out in bulk: the
owner's photographs, pictures by others, renders from providers' data. Those files sat in one working copy only,
with no way to fetch them again and no masters. The sister site, Orrery, has the same question at many times the
size. RFC-019 compared the ways; three independent reviews and a rehearsal at each step settled it.

## Decision

1. This repository holds code, the schemas, design documents and a made-up sample. It holds no content.
2. Each project has three private repositories: **content** (texts, records, translations, source packs and
   reviews, the mock-up's pages; plain git, history kept), **pictures** (every served file that is not code, with
   its stored sizes; plain git, made again when heavy) and **masters** (Git LFS; no build reads it).
3. The sizes of a picture are made once and stored. A build encodes nothing.
4. Each picture record carries the served file's checksum and size, and its master's checksum or the reason it has
   none. The content records the tree of the pictures that go with it.
5. A build reads from settable roots: a setting, else the sibling clones, else the sample. A release build refuses
   the sample and unpushed content, and names the pair it was built from.
6. `make content-pull`, `content-push` and `content-verify` move and prove the files. The push checks first, asks
   the host that every master is present, and pushes masters, pictures, content, in that order.
7. The checks on real content run on the pushing machine and then in a silent job of this repository, which shows
   only pass or fail. The private repositories run nothing.
8. Bathys is the pilot for Orrery; the layout, records, commands and checks are the same on both.

## Rationale

One rule, code here and content there, needs no judgement file by file of what may be public. Text and pictures
are apart because git keeps every version and a picture made again is a whole new file. Masters are apart so that
no credential a build holds can reach an original. Checks stay free because a public repository's jobs are not
metered, and stay private because the job is silent.

## Alternatives considered

Set aside in RFC-019, each with its reason: a content management system loaded at run time; a database as the
store of record; keeping texts public; one private repository for all; pictures with the text; Git LFS for served
files; a submodule; DVC; git-annex; release archives; a registry, a bucket or a home machine.

## Consequences

- Positive: no content file exists in one place only; a public clone builds and passes on the sample; a withdrawal
  can be real.
- Negative: four repositories move together; a public pull request never sees real content; a failure of the
  silent job is read only by running the pair again locally.
- The public history was rewritten on 2026-12-27 to remove the content. Old commits stay fetchable on the host by
  their full id until it collects them; copies taken before are untouched.
- The documentation site no longer serves the source packs.

## Implementation notes

- Evidence of RFC-019's gates: the build from the private repositories equals the build before the cutover in all
  2,436 files but `release.json`; the silent job's public log of 320 lines holds no content; the working copies
  were removed and restored identical; the pictures repository was made again in three parts; the rewrite kept the
  head's tree and left none of 567 removed paths in any commit.
- Not yet done: the curated import's parse in the silent job; the push command starting that job; Orrery's own
  cutover, which has forks and public LFS masters to settle.
- Decisions: D216 to D226 in the owner's register.
