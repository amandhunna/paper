# Inspection pipeline

Five-stage pipeline from auth tenant to taxonomy classification.

## Stage 0 — Reproduce

Record interaction mode (M1/M2/M3), zoom, hierarchy filters, defect injector state.

## Stage 1 — Identity chain

```
auth tenant_id
  → normalizeTenantId()
  → GET map-config/{tenant}.json
  → tilesetTenantId ?? normalized tenant
  → resolveTilesetTenantId()
```

CLI: `pnpm inspect config --tenant utility-alpha`

## Stage 2 — Tileset inventory

Verify `{url, source-layer, geometry type}` for each layer:

| Level | Pattern | Layer types |
|-------|---------|-------------|
| State | `{t}_states` | fill + line |
| Region | `{t}_regions` | fill + line |
| Subregion | `{t}_subregions` | fill + line |
| Network | `{t}_circuits` or `{t}_circuits_{suffix}` | line |

## Stage 3 — QGIS source inspection

- CRS: expect EPSG:4326 for web export
- Topology: valid polygons, closed rings
- Attributes: match primaryKey fields

CLI: `pnpm inspect geojson <path>`

## Stage 4 — Runtime probes

- `queryRenderedFeatures(point)` — top feature at click
- Feature count / render strategy in sandbox stats panel
- Taxonomy hint from `@study/taxonomy`

## Stage 5 — Classify and fix

Map to Table 1 (T1–T13) → fix class: data | config | policy | layer order.

CLI: `pnpm inspect classify --probe <json>`
CLI: `pnpm evaluate` (batch scenarios)
