# Working Draft — Research Paper D+A

**Title (working):**  
*From Shapefile to Selection: Diagnosing Vector-Tile Defects and Feature-Collision Semantics in Mixed Line–Polygon Web Maps*

**Subtitle (optional):**  
*A Case Study from Multi-Tenant Utility Wildfire Planning (CRIS)*

**Authors:** Amanjot Singh, [co-authors], AiDash  
**Status:** Draft v0.1 — collaborative working document  
**Target venues:** ACM SIGSPATIAL (short/full), FOSS4G, GeoHCI @ CHI, *IJGIS*

---

## Abstract (draft v0.1 — ~220 words)

Multi-tenant web maps for utility infrastructure combine **polygon administrative boundaries** (state, region, subregion) with **line network geometry** (circuits, subcircuits). Both are served as Mapbox vector tiles derived from utility shapefiles. In production, failures often appear as *interaction defects*—wrong drill-down, blank layers, misaligned boundaries, or incorrect area-of-interest (AOI) circuit selection—while root causes frequently originate in geospatial **metadata contracts** (CRS, datum, source-layer naming, tenant-to-tileset resolution) and in **mixed-geometry collision semantics** (which feature wins on click, whether point-in-polygon includes holes, when line layers are unselectable by fill hit-testing).

We present a case study from **CRIS** (Climate Risk Intelligence System), a wildfire risk and mitigation planning platform used by electric utilities. We contribute: **(C1)** a diagnostic taxonomy linking GIS/tileset defect classes to user-visible symptoms and inspection steps; **(C2)** a tenant-to-pixel inspection pipeline from auth identity through CDN shapefile config to runtime Mapbox probes; and **(C3)** a mode-aware selection policy for maps that combine hierarchy polygons, circuit lines, and user-drawn AOI lassos.

We evaluate the taxonomy against six production defect cases drawn from CRIS development. Results show that a majority of “frontend map bugs” reduce to five contract violation classes recoverable without changing application business logic. We discuss implications for geospatial platform design in regulated infrastructure domains and release a reproduction-oriented description of inspection probes and selection predicates.

**Keywords:** vector tiles, web maps, shapefile, CRS, feature collision, hit-testing, utility GIS, wildfire planning

---

## 1. Research questions

| ID | Question |
|----|----------|
| **RQ1** | Which classes of shapefile/vector-tile defects produce which *interactive* symptoms (not merely visual)? |
| **RQ2** | Can a staged inspection pipeline (tenant → CDN config → tileset/source-layer → geometry contract → runtime probe) reduce diagnosis time compared to ad hoc debugging? |
| **RQ3** | How should selection semantics differ across **interaction modes** when polygon and line layers cohabit the same viewport? |
| **RQ4** | When must selection use *rendered* features (`queryRenderedFeatures`) vs *source* features (`querySourceFeatures`)? |
| **RQ5** | How do polygon **holes** and **MultiPolygon** pieces affect AOI inclusion for line networks? |

---

## 2. Contributions

| ID | Contribution | Paper section |
|----|--------------|---------------|
| **C1** | Diagnostic taxonomy (Table 1) | §5 |
| **C2** | Tenant-to-pixel inspection pipeline (Figure 2) | §6 |
| **C3** | Mode-aware selection policy + predicates (Figure 3, §7) | §7 |
| **C4** | Six annotated production case studies | §8 |
| **C5** | Reproducible probe checklist for practitioners | Appendix A |

*Note: AI/agent operating system (`.agent/`) is **out of scope** for this paper — reserved for a separate SE submission.*

---

## 3. System context (brief)

CRIS renders wildfire risk and mitigation planning on a shared map runtime:

```
Auth tenant_id
    → normalizeTenantId / shapeFileTenantId (CDN JSON)
    → Mapbox tilesets: {tenant}_states | _regions | _subregions | _circuits[_{state}]
    → generateMapSources: fill (polygon) + line (boundary) pairs per hierarchy level
    → circuit layers: line type, filter or feature-state paint
    → MapComponent: queryRenderedFeatures at click; draw/lasso for AOI
```

**Boundaries (from architecture docs):**
- `common-map` — generic MapComponent, draw, popups; **no** wildfire domain rules
- `nearterm/riskmap` — layer hooks, horizon config, assembly
- `planning-core` — create-plan geography UI + AOI panel

