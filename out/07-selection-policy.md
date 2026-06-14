# 6. Selection policy (C3)

Mixed line–polygon maps require explicit **interaction modes** and API choice. Contribution C3 formalizes predicates implemented in `@study/core/selection/interactionPolicy.ts`. **Figure 3** (modes) and **Figure 4** (collision) in `figures/`.

## 6.1 Interaction modes

| Mode | Condition | Click behavior |
|------|-----------|----------------|
| **M1** Hierarchy exploration | Planning map ∧ ¬circuit view | Only `level-*` source clicks → drill-down |
| **M2** Network view | subRegion or circuit selected | All feature clicks disabled; lasso active |
| **M3** Risk / default | ¬planning geography map | Full click stack |

**Predicates:**

```typescript
isHierarchySourceClick(event) :=
  event.features[0].source.startsWith("level-")

isNetworkViewActive(hierarchy) :=
  hierarchy.subRegion ≠ "" ∨ hierarchy.circuit ≠ ""
```

**Policy rule (M1):**

```
ON click(event):
  IF planningGeographyMap:
    IF networkView: RETURN
    IF isHierarchySourceClick(event): handleDrillDown(event)
    RETURN  // do not fall through to circuit popup
```

## 6.2 Feature collision types

| Type | Mechanism | Example |
|------|-----------|---------|
| Z-order | Top rendered layer wins | Icon over circuit line |
| Geometry-type | Fill area vs line stroke | Boundary fill blocks line pick |
| Mode-gate | App suppresses handler | M2 disables clicks |
| Draw-priority | Draw layers intercept | Lasso mode |
| Filter exclusion | Feature filtered out | Hierarchy filter on region_id |
| API split | Rendered ⊂ source | feature-state uses querySourceFeatures |

## 6.3 AOI / lasso (T11, T13)

User draws closed polygon. Client validates ring, simplifies, POSTs GeoJSON to backend for circuit enumeration. Line–polygon intersection semantics are **backend-defined**; frontend owns capture and visualization.

**Hole-aware point-in-polygon (T11):**

```
inside(lng, lat, Polygon) :=
  in_exterior_ring(lng, lat) ∧ ¬(∃ hole: in_ring(lng, lat, hole))
```

Implemented in `@study/core/geometry/pointInPolygon.ts` with unit tests including donut case.

**T13 — Client/server contract:** When AOI results disagree with drawn polygon, classify as geometry contract mismatch between client capture and server intersection rule. Backend algorithm documentation is future work.

## 6.4 Rendered vs source query (RQ4)

| Task | API | Rationale |
|------|-----|-----------|
| Click popup / drill-down | `queryRenderedFeatures` | Must match what user sees |
| Apply feature-state paint | `querySourceFeatures` | All features in loaded tiles |
| Debug blank layer | `querySourceFeatures` | Filter vs missing tiles |
| AOI enumeration | Backend API | Not client-side tile query |

## 6.5 Scale threshold (T10)

Map filter expressions hit literal limits (~200 IDs). At 801+ circuits, `resolveRenderStrategy` switches to `featureState` mode. CS6 demonstrates symptom and fix. Unit test: `renderStrategy.test.ts`.

## 6.6 CS4 motivation

Without M1 policy, circuit line layers win z-order collision at subregion boundary clicks. Users expect drill-down; they get circuit detail (T7). Fix: mode-gate + `isHierarchySourceClick` — not layer removal.
