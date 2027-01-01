# Documentation site (MkDocs Material). The same steps run in CI
# (.github/workflows/docs.yml).

DOCS_VENV := .venv-docs
MKDOCS := $(DOCS_VENV)/bin/mkdocs

# The build's gates (RFC-016 section 2). Each CI workflow calls one of them.
DOCKER ?= docker
OCEAN_PY := ocean/.venv/bin/python
CONTENT_PYTHON ?= $(if $(wildcard $(OCEAN_PY)),$(OCEAN_PY),python3)
WEB_DEPS := web/node_modules/.package-lock.json
TEST_DB := $(DOCKER) compose -f ocean/compose.test.yml
CHECK_DIR := $(CURDIR)/.build/ocean-check
PY_SOURCES := ocean scripts
GITLEAKS := gitleaks git -c .gitleaks.toml --no-banner --redact -v
# The developer's own settings are dropped, so that no test can reach another database.
OCEAN_TEST_ENV := env -u PODCAST_DATABASE_PIPELINE_RW_URL -u PODCAST_SERVE_APP_ONLY \
	-u PODCAST_CORPUS_SERVED_FROM_ROWS \
	PODCAST_DEV_OBS_ENV=0 \
	PODCAST_DATABASE_URL=postgresql://bathys:local-only@127.0.0.1:55434/bathys_test \
	PODCAST_DB_PLANE=player OCEAN_DATA_DIR=$(CHECK_DIR)/data APP_DATA_DIR=$(CHECK_DIR)/app

.PHONY: help docs-install docs-build docs-serve lint-markdown docs-checklist docs-check mockup-install mockup-shots
.PHONY: ci ci-fast secret-scan format format-check lint
.PHONY: web-install web-check web-static web-test web-build ocean-test check-touched content-check todo ocean-venv test-db-up test-db-down ocean-check stack-test
.PHONY: release-check release-build release-guard standing
.PHONY: serve serve-stop refresh
.PHONY: pictures-sizes content-pull content-push content-verify pictures-remake
.PHONY: body
.PHONY: gates gates-docs drawing-place look decide
.PHONY: sample-pictures content-check-sample web-check-sample ocean-check-sample stack-test-sample

ROUND ?= $(shell date +%Y-%m-%d)

# Which body of content the target works on, said first and once: the tools it starts are told.
export BATHYS_ROOTS_REPORTED := make
body:
	@python3 scripts/roots.py

# 1 makes `serve` and `refresh` build the release site.
RELEASE ?=
SERVE = DOCKER="$(DOCKER)" RELEASE="$(RELEASE)" bash scripts/serve_local.sh

# One run of the gates (scripts/gates.py). OCEAN=1 runs ocean-check even when ocean/ is unchanged.
OCEAN ?=
GATES_LOG ?= $(CURDIR)/.build/gates
DRY_RUN ?=
GATES = python3 scripts/gates.py --docker "$(DOCKER)" --log "$(GATES_LOG)" $(if $(DRY_RUN),--dry-run)

# What `decide` records, taken as written: make does not expand a `$$` in it.
export DECIDE_TEXT := $(value TEXT)
export DECIDE_WHERE := $(value WHERE)

PAGES ?= /
WIDTHS ?= 1440 390

