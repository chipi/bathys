# The platform Bathys builds on

> Research note · 2026-12-22 · Repo analysis, trimmed for publication
> Read-only analysis of the public platform repo (`podcast_scraper`,
> to be renamed): docs, ADRs, a few source files, git logs. Nothing was
> run. The original analysis also covered Close Listening's private
> repos; their internals, paths and production numbers were removed
> before publication (operator, 2026-12-22). Predates scope v0.4:
> where they differ, `docs/wip/2026-12-22-scope-v0.4.md` wins.

---

**Bottom line:** the platform is a mature corpus platform with Postgres
as its source of truth. Its scheduler and jobs, extension entry point,
database migrations per extension, serve planes and search are
reusable for ocean data. Bathys uses those, not its text pipeline.

## 1. How the platform is extended

- The public platform is `chipi/podcast_scraper`. It holds the
  pipeline, corpus, search, the database kernel, the enrichment
  framework, a viewer, a news module and fixtures.
- Private packages plug in at runtime through the entry-point group
  `podcast_scraper.extensions` (ADR-168). The platform never imports an
  extension and never names a private package (ADR-170).
- An extension can add routers per serve plane, scheduled job kinds,
  CLI commands, corpus migrations (ADR-174), content types and
  transports (ADR-177) and a settings model (ADR-182).
- Close Listening runs on this platform with private extensions. Their
  contents are not described here.

## 2. Evolution of the public repo

2,214 commits from 2025-11-04 to 2026-11-21. Commits per month: about
60 in 2025-11, 114 in 2026-01, 75 in 2026-04, 157 in 2026-05, 246 in
2026-07, 348 in 2026-08 and 672 in 2026-10.

Phases, inferred from ADR dates and commit messages:

1. **2025-11 to early 2026: scraper.** RSS, Whisper and local
   summarizers (later retired, ADR-154). A provider system for several
   LLM vendors. ADR-001 to ADR-071.
2. **2026-04: knowledge layers.** ADR-052 (separate insight and
   knowledge-graph layers), ADR-053 (grounding contract), ADR-054
   (Postgres projection, files canonical).
3. **2026-05 to 2026-07: search, viewer, self-hosting.** LanceDB hybrid
   keyword and vector search (ADR-099, RFC-090); local model serving
   with tiered fallback (RFC-106).
4. **2026-08 to 2026-10: hardening.** A vLLM provider (ADR-147), pinned
   model checkpoints (ADR-155), a model-governance registry (ADR-124),
   per-episode manifests, a reprocess method (ADR-149), translation
   (ADR-157).
5. **2026-11-03: the database is the source of truth (ADR-169).** It
   supersedes the file-canonical design. ADR-171 to ADR-175 cover
   schemas, migrations and workers.
6. **2026-10: repo split (ADR-170).** Product code moved to private
   repos that install on top of the platform.
7. **2026-11-11 onward: ontology v3.** ADR-177 to ADR-182 and RFC-134
   make news the second content type, with `Source` and `ContentItem`
   replacing `Podcast` and `Episode`.

## 3. Data model

- **Graph nodes:** `Person`, `Organization`, `Object`, `Topic`,
  `Insight` and `Quote`; `Source` and `ContentItem` in v3
  (`docs/architecture/corpus/ontology-v3.md`). `Place` is declared but
  not emitted; there is no `Observation` or `Event` kind.
- **Grounding contract (ADR-053):** an insight is grounded only with a
  supporting quote edge; nodes carry confidence and model and prompt
  versions.
- **Storage:** Postgres holds the corpus and app state, with migrations
  per module. LanceDB is the search index and is moving into Postgres.
  Corpus files and snapshots serve as backup and restore (ADR-092).

## 4. What Bathys reuses, and what it does not

**Reused:**

- the scheduler and job kinds, for ingestion jobs;
- `corpus_migrations` (ADR-174), for Bathys's own ocean tables;
- the extension entry point and serve planes, for Bathys's API routes;
- the settings model (ADR-182);
- the database kernel and the release practice (a lock file pinning a
  platform commit, a compose stack, stack tests).

**Not used by Bathys (scope v0.4):** the text pipeline (transcripts,
insight and quote extraction, grounding of quotes), news, the LLM
providers, the corpus search.

**Caveats for ocean data:**

- Ocean data is numeric and spatial. Evidence has to be a dataset, a
  variable, a time and an area, not a character span; Bathys keeps
  that in its own tables first.
- `Place`, `Observation` and `Event` are not platform kinds today.

## 5. Not covered

- The source of the pipeline stages and the enrichment framework, only
  names and docs.
- Individual RFCs and PRDs beyond a few headers.
- Deployment, costs and ADR statuses beyond the headers. No tests were
  run.
- Where it says "inferred", phase boundaries come from commit counts
  and ADR dates, not a written history.
