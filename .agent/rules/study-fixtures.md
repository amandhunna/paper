# Fixtures

Applies to `fixtures/`.

## Directory layout

| Path | Contents |
|------|----------|
| `fixtures/geojson/utility-alpha/` | Synthetic GeoJSON (regions, circuits, offset, invalid boundary) |
| `fixtures/map-config/utility-alpha/` | Map-config JSON variants (valid, wrong-alias, missing-suffix) |
| `fixtures/scenarios/` | YAML scenario harness entries |

## Naming conventions

- Canonical tenant: `utility-alpha` only.
- Defect variants: descriptive suffix (`circuits-offset.geojson`, `boundary-invalid.geojson`, `map-config.wrong-alias.json`).
- Scenario IDs: `CS<N>-<slug>` or `CS-<descriptive-name>`.

## Scenario YAML schema

Required fields: `id`, `description`, `expected` (array of `DefectClassId`, may be empty `[]`).

Optional fields: `probe`, `configFile`, `geojsonFile`, `authTenant`.

The `steps` field is **not evaluated** by `evaluate.ts` — use `probe` for runtime classification tests.

## After editing fixtures

1. Run `pnpm evaluate` — all scenarios must pass.
2. If GeoJSON changed, verify sandbox still loads via Vite `?url` imports in `studyMap.ts`.
3. If map-config changed, run `pnpm inspect -- config --tenant utility-alpha --file <path>`.

## Sanitization

No real tenant names, production tileset URLs, or API keys. See [study-sanitization.md](study-sanitization.md).
