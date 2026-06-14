# Core and taxonomy packages

Applies to `packages/core/` and `packages/taxonomy/`.

## `@study/core`

Pure functions only — no React, no MapLibre, no filesystem I/O.

| Module | Key exports | Notes |
|--------|-------------|-------|
| `selection/interactionPolicy.ts` | `resolveClickPolicy`, `isHierarchySourceClick`, `isNetworkViewActive` | Tests required on change |
| `tenant/tilesetResolver.ts` | `resolveTilesetTenantId`, `normalizeTenantId`, `setMapConfigForTests` | Test hooks for config inspection |
| `tenant/fetchMapConfig.ts` | `fetchMapConfig` | Generic async fetch; sandbox uses ad-hoc fetch instead |
| `geometry/pointInPolygon.ts` | `isLngLatInsidePolygonalGeometry`, `lineStringCentroid` | Hole-aware PIP (T11) |
| `geometry/lassoRing.ts` | `simplifyLassoRing`, `isValidLassoRing` | AOI lasso; no tests yet |
| `render/renderStrategy.ts` | `resolveRenderStrategy`, `computeCircuitStats` | T10 feature-state threshold |
| `layers/hierarchyLayerSpec.ts` | `buildStandardHierarchyStack`, `buildHierarchyLayerPair` | Reference only — sandbox hardcodes `level-2-*` IDs |

Changes to selection policy **require** tests in `selection/__tests__/interactionPolicy.test.ts`.

## `@study/taxonomy`

- `DEFECT_CLASSES` array defines T1–T13. **Do not renumber or remove IDs** — paper Table 1 depends on them.
- `classifyFromProbe(probe: ProbeInput)` is the classification contract. Extend `ProbeInput` fields, not ad-hoc classifiers elsewhere.
- `ProbeInput` fields map to defect signals (e.g. `wrongTilesetAlias` → T1, `renderStrategy: "featureState"` → T10).
- **No auto-probe for T2, T4, T8, T11** — manual inspection only until probe signals are added.

## Dependency direction

```
@study/taxonomy  (no deps on core)
@study/core      (no deps on taxonomy)
@study/probes    → core, taxonomy
@study/sandbox   → core, taxonomy
```

Never import sandbox or probes from core/taxonomy.