---

## 4. Background definitions

| Term | Definition (as used in CRIS) |
|------|------------------------------|
| **CRS** | Coordinate Reference System; source data expected in **EPSG:4326** (WGS84 geographic); Mapbox display uses **EPSG:3857** (Web Mercator) |
| **Datum** | Geodetic reference frame (e.g. WGS84 vs NAD83); datum mismatch → systematic offset between boundary polygons and circuit lines |
| **source-layer** | Named layer inside a Mapbox vector tile; must match tileset recipe; mismatch → empty map |
| **Geometry type** | OGC Simple Features: `Polygon`/`MultiPolygon` (hierarchy fill), `LineString`/`MultiLineString` (circuits) |
| **Feature collision** | Multiple features/geometries compete for the same screen point; resolved by layer z-order and query API choice |
| **Hit-testing** | Determining which feature(s) lie under a click; **fill** layers have area hits; **line** layers have thin stroke hits |
| **Feature-state** | Mapbox runtime property overlay on tile features; used when filter literal limits exceeded (~800+ circuits) |

---

## 5. Table 1 — Diagnostic taxonomy (C1)

*Symptom → likely root cause → inspection step → fix class*

| Class | Symptom (user-visible) | Root cause (GIS / tile) | Inspection step | Fix class |
|-------|------------------------|-------------------------|-------------------|-----------|
| **T1 — Tenant contract** | Wrong region on load; blank tiles; fallback map center | Auth `tenant_id` ≠ CDN shapefile key; `shapeFileTenantId` missing/wrong | Trace `getTenantId()` → `resolveShapeFileTenantId()`; check console `[map-config] tenant mismatch` | Update CDN JSON or `shapeFileTenantId` override |
| **T2 — Source-layer contract** | Layer toggle on but nothing draws | Tileset uploaded with wrong `source-layer` name vs code | Compare `mapbox://aidash-ivms.{id}` with `source-layer` in layer config | Re-publish tileset or fix code constant |
| **T3 — CRS / projection** | Boundaries and circuits visually offset | Source shapefile in state plane or wrong EPSG treated as WGS84 | QGIS: layer CRS, reprojection preview, compare known control point | Re-export EPSG:4326; verify upload pipeline |
| **T4 — Datum shift** | Small consistent offset (< few m) | NAD83 vs WGS84 mix between boundary and circuit sources | QGIS coordinate readout vs known survey marker; metadata | Harmonize datum on export |
| **T5 — Geometry validity** | Missing slivers; drill-down filter misses features | Self-intersecting polygon, unclosed ring, wrong winding | QGIS Fix Geometries; validity checker | Repair source shapefile |
| **T6 — Geometry type mismatch** | Click does nothing on “visible” geometry | Line network styled but queried as polygon fill | Inspect layer `type: line` vs `fill`; check `queryRenderedFeatures` return | Use line-appropriate selection (buffer query or source query) |
| **T7 — Z-order collision** | Click opens circuit popup instead of boundary drill-down | Circuit/icon layer above hierarchy fill in stack | Inspect `beforeId` chain (`riskMapLayerOrder`); log top feature at point | Reorder layers or mode-gate clicks |
| **T8 — Property key contract** | Hover/selection highlight wrong entity | `primaryKey` (`state`, `region_id`, `subreg_id`, `circuit`) ≠ tile attribute | `querySourceFeatures` → dump properties | Fix tile attributes or filter expressions |
| **T9 — Multi-state suffix** | Circuits missing in one state only | Wrong `{tenant}_circuits_{suffix}` — suffix list incomplete | Check `circuitTileStateSuffixes` in shapefile JSON | Add `ar|ms|tx|la` suffixes to config |
| **T10 — Filter / scale limits** | Selection works for small AOI, fails for large | Mapbox `in` literal chunk limit; switches to feature-state mode | Log `createPlanMapboxStats`: strategy, `loadedTileFeatureCount` | Expect feature-state path; verify `promoteId` |
| **T11 — Polygon topology (AOI)** | Circuits inside donut hole incorrectly included/excluded | AOI point-in-polygon ignores inner rings | Unit test hole case; visualise rings in QGIS | Use hole-aware predicate (exterior minus holes) |
| **T12 — CDN / config 404** | Default Louisiana-centered map | Shapefile JSON missing on S3 | HTTP fetch status; `loadShapefileConfigForTenant` warn | Upload `map-config/shapefile/{tenant}.json` |

