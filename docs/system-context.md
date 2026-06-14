# System context

Generic mixed line–polygon web map pipeline (sanitized from utility planning platform research).

```mermaid
flowchart TB
  authTenant[auth tenant_id]
  normalize[normalizeTenantId]
  cdnConfig[CDN map-config JSON]
  tilesetId[resolveTilesetTenantId]
  hierarchy[Polygon hierarchy layers fill+line]
  network[Line network layers]
  mapHost[MapLibre MapComponent]
  clickProbe[queryRenderedFeatures]

  authTenant --> normalize
  normalize --> cdnConfig
  cdnConfig --> tilesetId
  tilesetId --> hierarchy
  tilesetId --> network
  hierarchy --> mapHost
  network --> mapHost
  mapHost --> clickProbe
```

## Module boundaries

| Module | Responsibility |
|--------|----------------|
| `@study/core` | Geometry, selection policy, tenant resolver |
| `@study/taxonomy` | Defect classes T1–T13 |
| `@study/probes` | CLI inspection + scenario evaluation |
| `apps/sandbox` | Runnable MapLibre demo |

## Interaction modes

| Mode | ID | Click behavior |
|------|-----|----------------|
| Hierarchy exploration | M1 | Hierarchy polygons only |
| Network view | M2 | Clicks disabled; AOI draw active |
| Full map | M3 | All layers interactive |
