# AGENTS.md

Conventions for anyone, human or AI, who writes or changes documents in
this repository. They are stated here in full; nothing else is needed to
follow them. For what Bathys is, read `README.md`; for the checks, run
`make docs-check`.

The content of the site is not in this repository. Where it lives and how a day
of work goes is in `docs/recipes/working-here.md`; start there, with
`make body`.

## The planes and the folders

Documentation answers different kinds of questions. Each plane has its
own folder, its own reference document and its own per-item pattern.

| Plane | Folder | Answers | Reference |
|---|---|---|---|
| Product | `docs/prd/` | What changes for the person? Holds the user-value argument | `docs/prd/BA_PA.md` |
| UX | `docs/uxs/` | What is the visual contract? Holds the static appearance of a surface | `docs/uxs/BA_IA.md` |
| Tech, moving tier | `docs/rfc/` | What is still being argued? | `docs/adr/BA_TA.md` |
| Tech, settled tier | `docs/adr/` | What is decided, and why? | `docs/adr/BA_TA.md` |

The technical reference lives with the ADRs because it summarises what
is settled. RFCs and ADRs link to it across the folder boundary.

Every document is one of three modes. A narrative reads end to end, once
or twice, in prose (the concept package in `docs/concept/`). A reference
is read by linking into a section and always holds the current state
(PA, IA, TA). A per-item document is short and focused and links upward
to its plane's reference and outward to related items (PRD, RFC, ADR,
UXS). If a reference document starts to read like an essay, it has
stopped being a reference.

Reference documents have fixed sections, each a `##` heading with the
name in lower case, and a Changelog as the last section.

- PA: `audiences`, `promises`, `principles`
- IA: `overview`, `surfaces`, `topbar-patterns`, `navigation`,
  `url-structure`, `shell-regions`, `state-persistence`, `entry-points`,
  `surface-map`, `shared-tokens`
- TA: `components`, `contracts`, `constraints`, `stack`, `map`

A per-item document anchors to the reference of its plane with the
syntax `PA §promises/evidence-on-every-claim`,
`IA §surfaces/globe`, `TA §components/ocean-extension`. A document that
cannot anchor either belongs in another plane or needs a new section in
the reference. Link to reference content; never copy it.

## What gets a PRD, an RFC, an ADR or a UXS

The bars are sharp on purpose. Formal documentation costs maintenance;
skipping it loses decisions. Each document type carries a header
sentence that is its gate. If the sentence is hard to write, the
document is at the wrong level.

- **PRD.** One per user-facing surface or experience, written as an
  argument for an experience in present tense, in the shape of a blog
  post. It carries "Why this is a PRD". It has no numbered requirements,
  no personas, no user stories and no success metrics: audiences live in
  PA, and a latency target is an RFC. It ends with "The sharpest threat",
  one assumption that, if wrong, breaks the frame. Pipeline plumbing,
  data formats and infrastructure are never PRDs. The test: would a real
  visitor care? If not, it is an RFC.
- **RFC.** One per open technical question with plausible alternatives
  and trade-offs. It carries "Why this is an RFC", a TA anchor,
  "Alternatives considered" with the real reason each was set aside, and
  "Closes into". It also carries "Closing evidence" and a closing slice:
  the evidence that settles it and the slice whose gate produces it. An
  RFC closes at that gate, not on judgement. If the answer is mostly
  known going in, it is an ADR. If the work is "put these keys in this
  file", it is a config file and a commit.
- **ADR.** One per locked decision, short, written after the decision.
  It carries a status of Accepted or Superseded, a date, a TA anchor,
  Context, Decision, Rationale, Alternatives considered, Consequences
  and Implementation notes. ADRs are append-only: never edited after
  acceptance. If circumstances change, write a new ADR that supersedes
  the old one, mark the old one Superseded with a forward link, and
  update the TA `map`. An ADR whose alternatives are still in play is an
  RFC. An ADR with status Proposed for more than one working session is
  an RFC that has not admitted it.
