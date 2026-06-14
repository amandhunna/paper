# Appendix A — Practitioner checklist (C5)

Use this checklist when diagnosing interactive map defects. Maps to inspection pipeline §5.

```
[ ] Reproduce: mode (M1/M2/M3), zoom, hierarchy state
[ ] Log tenant: auth id → resolveTilesetTenantId()
[ ] Fetch map-config JSON — 200 OK? tilesetTenantId? suffixes?
[ ] Verify tileset / GeoJSON source-layer names match code
[ ] QGIS: CRS EPSG:4326, validity, attributes
[ ] queryRenderedFeatures at failure point — top feature layer/id/source
[ ] querySourceFeatures — feature count > 0?
[ ] Classify Table 1 row (T1–T13)
[ ] Fix: data | config | code policy | layer order
```

## Commands (open sandbox)

```bash
pnpm inspect config --tenant utility-alpha
pnpm inspect geojson fixtures/geojson/utility-alpha/regions.geojson
pnpm inspect classify --probe fixtures/scenarios/sample-probe.json
pnpm evaluate
pnpm dev   # interactive MapLibre sandbox with probe log
```

## Classify probe example

`fixtures/scenarios/sample-probe.json` reproduces CS4 hierarchy collision:

```json
{
  "mode": "hierarchyExplore",
  "expectedHierarchyClick": true,
  "topFeatureSource": "network-circuits",
  "topFeatureLayerType": "line"
}
```

Expected classification: T7 (z-order collision), T6 (geometry type mismatch).
