# 3. System context

We study a multi-tenant wildfire risk and mitigation planning platform (anonymized). The map runtime is shared across planning and risk views; domain rules live outside the generic map component.

## 3.1 Data flow

```
Auth tenant_id
  → normalizeTenantId() / tilesetTenantId (CDN JSON)
  → Vector tilesets: {tenant}_states | _regions | _subregions | _circuits[_{suffix}]
  → Map sources: fill (polygon) + line (boundary) pairs per hierarchy level
  → Circuit layers: line type, filter or feature-state paint
  → MapComponent: queryRenderedFeatures at click; draw/lasso for AOI
```

See **Figure 1** (`figures/fig1-architecture.mmd`).

## 3.2 Module boundaries

| Module | Responsibility |
|--------|----------------|
| Map runtime | Generic MapComponent, draw, popups; no domain rules |
| Domain map assembly | Layer hooks, horizon config |
| Planning UI | Create-plan geography + AOI panel |

In the open sandbox (`apps/sandbox`), equivalents are `@study/core`, `@study/taxonomy`, and `@study/probes`.

## 3.3 Interaction modes

Three modes govern click handling during planning geography selection:

| Mode | ID | Condition | Click behavior |
|------|-----|-----------|----------------|
| Hierarchy exploration | **M1** | Planning map, no circuit filter | Hierarchy polygons only → drill-down |
| Network view | **M2** | Subregion or circuit selected | All feature clicks disabled; AOI draw active |
| Full map | **M3** | Risk / default map | Full click stack |

Mode policy is contribution C3 (§7).

## 3.4 Sanitization

Production tenant names and tileset URLs are replaced with synthetic fixtures (`utility-alpha`, `tenant_a`). Incident patterns and ticket references (e.g. CRIS-5882) are retained where approved for traceability.
