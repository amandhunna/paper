# Geometry and AOI skill

## When to use

Load when working on AOI lasso, point-in-polygon circuit inclusion, lasso simplification, or T11 polygon topology defects.

## Key modules (`@study/core`)

| Module | Exports | Used by |
|--------|---------|---------|
| `geometry/lassoRing.ts` | `simplifyLassoRing`, `isValidLassoRing` | Sandbox AOI draw in `App.tsx` |
| `geometry/pointInPolygon.ts` | `isLngLatInsidePolygonalGeometry`, `lineStringCentroid` | `circuitsInAoi()` in `studyMap.ts` |

## AOI flow (sandbox)

1. User clicks map vertices while "Start AOI draw" is active (`App.tsx`).
2. Ring closed and simplified via `simplifyLassoRing` (Turf-based, min area `1 m²`).
3. AOI polygon rendered on map via `updateAoiSource`.
4. Circuits included if **line centroid** is inside polygon via `isLngLatInsidePolygonalGeometry`.

## T11 — hole-aware PIP

`pointInPolygon.ts` supports inner rings (donut holes). A circuit centroid inside an outer ring but outside an inner hole should be **excluded**.

Tested in `geometry/__tests__/pointInPolygon.test.ts`. Taxonomy has no `ProbeInput` signal for T11 yet — manual verification only.

## T10 — large AOI render strategy

Sandbox "Large AOI (850 circuits)" toggle mocks `renderStrategy: "featureState"` for T10 classification. Actual circuit count threshold: 801+ in `renderStrategy.ts`.

## Related

- Rule: [study-core-packages.md](../rules/study-core-packages.md)
- Sandbox: `apps/sandbox/src/App.tsx` (AOI state), `apps/sandbox/src/map/studyMap.ts` (`circuitsInAoi`)