help:
	@echo "make docs-install   Create $(DOCS_VENV) and install the docs toolchain"
	@echo "make docs-build     Build the site strictly into .build/site"
	@echo "make docs-serve     Serve the site locally with live reload"
	@echo "make lint-markdown  Lint the documents (docs/, README.md, AGENTS.md); Python is make lint"
	@echo "make docs-checklist Run scripts/docs_check.sh (gating sentences, anchors, indexes, voice)"
	@echo "make docs-check     Lint, checklist and strict build (what CI runs)"
	@echo "make mockup-install Install the pinned Playwright and its Chromium"
	@echo "make mockup-shots   Screenshot every mockup page into .build/mockup-shots/\$$ROUND (needs a mock-up)"
	@echo "make secret-scan    gitleaks on the history and on changes to tracked files, as CI does; needs gitleaks"
	@echo "make format         Rewrite the Python in ocean/ and scripts/ with black and isort"
	@echo "make format-check   Fail if black or isort would change that Python"
	@echo "make lint           flake8 on the Python in ocean/ and scripts/ (documents: make lint-markdown)"
	@echo "make web-install    Install the web app's pinned dependencies (npm ci in web/)"
	@echo "make web-check      Format check, lint, type check, unit tests and production build of web/"
	@echo "make check-touched  Check what this branch changed; the host runs everything"
	@echo "make content-check  Check the content (source check off: the mock-up names sources per entry, not per fact)"
	@echo "make standing       List the sentences true only for now that are due to be looked at again"
	@echo "make todo           List everything not finished, into the content repository (.build/ on the sample)"
	@echo "make pictures-sizes Make the stored sizes of new or changed pictures (a build encodes nothing)"
	@echo "make content-pull   Clone or update the content and pictures repositories, where a store is configured"
	@echo "make content-push   Push masters, pictures, then content, after the checks on this machine"
	@echo "make content-verify Prove what the stores hold against the records (STORE_ARGS='--tmp DIR')"
	@echo "make pictures-remake Replace the pictures repository's history on the remote with its current files"
	@echo "make release-check  Check the content with the source check on; fails until every fact has a source"
	@echo "make release-build  release-check, then the site build with BATHYS_RELEASE=1; refuses the sample"
	@echo "make test-db-up     Start the throwaway Postgres of the tests (port 55434); test-db-down removes it"
	@echo "make ocean-check    format-check, lint, then extension tests and migration check on a throwaway Postgres"
	@echo "make stack-test     Build the site, run the local stack and check it in a browser"
	@echo "make serve          Bathys on this machine at http://127.0.0.1:8480/ (RELEASE=1: the release build)"
	@echo "make serve-stop     Stop the API and web servers that serve started; the database stays up"
	@echo "make refresh        Load the newest data by hand, once a day, and rebuild the site (detection goes on from stored state)"
	@echo "make sample-pictures    Draw the placeholder pictures of the made-up sample into .build/"
	@echo "make content-check-sample  content-check on the sample instead of the real content"
	@echo "make web-check-sample   web-check on the sample"
	@echo "make ocean-check-sample ocean-check on the sample"
	@echo "make stack-test-sample  stack-test on the sample"
	@echo "make ci-fast        No container: secret-scan, content-check, format-check, lint, docs-check, web-check"
	@echo "make ci             ci-fast, then release-check, stack-test and ocean-check (-k runs past a failure)"
	@echo "make gates          Every gate in order with a log each; stops and restarts the local site (DRY_RUN=1: the plan)"
	@echo "make gates-docs     The gates of a change to documents only: format-check, lint, docs-check"
	@echo "make drawing-place  Place a drawing and its two records (RAW= ID= TO= FIELDS=; DRY_RUN=1)"
	@echo "make look           Screenshot pages: LOOK_OUT=<folder> PAGES=\"/ /data\" WIDTHS=\"1440 390\""
	@echo "make decide         Add a row to the decisions register: TEXT=\"...\" WHERE=\"...\""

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

docs-check: body lint-markdown docs-checklist docs-build

mockup-install:
	env -u NODE_OPTIONS npm ci
	env -u NODE_OPTIONS npx playwright install chromium

mockup-shots: body
	env -u NODE_OPTIONS node scripts/mockup-shots.mjs $(ROUND)

$(WEB_DEPS): web/package.json web/package-lock.json
	cd web && env -u NODE_OPTIONS npm ci

web-install: $(WEB_DEPS)

# The three parts of web-check, which the host runs side by side.
VITEST_ARGS ?=

