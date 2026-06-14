# 5. Inspection pipeline (C2)

We organize diagnosis into six stages from reproduction to classification. **Figure 2** (`figures/fig2-pipeline.mmd`) shows the tenant-to-pixel flow.

## Stage 0 — Reproduce

Record interaction mode (M1/M2/M3), zoom, hierarchy filters, and any defect injector state. Most "cannot reproduce" reports omit mode context.

## Stage 1 — Identity chain

```
auth tenant_id
  → normalizeTenantId()        // strip -dev, -qa; preserve _
  → GET map-config/{tenant}.json
  → tilesetTenantId ?? normalized tenant
  → resolveTilesetTenantId()
```

CLI: `pnpm inspect config --tenant utility-alpha`

Common failure: underscore vs hyphen normalization breaking CDN keys (CS1, T1).

## Stage 2 — Tileset inventory

Verify `{url, source-layer, geometry type}` for each layer:

| Level | Pattern | Layer types |
|-------|---------|-------------|
| State | `{t}_states` | fill + line |
| Region | `{t}_regions` | fill + line |
| Subregion | `{t}_subregions` | fill + line |
| Network | `{t}_circuits` or `{t}_circuits_{suffix}` | line |

Check `circuitTileStateSuffixes` for multi-partition tenants (CS3, T9).

## Stage 3 — QGIS source inspection

Offline validation before blaming the runtime:

- CRS: expect EPSG:4326 for web export
- Topology: valid polygons, closed rings, hole orientation
- Attributes: join keys match primaryKey fields in code

CLI: `pnpm inspect geojson <path>`

## Stage 4 — Runtime probes

In browser or sandbox:

- `queryRenderedFeatures(point)` — top feature at click
- Feature count / render strategy in stats panel
- Taxonomy hint from `@study/taxonomy`

## Stage 5 — Classify and fix

Map observation → Table 1 class → fix class:

| Fix class | Examples |
|-----------|----------|
| **data** | Re-export shapefile, fix geometry |
| **config** | CDN JSON, tilesetTenantId, suffixes |
| **policy** | M1/M2/M3 click handler |
| **layer order** | beforeId chain, z-order |

CLI: `pnpm inspect classify --probe <json>`

Batch: `pnpm evaluate` runs YAML scenarios against the classifier.

## Pipeline value (RQ2)

The pipeline forces inspection order: identity before tileset before runtime. Ad hoc debugging often starts at `queryRenderedFeatures` and misses T1/T12 config failures. Case studies in §7 demonstrate stage-level surfacing.
