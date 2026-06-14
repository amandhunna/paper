# Practitioner checklist (Appendix A)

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

Run in this repo:

```bash
pnpm inspect config --tenant utility-alpha
pnpm inspect geojson fixtures/geojson/utility-alpha/regions.geojson
pnpm inspect classify --probe fixtures/scenarios/sample-probe.json
pnpm evaluate
```