- **UXS.** One per surface: the static visual contract. Tokens, layout,
  the eight component states (default, hover, active, focus, disabled,
  loading, empty, error), accessibility targets and acceptance criteria.
  It carries an IA anchor, a boundary note and a Visual fidelity field
  set to "Drafted from textual descriptions" or "Verified against
  prototype". Behaviour (animation timing, debounce, transitions,
  keyboard sequences) belongs in an RFC.

Drafts written from descriptions, before a prototype exists, are
systematically biased toward the writer's reading of the design. Defer
drafting a UXS until the prototype exists. When that is not possible,
mark the draft honestly in Visual fidelity, and realign it against the
prototype later as a debugging pass: revise it, add a Changelog entry
naming what changed, and flip the field.

Numbering: `PRD-001`, `RFC-001`, `UXS-001`, `ADR-001`, never reused,
never renumbered. File names are `PRD-001-slug.md`, and so on.

## State changes that update together

When an RFC closes into an ADR, six places change in the same commit: the
new ADR file; the RFC's header status; the RFC row in TA `map`; the ADR
row in TA `map`; TA `stack` if the ADR locks a stack entry; and
`docs/rfc/index.md` and `docs/adr/index.md`, which mirror `map`.

| When this changes | Update these |
|---|---|
| A new audience appears in a PRD | PA `audiences`; link existing PRDs that should reference it |
| A new surface is added | IA `surfaces`, `topbar-patterns` if it has its own, `url-structure`, `surface-map`; `docs/prd/index.md`; a UXS as needed |
| An ADR is superseded | Mark the old ADR Superseded with a forward link; add the new ADR; update TA `map`; repoint references in PRDs, RFCs and UXS documents |
| A new shared token | IA `shared-tokens`; remove the local definition from any UXS that had it |
| A schema change in an RFC | The related UXS may need revision; the related PRD's open threads may resolve; other RFCs that reference the schema |
| An RFC or ADR version bump | TA `map` status cell; the index; anywhere the version is named |
| An open question is decided or closed | `docs/concept/BA-04-technical-architecture.md` §21 |

## The cross-doc consistency rule

When you change one document, ask which other documents read from it.
Write the answer in the commit body, even when the answer is "none". The
pause is the point: it moves the check to the moment of the change
instead of "later".

Every commit that changes a document ends with a `Cross-doc check:`
section that lists each dependent document that was checked and what was
found:

```text
docs: add UXS-002 for the Pulse surface

UXS-002 covers the Pulse surface per BA-05 §6.3. Verified against the
mock-up.

Cross-doc check:
  - IA §surfaces: pulse already listed (unchanged)
  - IA §topbar-patterns: no change
  - PA: no audience, promise or principle changes
  - TA: no stack, contract or component changes
  - PRD-002: still anchors to the surface; add the UXS link (next commit)
  - uxs/index.md: needs the new entry (next commit)
```

The section may be three lines or fifteen. A follow-up the same commit
cannot make is named, not skipped.

## Doc and code never both stand when they disagree

When a document and the code disagree, one is wrong. Find which, fix the
wrong one, and commit. Do not reconcile by adding caveats, and do not
plan to fix it later. If the code teaches something the documents got
wrong, the documents are updated: close the RFC into an ADR if its
approach survived; revise the RFC with a Changelog entry if it needs
adjusting (and do not close it yet); a constraint that feels limiting is
probably right, so re-read its rationale and, if it must change, write
an ADR that supersedes it.

## Voice

The documentation is editorial: present tense, declarative, slightly
literary.

- Present tense, not future. "The pipeline runs at 06:00 UTC", not "The
  pipeline will run".
- Declarative, not aspirational. "The dashboard shows today's data", not
  "should show".
- Specific, not generic. "Drawing a region on the map passes its
  latitude and longitude to the editor", not "Users can interact with
  regions".
