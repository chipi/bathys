# r10: four code fixes against the technical contract

Date: 2026-12-25. Nothing is committed. All four items are done.

## 1. The prototype route `/oisst/{day}`

Found as described: no `show` check, no cache headers, no cap. Its only callers outside `docs/` were one test in
`ocean/tests/test_oisst.py` and prototype 02, which has its own package and its own copy of the route. The web
app, the stack tests and the scripts do not call it, and `stack/Caddyfile` does not name it.

Changed:

- `ocean/bathys_ocean/routes.py`: the route and its imports are gone. It had no helpers.
- `ocean/tests/test_oisst.py`: the test that read through the route now reads the stored rows, so fetching,
  evidence and "final supersedes preliminary" stay covered.
- `ocean/README.md`, part "Routes": the mention of `/oisst/{day}` is removed, since it would name a route that
  no longer exists.

`prototypes/02-platform-data` keeps its own route; it is not part of the `ocean` extension.

Left for `docs/adr/BA_TA.md`, which still names the route in the text on routes, in the data dictionary row of
`ocean_observation`, in §contracts/open-points and in the Changelog. The first three need an update; the
Changelog is history.

## 2. Jobs in `ocean/README.md`

Found as described: the part told the reader to schedule `jobs-run` at 06:00. It now says that nothing is
scheduled, that `worker.py` and `runs.py` are on hold, and gives the one-shot commands. The schedule file, the
`jobs-run` command and the two test variables of the scheduled job are no longer described there.

## 3. `tiles-render` records its run

Found as described: it wrote no `ocean_run` row. No schema change is needed, since `job` is free text.

Changed: `tiles-render` runs through `runs.run`, as `oisst-fetch` does, as job `tiles.render` on the OISST
dataset. One row per call, with the source day as `source_period` and `records_written` 1 (the map day, also
when the revision is unchanged). It makes one attempt, not three: the input is on disk. A day that is not
stored leaves a `failed` row and exits 1. A second render at the same time exits 1, by the job's lock.

Test: `test_tiles_render_records_its_run` in `ocean/tests/test_maps.py`. Before the change it failed with
`AssertionError: assert [] == [('tiles.render', ...` (1 failed, 50 deselected); it passes now.

`newest_value_day` on such a row is the newest day of `ocean_observation`, as the existing function computes it
for every job, not the newest rendered map day. No route reads it yet.

`docs/adr/BA_TA.md` can now name the job `tiles.render`.

## 4. Allowed hosts of the two dev servers

Found: both `vite.config.js` files allowed a private network's host-name suffix in `server` and `preview`.
Neither listed `localhost`. The `allowedHosts` keys are removed; Vite allows `localhost` and IP addresses by
default. A tracked-file search finds the suffix nowhere else. It remains in the git history.

## Checks

| Command | Exit | Result |
|---|---|---|
| `make ocean-check` | 0 | 51 passed |
| `make stack-test` | 0 | 3 passed |
| `make web-check` | 0 | 10 tests passed, site built |

The Vite configs of the prototypes are covered by none of these, and their dev servers were not started.

## Other differences from the contract, not fixed

Already known: stored observations hold no error estimate, and an event's link to a place picks the first
related place.

- `curated-import` and `dataset-show` write no `ocean_run` row. The data dictionary says "every job" writes it;
  whether these two commands count as jobs is not stated. `curated-import` records itself in `ocean_import`.

This note is not an audit of the code against the contract: it lists what was seen while making the four fixes.
