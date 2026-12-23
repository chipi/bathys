# Prototypes

Prototypes are throwaway code kept as evidence for decisions. They live in
the repository's `prototypes/` folder, outside this site; each has a README
with the question, what was measured and the verdict. Provider data and
generated tiles are never committed; each README says how to fetch and
build them.

| Prototype | Question | Result |
|---|---|---|
| [01 Seafloor and water explorer](https://github.com/chipi/bathys/tree/main/prototypes/01-explorer) | Which engine, and can a phone show the seafloor with temperature and currents at depth? | CesiumJS chosen ([ADR-001](adr/ADR-001-globe-engine-cesiumjs.md)); closing out |
| [02 Data on the platform](https://github.com/chipi/bathys/tree/main/prototypes/02-platform-data) | Can a Bathys extension fetch one day of ocean data into the platform and serve it? | Passed |
| 03 Dive transition | Does the surface-to-abyss colour shift carry the feel? | After the moodboard |

The plan behind them is in the [prototype plan](wip/2026-12-22-prototype-plan.md).