- No filler. Never "it is worth noting that", "in order to" or "at this
  point in time". No apologetic preamble and no "this might be
  controversial" framing.
- No requirements-speak: never "the user shall".
- No emoji in prose. The status marks of the concept package (a green
  check for locked, an orange diamond for proposed) are the only
  exception, and they stay in the concept package.
- One name per concept. The glossary in `docs/concept/BA-00-introduction.md`
  is canonical; add a term there before using a new one.
- Metric first. A measure is given in metric units, with the imperial or
  nautical figure in brackets after it where one is given: "10,900 m
  (35,800 ft)", and the same for km and miles, kg and pounds, tonnes and
  tons, bar and psi, °C and °F, cm and inches. No imperial figure stands
  first or alone. The metric figure is rounded no finer than the source
  allows. A word-for-word quotation, a name (Fifty Fathoms) and the title of
  a source keep their own units.

A paragraph that will not sit cleanly in the document you are writing is
usually at the wrong level: argument for a person is PRD, an open
technical question is RFC, a closed technical decision is ADR, a static
look is UXS.

## Public-safe content

This repository is public. Every document must stand on its own: it
states its rules directly and never points to private methodology.

- No private repository names, local file paths, host names or
  addresses, credentials or tokens, anywhere.
- Deployment configuration lives outside this repository; do not
  describe it beyond saying where the boundary is.
- No provider data in the repository. No datasets, derived grids, tiles,
  textures or screenshots of other sites. The `.gitignore` blocks the
  usual extensions; a file of our own that matches is added on purpose
  with `git add -f`, after its rights are checked. Prototype READMEs say
  how to fetch and build data locally.
- Redistribution of a provider's data is "to verify" until its terms are
  read; it is never inferred.
- Cite platform and external records by their numbers and public names
  only.
- The content, its source packs and reviews, the mock-up and the pictures
  are not in this repository. A writer works in the sibling clones of the
  content and pictures repositories (`make content-pull`), by the recipes
  in `docs/recipes/`, commits there and runs `make content-push`. Without
  the clones, builds and checks use the made-up `sample/`.

## Checks

Here runs what a change touches. The host runs everything. A branch is pushed, and the host's result on the pushed
commit is the verdict. Nothing is dropped: what no longer runs here runs there. A red host is fixed at once, before
any other work.

`main` is protected. A change reaches it only through a pull request that is up to date with `main` and on which `all
checks`, `real-content` and `gitleaks` are green. The rule holds for everyone, the owner included; nobody pushes to
`main`, forces it or deletes it. Work gathers on branches, and one pull request carries a batch: a branch that is not
ready needs none, as the host runs everything on any pushed branch.

`make check-touched` runs the local part of a branch against `origin/main`: format and lint of the touched files,
the type check of the web app, the tests beside the touched code, and `make docs-check` when a document changed.

| What changed | Here, before the push | On the host |
|---|---|---|
| Web app | `make check-touched`, then a look at the page | everything |
| Scripts or the extension | `make check-touched` (the extension's tests need Docker) | everything |
| A schema or the sample | `make check-touched`, which adds `make content-check-sample` | everything |
| Documents | `make docs-check` | everything |
| Content or pictures | `make content-check`, `make release-check`, the page | the real-content job |
| A workflow or the Makefile | `make check-touched`: the tests under `scripts/tests` that read them | everything, on the pushed branch |

A full run here (`make gates`, `make ci`) is for a fault that shows on this machine only, or for working without
the host.

## Building and checking

```bash
make docs-check
```

runs markdownlint, `scripts/docs_check.sh` and the strict MkDocs build.
The checklist script verifies, for each type of document that exists, the
gating sentences, anchors, required sections, index-versus-`map`
agreement and the voice rules above; it skips a check cleanly when no
document of that type exists. Every item in it is a command; a rule that
cannot be checked by one is a judgement call and is reviewed by a person.
Run it before every commit that touches `docs/`.
