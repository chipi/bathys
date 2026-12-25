# Spike step 2: the files

Step 2 of [RFC-017](../../rfc/RFC-017-the-spike.md), run on 2026-12-25 with Node 25.3.0 and Python 3.12
(`ocean/.venv`, jsonschema 4.26.0, which was already installed there; nothing was installed).

**Step 2 fails on its first exit line.** Two relations name the organization `intl`, which has no entry in the
mock-up. That is the open question O98 of the owner's decisions. The other three exit lines pass, one with a
limit stated below.

| Exit line of RFC-017 | Result | Number |
|---|---|---|
| Source check off: 43 records validate with 0 unresolved ids | Fail | 0 schema errors, 2 unresolved references |
| Source check on: every fact with no source is named and counted | Pass | 164 of 164 facts |
| Missing source, relation to no file, renamed fact key each exit non-zero | Pass, with a limit | 1, 1, 1 or 2 faults |
| One relation added to the vocabulary validates with no code change | Pass | 0 faults |

## What was built

- `scripts/content_from_mockup.mjs` writes `content/mission/`, `content/asset/` and
  `content/_schema/external-ids.json` from the mock-up. It removes the JSON files of those two folders first, so
  anything added to them by hand is lost on a second run. It stops on a mock-up field it has no rule for.
- `content/_schema/`: `entry.schema.json` (shared), `mission.schema.json`, `asset.schema.json`,
  `relations.json` (the vocabulary) and `external-ids.json` (organization and picture ids).
- `scripts/content_check.py [--no-source-check] [--content DIR]`. `--content` is added so that a copy can be
  checked.

## Commands and outputs

All commands run from the repository root.

### Convert

```text
$ node scripts/content_from_mockup.mjs
content/mission: 11 files
content/asset: 32 files
files converted: 43
missions name assets by id: 25
assets name missions by title: 19 (17 distinct), resolved exactly: 6
  resolved after ignoring punctuation and case: 1
  okeanos-explorer -> "EX2605 Cook Islands" is "EX2605, Cook Islands"
  unresolved, kept as facts of the asset: 12
  okeanos-explorer -> EX2101
  okeanos-explorer -> EX1902
  nautilus -> NA173 Iron Bottom Sound
  nautilus -> NA171 Mariana Arc
  nautilus -> NA153 Johnston Atoll
  falkor-too -> FKt250220 South Sandwich Islands
  falkor-too -> FKt230602 Octopus Odyssey
  oceanxplorer -> Red Sea 2022
  oceanxplorer -> Azores 2023
  oceanxplorer -> Around Africa 2025
  atlantis -> Alvin dives
  alvin -> Alvin dives
  used relations added because only the asset named the mission: 0
aboard links: 5; mission picture choices: 9
asset ids that do not resolve (mission assets, aboard): 0
picture ids with no credit record: 0
organization references: 49 to 24 known ids
organization ids that do not resolve: 2
  ocean-drilling -> intl
  go-ship -> intl
facts: 164; source list entries: 148
entries with an empty source list: 3
  hms-challenger
  trieste
  deepsea-challenger
entries with no card fact: 22
  (22 asset ids)
```

A second run writes the same bytes (`shasum` of every file under `content/` compared before and after).

A separate comparison of every value in the mock-up's 43 records (1,546 values) with the converted file found
two kinds not present as written: the `v` flags, and the six mission titles that resolved to a mission, which
the mission's `used` relation now carries.

### Check, source check off

```text
$ ocean/.venv/bin/python scripts/content_check.py --no-source-check
content/mission/go-ship.json: relation 'run_by' -> organization/intl: no such record
content/mission/ocean-drilling.json: relation 'run_by' -> organization/intl: no such record
43 files, 164 facts, 91 links by id; faults: 2 (schema 0, reference 2, facts with no source 0,
entries with no source 0, sample marks 0); source check off
EXIT=1
```

The summary is one line; it is wrapped here and below. The 91 links are relations and picture choices.

### Check, source check on

```text
$ ocean/.venv/bin/python scripts/content_check.py
content/asset/alvin.json: fact 'crew' has no source
  ... one line per fault ...
content/asset/deepsea-challenger.json: the entry has no source for its text
content/asset/hms-challenger.json: the entry has no source for its text
content/asset/okeanos-explorer.json: video 'A dive, as streamed' is marked sample
content/asset/trieste.json: the entry has no source for its text
43 files, 164 facts, 91 links by id; faults: 170 (schema 0, reference 2, facts with no source 164,
entries with no source 3, sample marks 1); source check on
EXIT=1
```

