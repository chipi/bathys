# Bathys

Bathys is an interactive learning laboratory for the ocean: a globe you
can dive into, from the sunlit surface to the floor of the Challenger
Deep, with real data, stories and an atlas of the places, species,
vessels and expeditions that shape what we know about the sea. Think of
an orrery for the ocean.

It is built as an extension of a public data platform, so every number it
shows traces back to its dataset, version, variable, time and area, or to
the paper it cites. Bathys is not an API hub: it redistributes no provider data, and each
source page links to the provider's own download.

The site is at <https://chipi.github.io/bathys/>.

## Status

A pilot has run: it took curated files and one day-by-day ocean dataset
through to pages and routes, with the results in
[RFC-017](docs/rfc/RFC-017-the-spike.md). It left an extension of the platform
(`ocean/`), a web app that prerenders one kind of page, the Atlas entry, with a
shell for events (`web/`), the schemas of the data files (`schema/`), a made-up sample of them (`sample/`), a
local stack (`stack/`) and a toolchain with CI. The site itself is not built.

This repository holds code (MIT), the documents and the sample. The site's content, its source packs and its
pictures are not here: they are in private repositories, and without them a build uses the sample. The terms are
in [`CONTENT-LICENSE.md`](CONTENT-LICENSE.md).

## Run it on your machine

It needs Docker, Node (the versions in `web/package.json`), `curl`, `rsync`, and `ocean/.venv` made as
[`ocean/README.md`](ocean/README.md) says, which needs `uv` and a checkout of the platform. Then, from the
repository root:

```bash
make serve          # then open http://127.0.0.1:8480/ (or, from a phone on the same network, the address it prints)
```

It starts the local database (port 55433), brings its tables up to date, imports the content, builds the site and
starts the API server (port 18770) and a web server (port 8480, container `bathys-serve-web`). What you see is
the site with everything in it, sourced or not; `make serve RELEASE=1` builds the release site instead, and
fails while `make release-check` fails. Run it again to rebuild the site. The API server keeps the code it
started with, so after changing or pulling server code run `make serve-stop` first.

