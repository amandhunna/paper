# Sandbox map app

Applies to `apps/sandbox/`.

## Stack

- **MapLibre GL JS** (not Mapbox GL).
- Inline GeoJSON via Vite `?url` imports from `fixtures/geojson/utility-alpha/`.
- React for sidebar UI; map logic in `src/map/studyMap.ts`.

## Interaction modes (UI labels → code)

| UI | Code `InteractionMode` | Click behavior |
|----|------------------------|----------------|
| M1 | `hierarchyExplore` | Hierarchy polygons only; drill-down |
| M2 | `networkView` | Clicks disabled; AOI lasso active |
| M3 | `fullMap` | All layers interactive |

Use `resolveClickPolicy` from `@study/core` — do not duplicate policy in the sandbox.

## Defect injectors (sidebar toggles)

| Toggle | Defect class | Mechanism |
|--------|-------------|-----------|
| Z-order: circuits on top | T7 | Layer stack order |
| CRS offset circuits | T3 | Merged offset GeoJSON |
| Large AOI (850 circuits) | T10 | Mock render strategy |

## Runtime probe flow

1. `queryRenderedFeatures` at click point.
2. `resolveClickPolicy` → action.
3. `classifyFromProbe` → taxonomy hint displayed in sidebar.

## Source naming

- Hierarchy layers: source IDs starting with `level-`.
- Network layers: `network-circuits-*`.

Keep map init and click wiring in `studyMap.ts`; keep React state in `App.tsx`.
