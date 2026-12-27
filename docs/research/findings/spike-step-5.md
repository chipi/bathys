# Spike step 5: the import

Step 5 of [RFC-017](../../rfc/RFC-017-the-spike.md), run on 2026-12-25 with the `ocean` environment
(Python 3.12, the platform at the commit in `PLATFORM_REF`) and the Postgres 18 of `ocean/compose.yml`.
Nothing was installed.

**All four exit lines pass.** The results table of RFC-017 is not filled in by this run.

| Exit line of RFC-017 | Result | Number |
|---|---|---|
| 43 record rows with matching hashes | Pass | 43 rows from 43 files, 0 hash mismatches |
| A second run changes 0 rows | Pass | 0 inserted, 0 updated, 0 deleted; 43 records and 79 relations unchanged |
| Deleting a file removes its row and its relations | Pass | 1 row and its 2 relations gone; 3 relations to it remain |
| A hand-changed row makes verification exit non-zero | Pass | exit 1 with 1 difference, and with 2 |

"0 rows" counts records and relations. Every import run adds its own row to `ocean_import`, the second one too.
The third line holds for the relations a file states. See "What the documents did not settle", point 5.

## What was built

- `ocean/bathys_ocean/tables.py` and `db/versions/ocean_0002_curated.py`: the three tables, as Core tables.
- `ocean/bathys_ocean/curated.py`: the importer and the command `curated-import --content DIR [--verify]`,
  registered in `__init__.py` through `cli_commands`.
- `ocean/tests/test_curated_import.py`: 6 tests. They create a database of their own on the same server,
  migrate it and drop it, because a full reconcile of a few files would delete the development rows.
- `ocean/README.md`: the command.

## Commands and outputs

The environment of every command:

```text
PODCAST_DATABASE_URL=postgresql://bathys:local-only@127.0.0.1:55433/bathys_dev
PODCAST_DB_PLANE=player OCEAN_DATA_DIR=<repo>/ocean/.data APP_DATA_DIR=<repo>/ocean/.data/app
```

Below, `python` is `ocean/.venv/bin/python`, `psql` is `psql -U bathys -d bathys_dev` inside the container,
`curated-import` is `python -m podcast_scraper.cli curated-import`, and `REPO` and `SCRATCH` replace local
paths. The JSON lines are cut to the fields that matter; the full `counts` are in `ocean_import`.

### Migration

```text
$ python -m podcast_scraper.cli db upgrade --plane player
schema shared: shared_0001_app_releases (head shared_0001_app_releases)
applied: nothing
schema corpus: corpus_0038_documents_retired (head corpus_0038_documents_retired)
applied: nothing
plane player: 0004_plans (head 0004_plans)
applied: nothing
module ocean on plane player: ocean_0002_curated (head ocean_0002_curated)
applied: ocean_0002_curated
EXIT=0
```

The process took 0.82 s. The tables are in the schema `player`: `ocean_curated_record`,
`ocean_curated_relation`, `ocean_import`, beside `ocean_evidence`, `ocean_observation` and
`alembic_version_ocean`. Alembic's `compare_metadata` of the `ocean_` tables with `tables.py` gives 0
differences. The downgrade was not run.

### First import

```text
$ curated-import --content REPO/content
{"import_id": 1, "commit": "3c61c2adcd81...", "files": 43, "inserted": 43, "updated": 0, "deleted": 0,
 "unchanged": 0, "relations": 79, "relations_inserted": 79,
 "relations_without_record": {"organization": 49}, "seconds": 0.28}
EXIT=0
$ ls content/mission/*.json content/asset/*.json | wc -l
43
psql> counts of player.ocean_curated_record and player.ocean_curated_relation
 records | relations
      43 |        79
```

The process took 0.64 s from start to exit, 0.28 s of it in the command.

| Relation | To | Rows |
|---|---|---|
| `operated_by` | organization | 32 |
| `run_by` | organization | 17 |
| `used` | asset | 25 |
| `carried_by` | asset | 5 |

The files state 79 relations, counted apart from the importer. 49 point at an organization, which has no file.
2 of the 49 are `go-ship run_by intl` and `ocean-drilling run_by intl` (O98).

The hashes were computed again from the files by a script that does not import the extension, and compared
with the rows:

```text
43 rows, 0 hash mismatches; 79 relations stated in the files
```

| Kind | Rows | `depth_m` set | `lon` set | `date_start` set | `external_id` set |
|---|---|---|---|---|---|
| asset | 32 | 25 | 0 | 0 | 0 |
| mission | 11 | 0 | 0 | 0 | 0 |

