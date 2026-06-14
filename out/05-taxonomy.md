# 4. Diagnostic taxonomy (C1)

We define thirteen defect classes (T1–T13) linking **user-visible symptoms** to **root causes**, **inspection steps**, and **fix classes**. Table 1 is the paper's central artifact. See also **Figure 5** (`figures/fig5-taxonomy-table.md`).

## 4.1 Table 1 — Symptom → root cause → inspection → fix

| Class | Symptom | Root cause | Inspection step | Fix class |
|-------|---------|------------|-----------------|-----------|
| **T1** Tenant contract | Wrong region on load; blank tiles; fallback center | Auth tenant ≠ CDN key; tilesetTenantId wrong | Trace normalizeTenantId → resolveTilesetTenantId | Update CDN JSON or alias |
| **T2** Source-layer contract | Layer on but nothing draws | source-layer name ≠ tileset recipe | Compare tileset with layer config | Re-publish tileset or fix constant |
| **T3** CRS / projection | Boundaries and circuits offset | Wrong EPSG treated as WGS84 | QGIS CRS; control point | Re-export EPSG:4326 |
| **T4** Datum shift | Small consistent offset | NAD83 vs WGS84 mix | QGIS readout vs survey marker | Harmonize datum on export |
| **T5** Geometry validity | Missing slivers; filter misses | Unclosed ring, self-intersection | QGIS Fix Geometries | Repair shapefile |
| **T6** Geometry type mismatch | Click does nothing on visible geometry | Line queried as polygon fill | Layer type vs queryRenderedFeatures | Line-appropriate selection |
| **T7** Z-order collision | Circuit popup instead of drill-down | Network layer above hierarchy fill | Log top feature at click | Reorder or mode-gate |
| **T8** Property key contract | Wrong entity highlighted | primaryKey ≠ tile attribute | querySourceFeatures → properties | Fix attributes or filters |
| **T9** Multi-state suffix | Circuits missing in one partition | Incomplete suffix list | Check circuitTileStateSuffixes | Add suffixes to config |
| **T10** Filter / scale limits | Large AOI loses styling | Filter literal limits; feature-state switch | Log render strategy, feature counts | Verify promoteId path |
| **T11** Polygon topology (AOI) | Donut hole circuits wrong | PIP ignores inner rings | Unit test hole case | Hole-aware predicate |
| **T12** CDN / config 404 | Default fallback map center | Map config JSON missing | HTTP fetch status | Upload map-config JSON |
| **T13** Client/server geometry | AOI results disagree with polygon | Backend intersection rule differs | Compare client polygon vs API | Align server algorithm |

## 4.2 Defect grouping

| Group | Classes | Contract type |
|-------|---------|---------------|
| Identity | T1, T9, T12 | Auth → CDN → tileset naming |
| Data | T3, T4, T5 | Shapefile export quality |
| Tile contract | T2, T8 | Tileset recipe vs code |
| Runtime interaction | T6, T7, T10, T11, T13 | Click, scale, AOI semantics |

## 4.3 Automated classification

The open sandbox implements `classifyFromProbe(probe)` in `@study/taxonomy` as the single classification contract. Runtime probe signals map to nine of thirteen classes automatically:

| Probe signal | Class |
|--------------|-------|
| `configNotFound` | T12 |
| `tenantMismatch`, `wrongTilesetAlias` | T1 |
| `missingSuffixes` | T9 |
| `geojsonInvalid` | T5 |
| `crsSuspect` | T3 |
| `aoiServerMismatch` | T13 |
| `renderStrategy === "featureState"` | T10 |
| hierarchy mode + non-level top source | T7 |
| line layer + expected hierarchy click | T6 |

**T2, T4, T8, T11** require manual inspection (source-layer comparison, datum survey, property dump, hole topology test). We report this limit honestly in §9.

## 4.4 Novelty framing

We do not claim to invent CRS or vector tiles. The contribution is **symptom–inspection–fix traceability** across tenant identity, tile contracts, and runtime interaction—a bridge GIS export checklists and web-map API docs do not provide together.