Facts with no source: 164 (127 in assets, 37 in missions; 12 of the 164 are the unresolved mission titles).
Every fact of the mock-up is in this count, because the mock-up ties no link to a fact.

### Planted faults and the added relation

With the source check on, the real content already fails, so a plant in it proves nothing. The script below
makes a fresh copy of `content/` for each case and first makes it clean with test data: an `intl` id, a source
on every fact and no sample mark. Each plant is then the only fault. Save it outside the repository as
`plant.py` and run `ocean/.venv/bin/python -I plant.py <empty-folder>`.

```python
import json, shutil, subprocess, sys
from pathlib import Path

repo, tmp = Path.cwd(), Path(sys.argv[1])

def edit(root, name, change):
    path = root / name
    data = json.loads(path.read_text())
    change(data)
    path.write_text(json.dumps(data, indent=2))

def source(e):
    test = {"id": "s1", "label": "test", "url": "https://example.org", "kind": "report"}
    e["sources"] = e["sources"] or [test]
    for f in e["facts"]:
        f["sources"] = [e["sources"][0]["id"]]
    for v in e.get("videos", []):
        v.pop("sample", None)

def baseline(label):
    root = tmp / label / "content"
    shutil.rmtree(root.parent, ignore_errors=True)
    shutil.copytree(repo / "content", root)
    edit(root, "_schema/external-ids.json", lambda d: d["organization"].append("intl"))
    for path in [*root.glob("asset/*.json"), *root.glob("mission/*.json")]:
        edit(path.parent, path.name, source)
    return root

def check(label, root):
    command = [sys.executable, repo / "scripts/content_check.py", "--content", root]
    done = subprocess.run(command, capture_output=True, text=True)
    print(f"--- {label}\n{done.stdout}{done.stderr}EXIT={done.returncode}")

def run(label, name=None, change=None):
    root = baseline(label)
    if change:
        edit(root, name, change)
    check(label, root)

knorr, argo = "asset/knorr.json", "mission/argo.json"
supported = lambda e: e["relations"].append(
    {"relation": "supported_by", "to_kind": "asset", "to_id": "knorr"})
run("baseline")
run("missing-source", knorr, lambda e: e["facts"][0].update(sources=[]))
run("relation-to-no-file", argo, lambda e: e["relations"][-1].update(to_id="no-such-float"))
run("renamed-key-value", knorr, lambda e: e["facts"][0].update(key="launched"))
run("renamed-key-field", knorr, lambda e: e["facts"][0].update(name=e["facts"][0].pop("key")))
run("renamed-key-no-reference", knorr, lambda e: e["facts"][1].update(key="hull_length"))
run("relation-not-in-vocabulary", argo, supported)

root = baseline("relation-added")
edit(root, "_schema/relations.json", lambda v: v.append(
    {"name": "supported_by", "from": ["mission"], "to": ["asset"],
     "phrase": "supported by", "inverse": "supported", "imported": True}))
edit(root, argo, supported)
check("relation-added", root)
```

The printed lines, with the summary lines cut to the fault count:

| Case | Printed line | Faults | Exit |
|---|---|---|---|
| baseline | none | 0 | 0 |
| missing-source | `content/asset/knorr.json: fact 'built' has no source` | 1 | 1 |
| relation-to-no-file | `content/mission/argo.json: relation 'used' -> asset/no-such-float: no such record` | 1 | 1 |
| renamed-key-value | `content/asset/knorr.json: card names fact 'built', which the entry does not have` | 1 | 1 |
| renamed-key-field | `content/asset/knorr.json: schema: facts/0: 'key' is a required property`, and one line for `name` | 2 | 1 |
| renamed-key-no-reference | none | 0 | 0 |
| relation-not-in-vocabulary | `content/mission/argo.json: relation 'supported_by' is not in the vocabulary` | 1 | 1 |
| relation-added | none | 0 | 0 |

**The limit of the renamed-key test.** A changed key value is caught only where something refers to it. In
these files that is the `card` list alone. 22 of the 32 assets have an empty one, and on every entry the facts
outside `card` can be renamed with no fault (the sixth case).

## What the specification does not settle, and what was decided