web-static: body $(WEB_DEPS)
	cd web && env -u NODE_OPTIONS npm run format-check
	cd web && env -u NODE_OPTIONS npm run lint
	cd web && env -u NODE_OPTIONS npm run check

web-test: body $(WEB_DEPS)
	env -u NODE_OPTIONS node web/scripts/pictures.mjs
	cd web && env -u NODE_OPTIONS npm test -- $(VITEST_ARGS)

web-build: body $(WEB_DEPS)
	cd web && env -u NODE_OPTIONS npm run build

web-check: web-static web-test web-build

# What this branch touched, checked here; the host runs everything (AGENTS.md, "Checks").
check-touched:
	env -u NODE_OPTIONS node web/scripts/pictures.mjs
	@python3 scripts/check_touched.py

secret-scan:
	$(GITLEAKS)
	$(GITLEAKS) --pre-commit
	$(GITLEAKS) --pre-commit --staged
	@! git ls-files | grep -E '(^|/)\.env$$'

format: body ocean-venv
	$(OCEAN_PY) -m black $(PY_SOURCES)
	$(OCEAN_PY) -m isort $(PY_SOURCES)

format-check: body ocean-venv
	$(OCEAN_PY) -m black --check $(PY_SOURCES)
	$(OCEAN_PY) -m isort --check-only $(PY_SOURCES)

lint: body ocean-venv
	$(OCEAN_PY) -m flake8 --config .flake8 $(PY_SOURCES) --count --show-source --statistics

content-check: body
	$(CONTENT_PYTHON) scripts/content_check.py --no-source-check
	$(CONTENT_PYTHON) -m pytest scripts/tests -q -p no:cacheprovider

todo: body
	@$(CONTENT_PYTHON) scripts/todo_list.py

pictures-sizes: body
	$(CONTENT_PYTHON) scripts/picture_ladder.py

# The content store (RFC-019). Settings: .content-store.env (names in .content-store.env.example).
STORE := $(CONTENT_PYTHON) scripts/content_store.py
STORE_ARGS ?=

content-pull:
	$(STORE) pull

content-push:
	$(STORE) push

content-verify:
	$(STORE) verify $(STORE_ARGS)

pictures-remake:
	$(STORE) remake $(STORE_ARGS)

release-check: body
	$(CONTENT_PYTHON) scripts/content_check.py

# The sentences that are true only for now: which are due to be looked at again. Run before a release.
standing: body
	$(CONTENT_PYTHON) scripts/standing.py

# Refuses the sample and a content clone with work that is not committed and pushed.
release-guard: body
	@node web/scripts/release-guard.mjs

release-build: release-guard release-check $(WEB_DEPS)
	env -u NODE_OPTIONS node web/scripts/pictures.mjs
	cd web && env -u NODE_OPTIONS BATHYS_RELEASE=1 npm run build

ocean-venv:
	@test -x $(OCEAN_PY) || { echo "$(OCEAN_PY) is missing; make it as ocean/README.md says"; exit 1; }
	@$(OCEAN_PY) scripts/platform_pin.py venv

test-db-up:
	$(TEST_DB) up -d --wait

test-db-down:
	$(TEST_DB) down

ocean-check: body ocean-venv format-check lint ocean-test

# OCEAN_SHARD=1/3 runs one third of the test files, OCEAN_ONLY the files it names; else every test.
OCEAN_SHARD ?=
OCEAN_ONLY ?=
OCEAN_LEFT_OUT = $(if $(OCEAN_SHARD)$(OCEAN_ONLY),$(shell python3 scripts/shard_tests.py $(OCEAN_SHARD) $(OCEAN_ONLY)))

ocean-test: body ocean-venv test-db-up
	mkdir -p $(CHECK_DIR)/data $(CHECK_DIR)/app
	$(OCEAN_TEST_ENV) $(OCEAN_PY) -m pytest ocean/tests -q $(OCEAN_LEFT_OUT) $(PYTEST_ARGS); status=$$?; \
		$(MAKE) test-db-down; exit $$status

