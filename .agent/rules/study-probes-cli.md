# Probes CLI

Applies to `packages/probes/`.

## CLI contract

Entry: `pnpm inspect -- <command>` (runs `packages/probes/src/cli.ts` via tsx).

| Command | Args | Output |
|---------|------|--------|
| `config` | `--tenant <id> [--file <path>]` | JSON inspection result; exit 0 if ok |
| `geojson` | `<path>` | JSON geometry/CRS report; exit 0 if ok |
| `classify` | `--probe <json-file>` | JSON `{ classes, details }`; exit 0 |
| `test` | — | Runs `pnpm test` in workspace |

All paths resolve relative to **repo root**. Default fixture paths are under `fixtures/`.

## Module map

| Module | Role |
|--------|------|
| `cli.ts` | Command router |
| `inspectConfig.ts` | Map-config validation; T1/T9 warnings |
| `inspectGeoJson.ts` | Ring closure + WGS84 bbox (T5 ring-closure only, T3 CRS warning) |
| `runtimeStats.ts` | `classifyProbe` wrapper, `buildRuntimeStats`, `runtimeStatsToProbe` |
| `evaluate.ts` | Scenario YAML harness |

`classify` uses `classifyProbe()` from `runtimeStats.ts`, which wraps `classifyFromProbe()` and returns:

```json
{
  "classes": ["T7"],
  "details": [{ "id": "T7", "name": "...", "fixClass": "..." }]
}
```

## Scenario evaluator

`packages/probes/src/evaluate.ts` loads all `fixtures/scenarios/*.yaml` and checks `expected` vs actual defect IDs.

When changing inspection or classification logic:
1. Run `pnpm evaluate`.
2. Update scenario YAML `expected` arrays if behavior intentionally changed.
3. Add a scenario for new defect coverage.

## JSON output

- Always `JSON.stringify(result, null, 2)` to stdout.
- Errors to stderr; non-zero exit on failure.