### Second run

```text
$ curated-import --content REPO/content
{"import_id": 2, "files": 43, "inserted": 0, "updated": 0, "deleted": 0, "unchanged": 43,
 "relations": 79, "relations_inserted": 0, "relations_updated": 0, "relations_deleted": 0,
 "relations_unchanged": 79, "seconds": 0.201}
EXIT=0
$ curated-import --content REPO/content --verify
verify: 43 files, 79 relations, 0 differences
EXIT=0
```

### A deleted file

A copy of `content/` without `asset/alvin.json`, imported into the same database. Before:

```text
 rec | from_alvin | to_alvin
   1 |          2 |        3
```

```text
$ curated-import --content SCRATCH/content-del
{"import_id": 3, "commit": null, "files": 42, "deleted": 1, "unchanged": 42, "relations": 77,
 "relations_deleted": 2, "relations_without_record": {"asset": 3, "organization": 48}, "seconds": 0.152}
EXIT=0
 records | relations | rec | from_alvin | to_alvin
      42 |        77 |   0 |          0 |        3
$ curated-import --content REPO/content
{"import_id": 4, "files": 43, "inserted": 1, "unchanged": 42, "relations": 79,
 "relations_inserted": 2, "seconds": 0.154}
EXIT=0
```

### A row changed by hand

```text
psql> update player.ocean_curated_record set depth_m=1 where kind='asset' and id='alvin';
UPDATE 1
$ curated-import --content REPO/content --verify
DIFF record asset/alvin: depth_m is 1.0 in the row, 6500 in the files
verify: 43 files, 79 relations, 1 differences
EXIT=1
$ curated-import --content REPO/content
{"import_id": 5, "files": 43, "updated": 1, "unchanged": 42, "seconds": 0.145}
EXIT=0
$ curated-import --content REPO/content --verify
verify: 43 files, 79 relations, 0 differences
EXIT=0

psql> update ... set record_hash=repeat('0',64) where kind='mission' and id='argo';
psql> delete from player.ocean_curated_relation where from_id='go-ship' and to_id='intl';
$ curated-import --content REPO/content --verify
DIFF record mission/argo: record_hash is '000...000' in the row, '294b1e4a...7ba7be' in the files
DIFF relation mission/go-ship run_by organization/intl: in the files, no row
verify: 43 files, 79 relations, 2 differences
EXIT=1
$ curated-import --content REPO/content
{"import_id": 6, "files": 43, "updated": 1, "unchanged": 42, "relations_inserted": 1, "seconds": 0.155}
EXIT=0
$ curated-import --content REPO/content --verify
verify: 43 files, 79 relations, 0 differences
EXIT=0
```

**A re-import repairs a row changed by hand**, it does not only notice it: it compares every column of a row
with the file, not the hash alone.

### Tests

```text
$ python -m pytest REPO/ocean/tests -q -p no:cacheprovider --basetemp=SCRATCH/pytest
9 passed, 1 warning in 2.91s
EXIT=0
```

The warning is a deprecation in FastAPI's test client. No `ocean_test_` database was left on the server.
The tests of the import were written with the importer, not before it: nothing here fixes a bug.

The gitleaks tree scan passes on `ocean/bathys_ocean` and `ocean/tests`.

Two commands of the measurement were refused by the shell's guard before anything ran: shell arithmetic for
timing, and a program named through a variable. Both were rewritten with plain timestamps and literal paths.

## Columns, and where they differ from TA §contracts/data-dictionary

- `ocean_curated_record`: key `kind`, `id`; `subkind`, `lon`, `lat`, `geometry` (JSON), `min_lon`, `min_lat`,
  `max_lon`, `max_lat`, `depth_m`, `position_precision`, `date_start`, `date_end`, `record_hash`, `import_id`
  (foreign key), `external_id`. `external_id` is TA's proposal and is followed. No `platform_id`, as TA says.
- `ocean_curated_relation`: key `from_kind`, `from_id`, `relation`, `to_kind`, `to_id`; `on`, TA's proposal.
- `ocean_import`: `id`, `commit`, `imported_at`, `status`, `counts` (JSON). Here `commit` is nullable, as
  content outside a git checkout has none.

All three tables are proposed in TA. TA gives no nullability: every column outside a key is nullable except
`subkind`, `record_hash`, `import_id`, `imported_at`, `status` and `counts`. All three are on the `player`
plane only, as `ocean_0001` is.

## What the documents did not settle, and what was decided