---

## 6. Inspection pipeline (C2)

**Stage 0 — Reproduce in interaction mode**  
Record: horizon (NRT/ST/LT), hierarchy filters, create-plan vs risk map, zoom level.

**Stage 1 — Identity chain**
```
auth/me tenant_id
  → normalizeTenantId()        // strip -dev, -qa; preserve _
  → CDN GET .../shapefile/{tenant}.json
  → shapeFileTenantId ?? normalized tenant
  → getTenantIdForShapeFiles()
```

**Stage 2 — Tileset inventory**  
For each expected layer, verify triple: `{url, source-layer, geometry type}`.

| Level | Tileset pattern | Layer types in app |
|-------|-----------------|-------------------|
| State | `{t}_states` | fill + line |
| Region | `{t}_regions` | fill + line |
| Subregion | `{t}_subregions` | fill + line |
| Circuit | `{t}_circuits` or `{t}_circuits_{state}` | line (+ outline) |
| Subcircuit | `{t}_subcircuits` | line |

**Stage 3 — QGIS source inspection** *(offline)*  
- Layer → Properties → CRS (expect EPSG:4326 for web export)  
- Topology: valid polygons, ring closure, hole orientation  
- Attribute table: join keys match `primaryKey` fields in code  

**Stage 4 — Runtime probes** *(in browser dev)*  
- `map.queryRenderedFeatures(point)` — what wins visually at click  
- `map.querySourceFeatures(sourceId, { sourceLayer })` — tile data regardless of pixels  
- `__createPlanMapboxStats` (DEV) — feature counts, vector URLs, zoom  
- Console: `[map-config]` warnings  

**Stage 5 — Classify & fix**  
Map observation → Table 1 class → fix class (data vs config vs code vs policy).

---

## 7. Selection policy model (C3)

### 7.1 Interaction modes (create-plan geography)

Three modes govern click handling in `MapList`:

| Mode | Condition | Click behavior |
|------|-----------|----------------|
| **M1 — Hierarchy exploration** | `createPlanGeographyMap` ∧ ¬circuit view | Only `level-*` source clicks → drill-down; ignore circuit lines |
| **M2 — Circuit view** | `subRegion` or `circuit` selected | **All feature clicks disabled**; lasso/draw still active |
| **M3 — Risk / default map** | ¬createPlanGeographyMap | Full click stack: circuit icons, NWS, popups, drill-down |

**Predicates (implemented):**
```typescript
isLevelLayerClick(event) :=
  event.features[0].source.startsWith("level-")

isCreatePlanGeographyCircuitView(hierarchy) :=
  hierarchy.subRegion ≠ "" ∨ hierarchy.circuit ≠ ""
```

**Policy rule (M1):**
```
ON click(event):
  IF createPlanGeographyMap:
    IF circuit_view: RETURN  // no feature click
    IF isLevelLayerClick(event): handleDrillDown(event)
    RETURN  // do not fall through to circuit popup
```

### 7.2 Feature collision types

| Collision type | Mechanism | CRIS example |
|----------------|-----------|--------------|
| **Z-order** | Top rendered layer wins in `queryRenderedFeatures` | NWS icon over circuit line |
| **Geometry-type** | Fill hit area vs line stroke width | Boundary fill blocks unless mode-gated |
| **Mode-gate** | Application suppresses handler | Circuit view disables clicks |
| **Draw-priority** | MapboxDraw layers intercept | `isMapboxDrawLayerClick` returns early |
| **Filter exclusion** | Feature in tile but filtered out | Hierarchy filter on `region_id` |
| **API split** | Rendered ⊂ source | feature-state apply uses `querySourceFeatures` |

### 7.3 AOI / lasso selection (polygon–line relationship)

User draws closed polygon (custom lasso draw mode):

1. **Capture** — GeoJSON Polygon from draw control  
2. **Validate ring** — `isValidLassoRing`, simplify if needed  
3. **Include test** — For each circuit feature, determine intersection with AOI  