1. **`intl` has no organization entry** (O98, D40). No entry and no substitute operator was made up.
2. **`pic` is a picture id, not an asset id.** TA §contracts/curated-files says "`pic` to assets"; RFC-004 §4
   calls it a choice of picture; the data names `titanic-bow`, which is a credit record and no asset. The
   first run of the checker followed TA and reported that as a third unresolved id. The checker now resolves
   `pic` and `gallery` against the credit record ids. TA needs the correction.
3. **Organization and picture ids come from `_schema/external-ids.json`**, written by the converter, until
   organization files and credit records are part of `content/`. It stands in for both and goes then.
4. **"A renamed fact key" has nothing to fail against.** RFC-004 §2 puts the card's facts in a descriptor per
   kind. No label is shared by all missions or all assets, so a kind-wide list cannot work for these two
   kinds. Each entry has a `card` list of fact keys instead, a field TA does not have. It follows the
   mock-up's `catalog.js`: the first three facts of a mission, and `built` of an asset. No descriptor was
   written.
5. **Sources replace `links`.** Both are `{label, url, kind}`; one list, with ids `s1`, `s2` and so on. Every
   fact has `sources: []`. No link was assigned to a fact by guess.
6. **What counts as a fact.** The mock-up's `specs`, and an asset's mission title with no entry. `years`,
   `status`, `depth`, `curio`, `lede`, `about`, the story and the relations carry no source of their own in the
   proposed shape. The check asks only that the entry's source list is not empty.
7. **Mission titles match ignoring punctuation and case.** RFC-004 §3 counts 6 matches of 19; the seventh
   differs by a comma. An unmatched title is a fact with the key `mission_<title>` and the label "Mission".
8. **`org` and `orgs` both become `run_by`.** `runBy`, one wording for all operators, is the `note` of the
   first such relation. The documents name no place for it.
9. **`kind` in a file is the sub-kind**, as in the mock-up. The folder is the Atlas kind. The data dictionary
   calls the column `subkind`.
10. **`checked` is optional and absent.** The `v` flag has no date and no name, and neither was made up. An
    entry with `v` not true would stop the converter; none exists.
11. **A `sample` mark fails the source check**, following TA §constraints/every-fact-has-a-source. One video
    has it. It passes with the source check off.
12. **`links` of kind** are a free string in the schema (`operator`, `report`, `pointer` and so on): no
    document lists the values.
13. **Story art and beats are objects**, where the mock-up has arrays by position. `track`, a flag for a sample
    track in the mock-up, is kept and no check reads it.
14. **`pointer` sources count as sources** ("one source of any kind is enough"). Some are Wikipedia.

## Hand-written values

None in the entries: no date, no position and no source was typed. Fact keys and `card` are derived by rule.

Written by hand, outside the entries:

- the two display phrases of each of the ten relations in `relations.json`; RFC-004 §4 gives none;
- the sub-kind and status values in the two kind schemas, read from the mock-up.

What a person still has to write:

- a source for each of 164 facts, and a source list for 3 assets;
- `checked` for 43 entries;
- the operator of `ocean-drilling` and `go-ship` (O98);
- dates, if the import is to fill `date_start` and `date_end`. TA's file shape has no date field for a mission
  or an asset, and `years` is free text in several forms (`1872–1876`, `23 Jan 1960`, `Feb–Mar 1977`,
  `from 1959`, `to 2026`, `Jul–Sep 1985; Jul 1986`). Nothing was derived from it.

Positions: none needed; neither kind has one.

## Secrets scan

`scan.sh --tree scripts` passes. `scan.sh --tree content` reports seven `generic-api-key` findings in four
asset files. All seven lines are fact keys made from mission titles (for example
`"key": "mission_na173_iron_bottom_sound"`), so they are false positives. A commit guard that runs gitleaks is
expected to stop on them; that was not tried. Neither the keys nor the scanner's settings were changed.

## Not verified

- No source address was fetched, and no source was read against a fact.
- Picture ids were matched to credit records, not to files on disk. The story art path and video addresses are
  not checked.
- `make docs-check` passes with this note (327 checks, 0 failed, 1 skipped; strict build). The note is not
  in the site's navigation, which the build reports as information only.
- The files were not loaded by any page or import (steps 3 and 5).
- The checker needs `jsonschema`, which `ocean/.venv` has through the platform. RFC-004 §3 puts the validator in
  the web toolchain; that dependency is not approved and was not added.