# STACK_PREBUILT=1 takes web/build as it is; STACK_PART runs one part of the tests (scripts/stack_parts.mjs).
STACK_PREBUILT ?=
STACK_PART ?=

stack-test: body ocean-venv $(WEB_DEPS)
	@test -d node_modules/@playwright/test || { echo "Playwright is missing: make mockup-install"; exit 1; }
	$(if $(STACK_PREBUILT),test -f web/build/index.html,cd web && env -u NODE_OPTIONS npm run build)
	DOCKER="$(DOCKER)" STACK_PART="$(STACK_PART)" bash scripts/stack_test.sh

# The same gates on the made-up sample (sample/README.md); its pictures are drawn first.
SAMPLE_ENV := BATHYS_CONTENT_DIR=sample/content BATHYS_RESEARCH_DIR=sample/docs/research BATHYS_PICTURES_DIR=.build/sample-pictures \
	BATHYS_MOCKUP_DIR=sample/web/mockup

sample-pictures:
	$(SAMPLE_ENV) node web/scripts/sample-pictures.mjs

content-check-sample:
	$(SAMPLE_ENV) $(MAKE) content-check

web-check-sample: $(WEB_DEPS)
	$(SAMPLE_ENV) $(MAKE) web-check

ocean-check-sample:
	$(SAMPLE_ENV) $(MAKE) ocean-check

stack-test-sample:
	$(SAMPLE_ENV) $(MAKE) stack-test

# Loads no data: `refresh` does, when a person runs it.
serve: body ocean-venv $(WEB_DEPS)
	@$(SERVE) ports
	@$(SERVE) database
	@$(SERVE) tables
	@$(SERVE) snapshot
	@$(SERVE) pictures
	@$(SERVE) site
	@$(SERVE) tiles
	@$(SERVE) start
	@$(SERVE) check

serve-stop:
	@$(SERVE) stop

# One id for the run events of all the steps of one refresh.
refresh: export BATHYS_REFRESH_ID := refresh-$(shell date -u +%Y%m%dT%H%M%SZ)
refresh: body ocean-venv $(WEB_DEPS)
	@$(SERVE) database
	@$(SERVE) days
	@$(SERVE) series
	@$(SERVE) interactive
	@$(SERVE) heatwaves
	@$(SERVE) pulse
	@$(SERVE) sea-ice
	@$(SERVE) reefs
	@$(SERVE) sea-slices
	@$(SERVE) sea-this-month
	@$(SERVE) sea-under
	@$(SERVE) slow-records
	@$(SERVE) argo
	@$(SERVE) snapshot
	@$(SERVE) pictures
	@$(SERVE) site again

gates:
	@$(GATES) $(if $(filter 1,$(OCEAN)),--ocean)

gates-docs:
	@$(GATES) --docs

drawing-place: body
	@$(CONTENT_PYTHON) scripts/place_drawing.py --raw "$(RAW)" --id "$(ID)" --to "$(TO)" \
		--fields "$(FIELDS)" $(if $(DRY_RUN),--dry-run)

look: body $(WEB_DEPS)
	@test -d node_modules/@playwright/test || { echo "Playwright is missing: make mockup-install"; exit 1; }
	@env -u NODE_OPTIONS node web/scripts/look.mjs $(PAGES) $(foreach w,$(WIDTHS),--width $(w)) \
		$(if $(SELECTOR),--selector '$(SELECTOR)') $(if $(SCHEME),--scheme $(SCHEME)) $(if $(WAIT),--wait '$(WAIT)')

decide:
	@python3 scripts/decide.py

# Quickest first, so that a failure shows early. ci-fast needs no container.
ci-fast: body secret-scan content-check format-check lint docs-check web-check

ci: ci-fast release-check stack-test ocean-check