**Point-in-polygon predicate (hole-aware):**
```
inside(lng, lat, Polygon) :=
  in_exterior_ring(lng, lat) ∧ ¬(∃ hole: in_ring(lng, lat, hole))
```

Implemented via ray-casting in `geometryUtils.ts` (not delegated to Turf for this path — explicit hole loop).

**Client–server split (confirmed in code):**  
AOI circuit *enumeration* is **not** computed client-side from vector tiles. The lasso polygon is POSTed to `circuits-by-geometry` (`useMapSelectedAOICircuits` → `getMapSelectedAOICircuits`). Line–polygon intersection semantics are therefore **backend-defined**; the frontend owns geometry *capture* (lasso ring validation, simplify, min area) and *visualization* (feature-state / filters on returned circuit ids).

| Layer | Responsibility |
|-------|----------------|
| **Client** | Draw lasso → validate ring → send GeoJSON polygon + hierarchy filters |
| **Server** | Return circuits intersecting/contained in geometry (exact algorithm TBD with backend team) |
| **Client (post)** | Virtual circuit list, feature-state paint, Mapbox stats |

**Paper implication:** Taxonomy should include **T13 — Client/server geometry contract** when AOI results disagree with visual expectation (client polygon valid but server uses different intersection rule).

### 7.4 Rendered vs source query decision table

| Task | API | Rationale |
|------|-----|-----------|
| Click popup / drill-down | `queryRenderedFeatures` | Must match what user sees |
| Apply feature-state paint | `querySourceFeatures` | Needs all features in loaded tiles, not top-most |
| AOI circuit enumeration | [TBD — document actual impl] | May need source query + geometric filter |
| Debug blank layer | `querySourceFeatures` | Distinguish filter vs missing tiles |

---

## 8. Case studies (C4) — draft annotations

*Fill in MTTR and screenshots before submission.*

### CS1 — Tenant underscore vs hyphen (T1)
- **Ticket:** CRIS-5882 / shapefile fixes  
- **Symptom:** CDN 404 or wrong tileset for `entergy_cris`  
- **Cause:** `normalizeTenantId` converted `_` → `-`, breaking S3 key convention  
- **Fix:** Preserve underscores; explicit `shapeFileTenantId` where alias needed  
- **Lesson:** Tenant identity is a **cross-system contract** (Auth0, S3, Mapbox)

### CS2 — shapeFileTenantId alias (T1)
- **Symptom:** Map loads but tiles are for wrong utility  
- **Cause:** Auth tenant `ng_vmo` ≠ Mapbox prefix `ngma`  
- **Fix:** CDN JSON `"shapeFileTenantId": "ngma"`  
- **Lesson:** Never assume auth slug equals tileset prefix

### CS3 — Multi-state circuit suffixes (T9)
- **Ticket:** CRIS-5882 create-plan  
- **Symptom:** Circuits visible in TX but not AR/MS/LA  
- **Cause:** Single `{tenant}_circuits` tileset; multi-state needs `{tenant}_circuits_{suffix}`  
- **Fix:** `circuitTileStateSuffixes: ["ar","ms","tx","la"]` in shapefile config  
- **Lesson:** Geographic partition of line networks is a **data publication** concern

### CS4 — Hierarchy drill-down vs circuit click (T7 + mode-gate)
- **Ticket:** CRIS-5882 hierarchy drill-down  
- **Symptom:** Clicking subregion boundary navigates circuit detail instead  
- **Cause:** Missing mode policy; circuit layers winning collision  
- **Fix:** `isLevelLayerClick` + create-plan click policy in `MapList`  
- **Lesson:** Mixed-geometry maps need **explicit interaction modes**, not one global click handler

### CS5 — Map center / missing config (T12)
- **Ticket:** CRIS-2733 midstate  
- **Symptom:** Map opens at fallback center, boundaries absent  
- **Cause:** Incomplete `shapefileConfig.json` for tenant  
- **Fix:** Add longitude/latitude/zoom + verify CDN upload  
- **Lesson:** Config 404 is silent degradation — always log and test

