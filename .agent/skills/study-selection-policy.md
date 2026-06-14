# Selection policy skill

## When to use

Load when working on click behavior, drill-down, feature collision, M1/M2/M3 modes, or hierarchy/network view gating.

## Mode table

| Mode | Code value | Click behavior |
|------|-----------|----------------|
| M1 — Hierarchy explore | `hierarchyExplore` | Hierarchy polygons only; drill-down on `level-*` sources |
| M2 — Network view | `networkView` | All clicks suppressed; AOI lasso remains |
| M3 — Full map | `fullMap` | All layers interactive via full handler |

Reference: [docs/system-context.md](../../docs/system-context.md)

## Key functions (`@study/core`)

```typescript
resolveClickPolicy({ mode, hierarchy, event }) → ClickPolicyResult
isHierarchySourceClick(event)  // source starts with "level-"
isNetworkViewActive(hierarchy)  // subRegion or circuit selected
```

## Policy rules

1. **M1 + no network view**: hierarchy `level-*` click → `drillDown`; circuit click → `none`.
2. **M1 + network view active** (subRegion/circuit set): all clicks → `none`.
3. **M2**: all clicks → `none`.
4. **M3**: all clicks → `fullHandler`.

## Network view detection

`isNetworkViewActive` returns true when `subRegion` or `circuit` is non-empty. This is what suppresses M1 clicks in M2-equivalent state without switching mode enum.

## Collision defects

- **T7** (z-order): circuit line wins over hierarchy polygon at same point.
- **T6** (geometry type): line layer queried when polygon fill expected.

Sandbox defect injector "circuits on top" reproduces T7.

## Tests required

Any change to `interactionPolicy.ts` must update `packages/core/src/selection/__tests__/interactionPolicy.test.ts`.

## Related

- Rule: [study-sandbox-map.md](../rules/study-sandbox-map.md)
- Sandbox wiring: `apps/sandbox/src/map/studyMap.ts`