1. **The canonical form.** TA and RFC-004 name it and do not define it. Used: the parsed file written again as
   JSON with sorted keys, separators `,` and `:`, no ASCII escaping, in UTF-8; SHA-256 of those bytes. A number
   is written as Python writes it, so `1.0` and `1` give different hashes. It is not RFC 8785.
2. **The hash covers the whole file.** A change to prose alone updates the row, though no key changed. The run
   then counts 1 updated.
3. **Verification compares every column**, `import_id` apart, and every relation with its `on`. TA rule 4 and
   RFC-004 §5 name counts and a hash per record; those miss a hand change to any other column (the `depth_m`
   case above leaves the hash right) and to relations.
4. **A relation to something with no record is stored as given** and counted by target kind
   (`relations_without_record`). That covers all 49 organization relations, not the 2 to `intl` alone. The
   import does not read `_schema/external-ids.json`, so it does not tell `intl` from a real organization.
5. **Relations to a deleted record stay.** They are stated by other files, which still exist: after deleting
   `alvin.json`, 3 rows still point at `asset/alvin` and the run counts them. The import does not fail on them,
   as it does not validate again (RFC-004 §3); `scripts/content_check.py` is what rejects such content. TA
   should say which relations are "its relations".
6. **Dates.** No mission or asset file has a date field. `date_start` and `date_end` are read from fields of
   those names, which no schema allows yet, and are null in all 43 rows. Nothing is derived from `years`.
7. **`depth_m`** is read from `depth_m`, else from `depth`. An asset's `depth` is what it is rated for or
   reaches each cycle; a place's `depth_m` is how deep it lies. One column then holds two meanings, and
   `depthNote` is not stored.
8. **Positions and bounds.** No file has a position or geometry. Read as `position {lon, lat, precision}` and
   GeoJSON `geometry` with `coordinates`. Bounds are the plain minimum and maximum of a geometry's
   coordinates: wrong for a shape that crosses the antimeridian, and not filled from a point `position`. A
   `GeometryCollection` or a `Feature` is refused.
9. **Which folders are kinds.** Every folder of `content/` whose name does not start with `_` or `.`; the
   folder name is the kind. No descriptor exists (RFC-004 §2), so the field names are fixed in the importer,
   where RFC-004 puts them in the descriptor.
10. **The vocabulary is read** from `_schema/relations.json`: a relation marked `imported: false` is not
    stored, and one it does not list fails the import. A folder without that file is refused, so a mistyped
    `--content` does not delete every row.
11. **The same relation stated twice in one file fails the import.** The key has no `on`, so an asset that
    dived twice at one place on two days cannot be stored as two rows. TA needs `on` in the key, or one date.
12. **Reconcile is a difference, not a replacement.** RFC-004 §5 says the transaction replaces the rows; rows
    that already match are left alone here, or `import_id` would change on every run. `import_id` is the run
    that last wrote the row.
13. **A failed run leaves a row** in `ocean_import` with `status` `failed` and the error in `counts`, after its
    transaction rolled back. So route 17 must read the newest `succeeded` row, not the newest row.
14. **`commit` is the `HEAD` of the checkout that holds the content folder.** Uncommitted changes to the
    content do not change it, so the value can name a commit the rows do not match.
15. **`--verify` writes nothing**, not even a run row, and compares with the files on disk, not with the commit
    of the last import.

## What step 6 meets

Nothing here blocks route 8 or route 17 being written. Read, not run:

- **Route 17 and the test place.** Step 6 adds a place file and a relation that are test data and no part of
  the content. Imported from a copy of `content/` outside git, `commit` is null and cannot equal the commit of
  the site build. A throwaway local clone with the test files committed in it, used for both the build and the
  import, would give both one commit.
- The web app records no commit yet (findings of steps 3 and 4).
- Route 8 joins `ocean_event`, which does not exist, and its synthetic row needs evidence of kind `record`,
  which `ocean_evidence` cannot hold while `obs_date`, `dataset_doi` and `variables` are not nullable.

## Not verified

- No clean checkout and no empty database for the development run; the tests migrate an empty database.
- Two imports at the same time were not tried. No lock is taken; the primary keys are expected to make one of
  them fail and roll back.
- The rollback on a difference found after the write was not forced. A test forces a failure while reading
  the files, before the transaction.
- Position, geometry, `on` dates and unimported relations are tested with made-up data only.
- Times are one run each on a development laptop whose load was not recorded. Nothing ran at a larger size.
- `content/` was not checked against its schemas in this run, and `make docs-check` was not run.
