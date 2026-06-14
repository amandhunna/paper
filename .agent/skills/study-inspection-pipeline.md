# Inspection pipeline skill

## When to use

Load this skill when diagnosing map defects, running inspection CLI, classifying probes, or tracing tenant-to-pixel identity chains.

## Five-stage pipeline

Full reference: [docs/inspection-pipeline.md](../../docs/inspection-pipeline.md)

| Stage | Action | CLI |
|-------|--------|-----|
| 0 — Reproduce | Record M1/M2/M3, zoom, hierarchy filters, defect injector state | Sandbox UI |
| 1 — Identity chain | `auth tenant → normalizeTenantId → map-config → resolveTilesetTenantId` | `pnpm inspect -- config --tenant utility-alpha` |
| 2 — Tileset inventory | Verify `{url, source-layer, geometry type}` per layer | Config output + sandbox layer list |
| 3 — QGIS / source | CRS EPSG:4326, valid polygons, closed rings | `pnpm inspect -- geojson <path>` |
| 4 — Runtime probes | `queryRenderedFeatures`, render strategy, feature count | Sandbox click probe panel |
| 5 — Classify | Map to T1–T13, fix class: data \| config \| policy \| layer order | `pnpm inspect -- classify --probe <json>` |

## Batch validation

```bash
pnpm evaluate
```

Loads all `fixtures/scenarios/*.yaml` and compares `expected` vs actual defect IDs.

## Classification contract

`classifyFromProbe(probe: ProbeInput)` in `@study/taxonomy` — do not write parallel classifiers.
CLI `classify` wraps via `classifyProbe()` → `{ classes, details }`.

### Auto-detected (probe signals)

- `wrongTilesetAlias` / `tenantMismatch` → T1
- `missingSuffixes` → T9
- `configNotFound` → T12
- `geojsonInvalid` → T5
- `crsSuspect` → T3
- `renderStrategy: "featureState"` → T10
- Hierarchy click with non-`level-` top source → T7
- Line layer on hierarchy click → T6

### Manual inspection only (no probe signal yet)

- **T2** source-layer contract — compare tileset source-layer vs code constant
- **T4** datum shift — QGIS coordinate readout vs survey marker
- **T8** property key contract — `querySourceFeatures` property dump
- **T11** polygon topology (AOI donut hole) — hole-aware PIP unit test

### GeoJSON T5 limitation

`inspectGeoJson` checks **ring closure only**, not self-intersection. A closed but self-intersecting polygon will not trigger T5 automatically.

## Related

- Rules: [study-probes-cli.md](../rules/study-probes-cli.md), [study-core-packages.md](../rules/study-core-packages.md)
- Checklist: [paper/appendix-checklist.md](../../paper/appendix-checklist.md)