`make serve` loads no data, and a fresh clone holds none: the last step then fails and says so, with the
servers left up. The first load is made by hand, once ([`ocean/README.md`](ocean/README.md), "Jobs" and "Argo
floats"). After that, once a day:

```bash
make refresh
```

It runs `days-load`, `series-build`, `heatwave-detect` (skipped, and said so, in a checkout without that
command), `sea-ice`, `reef-heat`, `sea-slices`, `sea-this-month`, `sea-under`, `slow-records` and `argo-index`, stops at the first that fails, and rebuilds the site. Each step prints how long it took
and whether it started from what is stored: `heatwave-detect` computes only the days after its stored state, and
says why when it computes all of them ([`ocean/README.md`](ocean/README.md), "Jobs").

```bash
make serve-stop     # stops the API and web servers
```

The database stays up. To stop it and keep its data: `docker compose -f ocean/compose.yml down`. `make
stack-test` uses port 18770 too, so stop before you run it. Where `docker` is not the command to use, pass
`DOCKER="..."` to each target.

## The documentation tree

Everything lives under `docs/`. The concept package is the founding
narrative; the definition documents are organised in three planes.

| Folder | What it holds |
|---|---|
| `docs/concept/` | The concept package BA-00 to BA-06: introduction and glossary, vision, project concept (seven surfaces), data catalog, technical architecture with the open questions, design system, provenance |
| `docs/prd/` | Product plane: the product reference `BA_PA.md` (audiences, promises, principles), the PRD template and index. One PRD per user-facing surface |
| `docs/uxs/` | UX plane: the UX reference `BA_IA.md` (surfaces, navigation, URL structure, shell regions, shared tokens), the UXS template and index. One UXS per surface |
| `docs/rfc/` | Tech plane, moving tier: open technical questions, the RFC template and index |
| `docs/adr/` | Tech plane, settled tier: locked decisions, the technical reference `BA_TA.md` (components, contracts, constraints, stack, the RFC and ADR state board), the ADR template and index |

| `docs/research/` | The evidence behind the decisions |
| `docs/prototypes.md` | What each prototype asked and found |

Working notes, plans and the decisions register are kept with the content, in
the content repository's `docs/wip/`. Engineering evidence that a public
document relies on is written as a research note under `docs/research/`.

`AGENTS.md` states the conventions for writing and changing these
documents: what gets a PRD, an RFC, an ADR or a UXS, the voice, and how
documents are kept consistent with each other.

## Build the documentation

The site is built with MkDocs Material. From the repository root:

```bash
make docs-install   # create .venv-docs and install the toolchain
make docs-check     # lint Markdown, run the document checklist, build strictly
make docs-serve     # serve the site locally with live reload
```

`make docs-check` is what CI runs on every pull request. It needs Python
3 and `markdownlint` (`npm install -g markdownlint-cli`). The checklist
is `scripts/docs_check.sh`; run it alone with `make docs-checklist`.
Pushes to `main` publish the site to GitHub Pages.

## Build and check the code

Each gate is a make target, and each CI workflow calls one of them.

```bash
make web-check      # the web app: format, lint, types, unit tests, build (web/README.md)
make content-check  # the data files: the content repository's clone, else the sample
make secret-scan    # gitleaks on the history and on changes to tracked files
make format         # rewrite the Python in ocean/ and scripts/ (black, isort)
make format-check   # fail if it would change
make lint           # flake8 on that Python; the documents have make lint-markdown
make ocean-check    # format-check, lint, then the extension's tests on a throwaway Postgres (ocean/README.md)
make stack-test     # the built site and the server, checked in a browser (stack/README.md)
make ci-fast        # what needs no container: secret-scan, content-check, format-check, lint, docs-check, web-check
make ci             # ci-fast, stack-test and ocean-check; make -k ci runs past a failure
make gates          # every gate with a log each; stops and restarts the local site (DRY_RUN=1: the plan)
make gates-docs     # format-check, lint and docs-check, for a change to documents only
```

They need Node 22.17 or later (`web/package.json` names the supported lines), Python 3.12, Docker, gitleaks, and `ocean/.venv` as `ocean/README.md` makes it.
CI runs gitleaks 8.30.1 on every pull request and push to `main`.
`content-check` needs a Python with `jsonschema`, which that environment has. It runs without the source
check, because the facts in the data files do not yet name their own sources; those files are their only home,
and the sources are added there.

Each of these says first which content it works on. Where `.content-store.env` names the private repositories
(`.content-store.env.example`), `make content-pull` clones or updates them beside this one.

## Prototypes

`prototypes/` holds throwaway code kept as evidence for decisions, not
product code. Each prototype has its own README with the question, what
was measured and the verdict.

| Prototype | Question |
|---|---|
| `prototypes/01-explorer/` | Which engine, and can a phone show the seafloor with temperature and currents at depth? |
| `prototypes/02-platform-data/` | Can a Bathys extension fetch one day of ocean data into the platform and serve it? |

Provider data and generated tiles are never committed. Each README says
how to fetch and build them.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) says what this repository alone lets you do, and
[Working here](docs/recipes/working-here.md) is the whole way of working with the content beside it.

## Licence

The code is under the MIT licence; see `LICENSE`. Bathys's own text,
stories and illustrations, including these documents, are under CC BY
4.0; see [`CONTENT-LICENSE.md`](CONTENT-LICENSE.md). The owner's own
photographs are not covered by the licences of the code, the text or the
drawings. All rights are reserved by the photographer. Bathys shows these
photographs with the photographer's permission, which is for Bathys only:
ask the photographer before you reuse one. Data from providers
keeps its own licence and credit, recorded in the [data
catalog](docs/concept/BA-03-data-catalog.md). No provider data is stored
in this repository.