### CS6 — Feature-state at scale (T10)
- **Ticket:** CRIS-5882 virtual circuit list  
- **Symptom:** AOI with 800+ circuits loses per-circuit risk coloring  
- **Cause:** Mapbox filter literal limits (`MAPBOX_MAX_IN_LITERALS_PER_FILTER = 200`)  
- **Fix:** Switch render strategy to `featureState` at 801+ circuits  
- **Lesson:** **Scale thresholds** are part of selection/collision design

---

## 9. Evaluation plan (to complete together)

### 9.1 Qualitative (minimum for v1)
- [ ] 6 case studies with before/after screenshots  
- [ ] Expert review: 1 GIS engineer + 1 frontend engineer validate taxonomy completeness  
- [ ] Walkthrough video of inspection pipeline (5 min)

### 9.2 Quantitative (stretch)
- [ ] Classify last N map bugs (N≥20) from issue tracker → % per taxonomy class  
- [ ] MTTR: median hours before vs after taxonomy documented  
- [ ] False-positive rate: taxonomy class assigned vs confirmed root cause  

### 9.3 Reproducibility
- [ ] Publish anonymized fixture: shapefile JSON + mock tile property schema  
- [ ] Open-source probe snippet: tenant chain + queryRenderedFeatures logger  

---

## 10. Related work (outline — expand with citations)

1. **Web mapping & vector tiles** — Mapbox GL JS, vector tile specification  
2. **Geospatial data quality** — OGC simple features validity, CRS transformation literature  
3. **Map interaction & picking** — graphics picking, geovisualization interaction taxonomies (MacEachren)  
4. **Utility network GIS** — circuit/subcircuit models in electric distribution  
5. **Mixed geometry UI** — gap: most picking literature assumes single geometry type  

---

## 11. Figures to produce

| Fig | Content | Status |
|-----|---------|--------|
| 1 | CRIS map architecture (common-map / riskmap / planning) | TODO |
| 2 | Tenant-to-pixel inspection pipeline | TODO |
| 3 | Selection mode state machine (M1/M2/M3) | TODO |
| 4 | Layer stack + collision side-view (polygon fill over lines) | TODO |
| 5 | Table 1 visual (taxonomy matrix) | TODO |
| 6 | Case study CS4 before/after click behavior | TODO |

---

## 12. Open questions — **need your input**

1. **AOI circuit inclusion (partially answered):** Client POSTs polygon to `circuits-by-geometry`; **you need backend docs** on whether server uses line intersection, centroid-in-polygon, or buffer. Interview backend engineer for paper §7.3.  
2. **QGIS workflow:** What is your standard checklist export settings (CRS, simplify tolerance)?  
3. **Datum cases:** Have you seen a measured offset in production (e.g. meters)? Quantify for CS?  
4. **Evaluation data:** Can you export anonymized Jira/Bitbucket map bugs for classification?  
5. **Co-authors:** GIS/data engineering partner for credibility?  
6. **Line–polygon intersection:** Worth formalizing as contribution C6 (algorithm + accuracy tradeoffs)?

---

## 13. Section-by-section writing schedule

| Week | Deliverable |
|------|-------------|
| 1 | Finalize Table 1 + CS1–CS6 narratives *(this doc)* |
| 2 | §4 Background + §10 Related work (2–3 pages) |
| 3 | §6 Pipeline + §7 Selection model + figures 2–3 |
| 4 | §8 Evaluation + §9 Discussion |
| 5 | Abstract polish + internal review |
| 6 | Submit to target venue |

---

## Appendix A — Practitioner checklist (C5)

```
[ ] Reproduce: mode (create-plan / risk), zoom, hierarchy state
[ ] Log tenant: getTenantId(), getTenantIdForShapeFiles()
[ ] Fetch CDN shapefile JSON — 200 OK? shapeFileTenantId? suffixes?
[ ] Verify tileset URL loads in Mapbox Studio
[ ] Match source-layer names to code
[ ] QGIS: CRS EPSG:4326, validity, attributes
[ ] queryRenderedFeatures at failure point — top feature layer/id/source
[ ] querySourceFeatures — feature count > 0?
[ ] Classify Table 1 row
[ ] Fix: data | CDN config | code policy | layer order
```

---

*Next edit: v0.2 after open questions §12 are answered.*
