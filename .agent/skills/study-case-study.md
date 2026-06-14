# Case study and scenario skill

## When to use

Load when adding case studies (CS1–CS6), fixtures, scenario YAML, or defect injector coverage.

## Scenario files

| File | Contents |
|------|----------|
| `fixtures/scenarios/scenarios.yaml` | Config, geojson, and probe scenarios (CS1, CS3, CS4, CS5-valid, geojson) |
| `fixtures/scenarios/hierarchy-click-vs-circuit.yaml` | CS4 hierarchy collision probe scenario |

`pnpm evaluate` loads all `*.yaml` / `*.yml` in `fixtures/scenarios/`.

**Note:** `evaluate.ts` only reads `probe`, `configFile`, `geojsonFile`, `authTenant`, and `expected`. The `steps` field (if present) is ignored.

## Scenario YAML format

```yaml
- id: CS-example
  description: Short description (T*)
  authTenant: utility-alpha          # optional, for config scenarios
  configFile: fixtures/map-config/utility-alpha/map-config.valid.json  # optional
  geojsonFile: fixtures/geojson/utility-alpha/regions.geojson        # optional
  probe:                             # optional, for runtime classification
    mode: hierarchyExplore
    expectedHierarchyClick: true
    topFeatureSource: network-circuits
    topFeatureLayerType: line
  expected: [T7, T6]
```

## Adding a new case study

1. Write `paper/case-studies/CS<N>-<slug>.md` with symptom → inspection → classification → fix.
2. Add fixture(s) under `fixtures/map-config/` or `fixtures/geojson/`.
3. Add scenario entry to a YAML file with matching `expected` array.
4. Run `pnpm evaluate` — all scenarios must pass.
5. If reproducible in sandbox, add a defect injector toggle or config option in `App.tsx` / `studyMap.ts`.

## Existing case studies

| ID | Defect | Fixture |
|----|--------|---------|
| CS1 | T1 tenant contract | `map-config.wrong-alias.json` |
| CS2 | T2 source-layer | (paper only — no scenario yet) |
| CS3 | T9 multi-state suffix | `map-config.missing-suffix.json` |
| CS4 | T7/T6 hierarchy collision | `hierarchy-click-vs-circuit.yaml` |
| CS5 | T12 config 404 | (paper only — no scenario yet) |
| CS6 | T10 feature-state scale | sandbox large AOI toggle |

## Related

- Rule: [study-fixtures.md](../rules/study-fixtures.md), [study-paper-artifacts.md](../rules/study-paper-artifacts.md)
- Evaluator: `packages/probes/src/evaluate.ts`
