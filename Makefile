# Documentation site (MkDocs Material). The same steps run in CI
# (.github/workflows/docs.yml).

DOCS_VENV := .venv-docs
MKDOCS := $(DOCS_VENV)/bin/mkdocs

.PHONY: help docs-install docs-build docs-serve lint-markdown docs-checklist docs-check mockup-install mockup-shots

ROUND ?= $(shell date +%Y-%m-%d)

help:
	@echo "make docs-install   Create $(DOCS_VENV) and install the docs toolchain"
	@echo "make docs-build     Build the site strictly into .build/site"
	@echo "make docs-serve     Serve the site locally with live reload"
	@echo "make lint-markdown  Lint docs/, README.md and AGENTS.md with .markdownlint.json"
	@echo "make docs-checklist Run scripts/docs_check.sh (gating sentences, anchors, indexes, voice)"
	@echo "make docs-check     Lint, checklist and strict build (what CI runs)"
	@echo "make mockup-install Install the pinned Playwright and its Chromium"
	@echo "make mockup-shots   Screenshot every mockup page into .build/mockup-shots/\$$ROUND"

$(MKDOCS):
	python3 -m venv $(DOCS_VENV)
	$(DOCS_VENV)/bin/pip install -q -r docs/requirements.txt

docs-install: $(MKDOCS)

docs-build: $(MKDOCS)
	NO_MKDOCS_2_WARNING=1 $(MKDOCS) build --strict --clean

docs-serve: $(MKDOCS)
	NO_MKDOCS_2_WARNING=1 $(MKDOCS) serve

lint-markdown:
	env -u NODE_OPTIONS markdownlint --config .markdownlint.json 'docs/**/*.md' README.md AGENTS.md

docs-checklist:
	bash scripts/docs_check.sh

docs-check: lint-markdown docs-checklist docs-build

mockup-install:
	env -u NODE_OPTIONS npm ci
	env -u NODE_OPTIONS npx playwright install chromium

mockup-shots:
	env -u NODE_OPTIONS node scripts/mockup-shots.mjs $(ROUND)
