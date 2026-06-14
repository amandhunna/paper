# Appendix B — Reproducibility

Open-source sandbox: [github.com/.../shapefile-to-selection-study] (update URL before publication).

No Mapbox API token required — MapLibre GL JS with inline GeoJSON fixtures.

## Environment

```bash
pnpm install
pnpm test       # unit tests
pnpm evaluate   # scenario harness
pnpm dev        # http://localhost:5173
```

## Test results (2026-06-14)

| Suite | Files | Tests | Result |
|-------|-------|-------|--------|
| `@study/core` | 4 | 16 | PASS |
| `@study/taxonomy` | 1 | 3 | PASS |
| `@study/probes` | 1 | 3 | PASS |
| **Total** | **6** | **22** | **PASS** |

## Scenario harness (2026-06-14)

`pnpm evaluate` — **7 passed, 0 failed**

| Scenario ID | Input type | Fixture | Expected classes |
|-------------|------------|---------|------------------|
| CS4-hierarchy-click-policy | probe | hierarchy-click-vs-circuit.yaml | T7 |
| CS1-wrong-alias | config | map-config.wrong-alias.json | T1 |
| CS3-missing-suffix | config | map-config.missing-suffix.json | T9 |
| CS4-hierarchy-collision | probe | scenarios.yaml | T7, T6 |
| CS5-valid-config | config | map-config.valid.json | (none) |
| CS-regions-geojson | geojson | regions.geojson | (none) |
| CS-invalid-geojson | geojson | boundary-invalid.geojson | (none) |

## Key artifact paths

| Artifact | Path |
|----------|------|
| Table 1 + classifier | `packages/taxonomy/src/defectClasses.ts` |
| Selection policy | `packages/core/src/selection/interactionPolicy.ts` |
| Tenant resolver | `packages/core/src/tenant/tilesetResolver.ts` |
| Hole-aware PIP | `packages/core/src/geometry/pointInPolygon.ts` |
| Render strategy | `packages/core/src/render/renderStrategy.ts` |
| Inspection CLI | `packages/probes/src/cli.ts` |
| Scenario evaluator | `packages/probes/src/evaluate.ts` |
| Scenario YAML | `fixtures/scenarios/*.yaml` |
| Map configs | `fixtures/map-config/utility-alpha/` |
| GeoJSON fixtures | `fixtures/geojson/utility-alpha/` |
| Sandbox app | `apps/sandbox/` |

## Inspection pipeline doc

`docs/inspection-pipeline.md` — stages 0–5 with CLI mapping.

## Known harness limits

- `CS-invalid-geojson` expects no T5 — inspector checks ring closure only, not self-intersection
- CS2 (T2) and CS5 (T12 404) have no automated scenarios yet
- YAML `steps` fields are documentation-only (evaluator ignores them)
