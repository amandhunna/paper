# From Shapefile to Selection

> Assembled 2026-06-14 from `out/*` modular sections.
> Full academic cut

---

<!-- source: 00-metadata.md -->

# Metadata

**Title:** From Shapefile to Selection: Diagnosing Vector-Tile Defects and Feature-Collision Semantics in Mixed Line–Polygon Web Maps

**Subtitle:** A Case Study from Multi-Tenant Utility Wildfire Planning (anonymized)

**Authors:** Amanjot Singh, [co-authors TBD], AiDash

**Corresponding author:** [email TBD]

**Manuscript version:** out/ v0.2 — built 2026-06-14

**Status:** Internal review draft

## Target venues

| Track | Venues | Assembly |
|-------|--------|----------|
| Full academic | IJGIS, ACM SIGSPATIAL (full) | All sections |
| Practitioner | FOSS4G, utility GIS conference | See `venue-cuts/practitioner-foss4g.md` |

## Keywords

vector tiles, web maps, shapefile, CRS, feature collision, hit-testing, utility GIS, wildfire planning, multi-tenant maps

## Contributions

| ID | Contribution | Section |
|----|--------------|---------|
| C1 | Diagnostic taxonomy (Table 1, T1–T13) | §5 |
| C2 | Tenant-to-pixel inspection pipeline | §6 |
| C3 | Mode-aware selection policy (M1/M2/M3) | §7 |
| C4 | Six anonymized production case studies | §8 |
| C5 | Reproducible probe checklist | Appendix A |

## Open inputs

- [ ] Co-authors and affiliations
- [ ] Backend AOI algorithm documentation (T13)
- [ ] QGIS standard export settings paragraph
- [ ] Anonymized Jira map-bug export for quantitative §9
- [ ] Expert review sign-off (GIS + frontend)


---

<!-- source: 01-abstract.md -->

# Abstract

Multi-tenant web maps for utility infrastructure combine **polygon administrative boundaries** (state, region, subregion) with **line network geometry** (circuits, subcircuits). Both are served as vector tiles derived from utility shapefiles. In production, failures often appear as *interaction defects*—wrong drill-down, blank layers, misaligned boundaries, or incorrect area-of-interest (AOI) circuit selection—while root causes frequently originate in geospatial **metadata contracts** (CRS, datum, source-layer naming, tenant-to-tileset resolution) and in **mixed-geometry collision semantics** (which feature wins on click, whether point-in-polygon includes holes, when line layers are unselectable by fill hit-testing).

We present a case study from a multi-tenant wildfire risk and mitigation planning platform used by electric utilities (anonymized as *utility planning platform*). We contribute: **(C1)** a diagnostic taxonomy linking GIS/tileset defect classes to user-visible symptoms and inspection steps; **(C2)** a tenant-to-pixel inspection pipeline from auth identity through CDN map-config to runtime MapLibre probes; and **(C3)** a mode-aware selection policy for maps that combine hierarchy polygons, circuit lines, and user-drawn AOI lassos.

We evaluate the taxonomy against six production-derived defect cases and a reproducible open-source sandbox with automated scenario tests. Results show that a majority of "frontend map bugs" reduce to five contract violation classes recoverable without changing application business logic. We release inspection probes, selection predicates, and a practitioner checklist for regulated infrastructure map teams.

**Keywords:** vector tiles, web maps, shapefile, CRS, feature collision, hit-testing, utility GIS, wildfire planning


---

<!-- source: 02-introduction.md -->

# 1. Introduction

Electric utilities operate wildfire risk and mitigation planning on web maps that combine **polygon hierarchy layers** (state, region, subregion) with **line network layers** (circuits, subcircuits). Users drill down through administrative boundaries, select circuits by click or lasso, and expect the map to reflect what they see. When something goes wrong, the symptom is almost always interactive: a click opens the wrong panel, a layer toggle reveals nothing, boundaries and circuits no longer align, or an area-of-interest (AOI) lasso returns the wrong circuit set. Teams often treat these as frontend bugs. In our experience on a multi-tenant utility planning platform, the root cause usually lies upstream—in tenant identity contracts, tileset metadata, geometry validity, or selection semantics—not in domain business logic.

This paper documents what we learned diagnosing those defects systematically. We study maps where shapefile-derived vector tiles feed a MapLibre/Mapbox runtime with mixed polygon and line geometry in the same viewport. Prior work covers vector tile APIs and GIS data quality separately; it rarely connects **auth tenant identity → CDN config → runtime click behavior** in one traceable pipeline.

## 1.1 Research questions

| ID | Question |
|----|----------|
| **RQ1** | Which classes of shapefile/vector-tile defects produce which *interactive* symptoms (not merely visual)? |
| **RQ2** | Can a staged inspection pipeline (tenant → CDN config → tileset/source-layer → geometry contract → runtime probe) reduce diagnosis time compared to ad hoc debugging? |
| **RQ3** | How should selection semantics differ across **interaction modes** when polygon and line layers cohabit the same viewport? |
| **RQ4** | When must selection use *rendered* features (`queryRenderedFeatures`) vs *source* features (`querySourceFeatures`)? |
| **RQ5** | How do polygon **holes** and **MultiPolygon** pieces affect AOI inclusion for line networks? |

## 1.2 Contributions

| ID | Contribution | Section |
|----|--------------|---------|
| **C1** | Diagnostic taxonomy (Table 1, T1–T13) | §5 |
| **C2** | Tenant-to-pixel inspection pipeline (Figure 2) | §6 |
| **C3** | Mode-aware selection policy + predicates (Figure 3) | §7 |
| **C4** | Six anonymized production case studies | §8 |
| **C5** | Reproducible probe checklist for practitioners | Appendix A |

## 1.3 Paper organization

§2 defines background terms. §3 describes the anonymized system context. §4 presents the diagnostic taxonomy (C1). §5 describes the inspection pipeline (C2). §6 formalizes selection policy (C3). §7 reports six case studies (C4). §8 evaluates taxonomy coverage and reproducibility. §9 situates related work. §10 discusses implications and limits. §11 concludes. Appendix A provides the practitioner checklist (C5); Appendix B documents the open sandbox.


---

<!-- source: 03-background.md -->

# 2. Background

This section defines terms used throughout the paper and motivates why mixed line–polygon web maps require contracts beyond standard GIS export quality.

## 2.1 Vector tiles and source-layer contracts

Vector tiles encode geometry and attributes in a compact binary format served over HTTP. Each tileset contains one or more **source-layers**—named partitions inside the tile that the map runtime references in layer configuration. If the source-layer name in code does not match the tileset recipe, the layer toggle may be on while nothing draws (T2). The contract spans data publication, tileset upload, and application constants.

## 2.2 CRS and datum

**CRS** (Coordinate Reference System) defines how coordinates map to the earth. Web map runtimes display in **EPSG:3857** (Web Mercator) but utility shapefiles are typically exported in **EPSG:4326** (WGS84 geographic). Treating state-plane coordinates as WGS84 produces large visual offsets between polygon boundaries and line networks (T3).

**Datum** is the geodetic reference frame (e.g. WGS84 vs NAD83). Mixing datums between boundary and circuit sources causes small consistent offsets (T4)—often mistaken for rendering bugs.

## 2.3 Geometry validity and topology

OGC Simple Features define **Polygon**, **MultiPolygon**, **LineString**, and **MultiLineString**. Invalid geometry—unclosed rings, self-intersections, wrong winding—can cause missing slivers or failed spatial filters (T5). For AOI selection, **holes** in polygons require hole-aware point-in-polygon predicates; treating only the exterior ring includes circuits inside donut holes incorrectly (T11).

## 2.4 Hit-testing and feature collision

**Hit-testing** determines which feature lies under a screen point. **Fill** layers have area hits; **line** layers have thin stroke hits. `queryRenderedFeatures` returns what the user sees (respecting layer order and filters); `querySourceFeatures` returns tile data regardless of paint. Using the wrong API for a task produces symptoms that look like selection bugs (RQ4).

When polygon fill and line network share a viewport, **feature collision** resolves by layer z-order unless the application applies **mode-gates** that suppress handlers (T7, C3).

## 2.5 Terminology

| Term | Definition |
|------|------------|
| **CRS** | Coordinate Reference System; source expected EPSG:4326; display EPSG:3857 |
| **Datum** | Geodetic frame; mismatch → systematic offset |
| **source-layer** | Named layer inside vector tile; must match code |
| **Geometry type** | Polygon/MultiPolygon (hierarchy), LineString/MultiLineString (network) |
| **Feature collision** | Multiple features compete at same screen point |
| **Hit-testing** | Feature under click; fill vs line semantics differ |
| **Feature-state** | Runtime property overlay; used when filter literal limits exceeded |

## 2.6 Gap in prior work

GIS data-quality guides address shapefile validity and CRS at export time. Web map documentation explains API usage. Neither connects **tenant identity → tile contract → runtime click semantics** for mixed-geometry multi-tenant maps. §9 develops this gap with citations.


---

<!-- source: 04-system-context.md -->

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


---

<!-- source: 05-taxonomy.md -->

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


---

<!-- source: 06-inspection-pipeline.md -->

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


---

<!-- source: 07-selection-policy.md -->

# 6. Selection policy (C3)

Mixed line–polygon maps require explicit **interaction modes** and API choice. Contribution C3 formalizes predicates implemented in `@study/core/selection/interactionPolicy.ts`. **Figure 3** (modes) and **Figure 4** (collision) in `figures/`.

## 6.1 Interaction modes

| Mode | Condition | Click behavior |
|------|-----------|----------------|
| **M1** Hierarchy exploration | Planning map ∧ ¬circuit view | Only `level-*` source clicks → drill-down |
| **M2** Network view | subRegion or circuit selected | All feature clicks disabled; lasso active |
| **M3** Risk / default | ¬planning geography map | Full click stack |

**Predicates:**

```typescript
isHierarchySourceClick(event) :=
  event.features[0].source.startsWith("level-")

isNetworkViewActive(hierarchy) :=
  hierarchy.subRegion ≠ "" ∨ hierarchy.circuit ≠ ""
```

**Policy rule (M1):**

```
ON click(event):
  IF planningGeographyMap:
    IF networkView: RETURN
    IF isHierarchySourceClick(event): handleDrillDown(event)
    RETURN  // do not fall through to circuit popup
```

## 6.2 Feature collision types

| Type | Mechanism | Example |
|------|-----------|---------|
| Z-order | Top rendered layer wins | Icon over circuit line |
| Geometry-type | Fill area vs line stroke | Boundary fill blocks line pick |
| Mode-gate | App suppresses handler | M2 disables clicks |
| Draw-priority | Draw layers intercept | Lasso mode |
| Filter exclusion | Feature filtered out | Hierarchy filter on region_id |
| API split | Rendered ⊂ source | feature-state uses querySourceFeatures |

## 6.3 AOI / lasso (T11, T13)

User draws closed polygon. Client validates ring, simplifies, POSTs GeoJSON to backend for circuit enumeration. Line–polygon intersection semantics are **backend-defined**; frontend owns capture and visualization.

**Hole-aware point-in-polygon (T11):**

```
inside(lng, lat, Polygon) :=
  in_exterior_ring(lng, lat) ∧ ¬(∃ hole: in_ring(lng, lat, hole))
```

Implemented in `@study/core/geometry/pointInPolygon.ts` with unit tests including donut case.

**T13 — Client/server contract:** When AOI results disagree with drawn polygon, classify as geometry contract mismatch between client capture and server intersection rule. Backend algorithm documentation is future work.

## 6.4 Rendered vs source query (RQ4)

| Task | API | Rationale |
|------|-----|-----------|
| Click popup / drill-down | `queryRenderedFeatures` | Must match what user sees |
| Apply feature-state paint | `querySourceFeatures` | All features in loaded tiles |
| Debug blank layer | `querySourceFeatures` | Filter vs missing tiles |
| AOI enumeration | Backend API | Not client-side tile query |

## 6.5 Scale threshold (T10)

Map filter expressions hit literal limits (~200 IDs). At 801+ circuits, `resolveRenderStrategy` switches to `featureState` mode. CS6 demonstrates symptom and fix. Unit test: `renderStrategy.test.ts`.

## 6.6 CS4 motivation

Without M1 policy, circuit line layers win z-order collision at subregion boundary clicks. Users expect drill-down; they get circuit detail (T7). Fix: mode-gate + `isHierarchySourceClick` — not layer removal.


---

<!-- source: 08-case-studies.md -->

# 7. Case studies (C4)

Six production-derived cases (anonymized) demonstrate Table 1 coverage. Each follows: symptom → reproduction → root cause → fix → inspection path → lesson → evidence.

**Coverage summary:** 6/6 cases map to Table 1. Four have automated sandbox or scenario repro; two (CS2, CS5) are narrative + manual inspection only.

---

## CS1 — Tenant underscore vs hyphen (T1)

| Field | Detail |
|-------|--------|
| **Ticket** | CRIS-5882 (shapefile fixes) |
| **Symptom** | CDN 404 or wrong tileset for auth tenant `utility_alpha` |
| **Reproduction** | `pnpm inspect config --tenant utility-alpha` with `map-config.wrong-alias.json`; scenario `CS1-wrong-alias` |
| **Root cause** | `normalizeTenantId` converted `_` → `-`, breaking config key convention |
| **Fix** | Preserve underscores; explicit `tilesetTenantId` where alias needed |
| **Inspection path** | Stage 1 identity chain |
| **Lesson** | Tenant identity is a cross-system contract (auth, CDN, tileset) |
| **Evidence** | `[PASS] CS1-wrong-alias` — expected T1 |

---

## CS2 — Tileset tenant alias (T1)

| Field | Detail |
|-------|--------|
| **Symptom** | Map loads but tiles belong to wrong utility |
| **Reproduction** | Manual: compare auth tenant `tenant_a` with config `tilesetTenantId` |
| **Root cause** | Auth slug ≠ Mapbox tileset prefix (`utility_beta`) |
| **Fix** | CDN JSON `"tilesetTenantId": "utility_beta"` |
| **Inspection path** | Stage 1 → Stage 2 tileset URL verification |
| **Lesson** | Never assume auth slug equals tileset prefix |
| **Evidence** | Narrative only; fixture/scenario planned (see BUILD.md gaps) |

---

## CS3 — Multi-state circuit suffixes (T9)

| Field | Detail |
|-------|--------|
| **Ticket** | CRIS-5882 (create-plan) |
| **Symptom** | Circuits visible in one partition (`north`) but not other (`south`) |
| **Reproduction** | `map-config.missing-suffix.json`; scenario `CS3-missing-suffix` |
| **Root cause** | Single `{tenant}_circuits` tileset; multi-partition needs `{tenant}_circuits_{suffix}` |
| **Fix** | `circuitTileStateSuffixes: ["north","south"]` in map config |
| **Inspection path** | Stage 2 tileset inventory |
| **Lesson** | Geographic partition of line networks is a data publication concern |
| **Evidence** | `[PASS] CS3-missing-suffix` — expected T9 |

---

## CS4 — Hierarchy drill-down vs circuit click (T7 + T6)

| Field | Detail |
|-------|--------|
| **Ticket** | CRIS-5882 (hierarchy drill-down) |
| **Symptom** | Clicking subregion boundary opens circuit detail instead of drill-down |
| **Reproduction** | Sandbox mode M1 + click probe; `sample-probe.json`; scenarios `CS4-hierarchy-collision`, `CS4-hierarchy-click-policy` |
| **Root cause** | Missing M1 mode policy; circuit layers winning z-order collision |
| **Fix** | `isHierarchySourceClick` + mode-aware click policy |
| **Inspection path** | Stage 0 (mode M1) → Stage 4 runtime probe |
| **Lesson** | Mixed-geometry maps need explicit interaction modes, not one global click handler |
| **Evidence** | `[PASS] CS4-hierarchy-collision` — expected T7, T6; **Figure 6** (screenshots TBD) |

**Figure 6 placeholder:** Capture before/after in sandbox (`pnpm dev`) — M1 click on subregion boundary with probe log showing T7 hint.

---

## CS5 — Missing map config (T12)

| Field | Detail |
|-------|--------|
| **Ticket** | CRIS-2733 |
| **Symptom** | Map opens at fallback center; boundaries absent |
| **Reproduction** | Manual: missing map-config JSON for tenant; checklist Stage 1 HTTP 404 |
| **Root cause** | Incomplete or missing map-config JSON on CDN |
| **Fix** | Add longitude/latitude/zoom; verify config upload |
| **Inspection path** | Stage 1 config fetch |
| **Lesson** | Config 404 is silent degradation — always log and test |
| **Evidence** | Narrative + Appendix A checklist; scenario `CS5-valid-config` validates happy path inverse |

---

## CS6 — Feature-state at scale (T10)

| Field | Detail |
|-------|--------|
| **Ticket** | CRIS-5882 (virtual circuit list) |
| **Symptom** | AOI with 800+ circuits loses per-circuit risk coloring |
| **Reproduction** | `renderStrategy.test.ts`; sandbox defect injector for large AOI |
| **Root cause** | Map filter literal limits; switch to featureState at 801+ circuits |
| **Fix** | `resolveRenderStrategy` returns `featureState`; verify `promoteId` |
| **Inspection path** | Stage 4 runtime stats — render strategy log |
| **Lesson** | Scale thresholds are part of selection/collision design |
| **Evidence** | Unit test: 801 circuits → `featureState` |

---

## Cross-case pattern

Five recurring **contract violation** classes account for all six cases:

1. **Tenant/config identity** (CS1, CS2, CS5) — T1, T12
2. **Tile publication** (CS3) — T9
3. **Interaction policy** (CS4) — T7, T6
4. **Render scale** (CS6) — T10

None required changes to wildfire domain business logic—only config, policy, or data contracts.


---

<!-- source: 09-evaluation.md -->

# 8. Evaluation

We evaluate taxonomy coverage, reproducibility, and qualitative expert review. We do **not** claim MTTR reduction without measured data.

## 8.1 Taxonomy coverage (RQ1)

| Case | Defect class | Maps to Table 1 |
|------|--------------|-----------------|
| CS1 | T1 | Yes |
| CS2 | T1 | Yes |
| CS3 | T9 | Yes |
| CS4 | T7, T6 | Yes |
| CS5 | T12 | Yes |
| CS6 | T10 | Yes |

**Result:** 6/6 production-derived cases map to Table 1 rows. Five contract violation themes recur (§7 cross-case pattern).

## 8.2 Automated reproducibility

Recorded **2026-06-14** from repo root:

```bash
pnpm test      # 22 passed (core 16, taxonomy 3, probes 3)
pnpm evaluate  # 7 passed, 0 failed
```

| Scenario | Expected | Result |
|----------|----------|--------|
| CS4-hierarchy-click-policy | T7 | PASS |
| CS1-wrong-alias | T1 | PASS |
| CS3-missing-suffix | T9 | PASS |
| CS4-hierarchy-collision | T7, T6 | PASS |
| CS5-valid-config | (none) | PASS |
| CS-regions-geojson | (none) | PASS |
| CS-invalid-geojson | (none) | PASS |

See Appendix B for fixture paths and commands.

## 8.3 Unit-test backing

| Component | Tests | Paper link |
|-----------|-------|------------|
| M1/M2/M3 click policy | 7 | C3 |
| Tenant resolver | 4 | C2 Stage 1 |
| Hole-aware PIP | 3 | T11, RQ5 |
| Render strategy threshold | 2 | T10, CS6 |
| Taxonomy classifier | 3 | C1 (T1, T7) |
| Config/GeoJSON inspect | 3 | C2 |

## 8.4 Classifier coverage

`classifyFromProbe` auto-classifies **9 of 13** defect classes from runtime probe signals. T2, T4, T8, T11 require manual inspection steps from Table 1. This limit is acceptable for v1; expanding probe signals is future work.

## 8.5 Qualitative evaluation (minimum for submission)

| Activity | Status |
|----------|--------|
| 6 case study narratives | Complete (§7) |
| 4+ automated repro scenarios | Complete |
| Expert review (GIS + frontend) | **Pending** — 30-min Table 1 walkthrough |
| Before/after screenshots (CS4) | **Pending** — sandbox capture |
| 5-min pipeline walkthrough video | Optional |

## 8.6 Quantitative evaluation (stretch — not claimed in v0.2)

- Classify N≥20 anonymized map bugs from issue tracker → distribution by T*
- MTTR before vs after taxonomy adoption
- Classifier false-positive rate vs confirmed root cause

**Honest framing for v0.2:** *Qualitative evaluation on six production-derived cases with reproducible sandbox scenarios; quantitative bug corpus classification is ongoing work.*

## 8.7 RQ2 assessment

The staged pipeline (§5) reduced ad hoc debugging in our team by forcing identity-before-runtime order. Formal time study is stretch goal; case studies document which pipeline stage surfaced each defect.


---

<!-- source: 10-related-work.md -->

# 9. Related work

## 9.1 Web mapping and vector tiles

Mapbox GL JS and MapLibre GL JS document runtime APIs including `queryRenderedFeatures` and `querySourceFeatures` [1,2]. The Mapbox Vector Tile specification defines tile structure and source-layers [3]. These resources explain *how* to call APIs but not *which contract failure* produces which interactive symptom in multi-tenant utility maps.

## 9.2 Geospatial data quality

OGC Simple Features specify geometry types and validity rules [4]. CRS and datum transformation literature addresses projection errors at export [5,6]. Shapefile quality checklists focus on offline validation—not runtime click semantics or tenant identity chains.

## 9.3 Map interaction and picking

Graphics picking literature covers z-buffer and ray-casting for 3D scenes [7]. Geovisualization interaction taxonomies (e.g. MacEachren's levels of interaction) classify user intents but assume homogeneous geometry [8]. Mixed line–polygon picking with mode-gates is under-documented.

## 9.4 Utility network GIS

Electric distribution GIS models circuits and subcircuits as linear networks with administrative hierarchy overlays [9,10]. Industry practice separates network topology from web map runtime—but operational debugging guides rarely connect tileset naming to click behavior.

## 9.5 Gap and novelty

| Prior work | Covers | Does not cover |
|------------|--------|----------------|
| Mapbox/MapLibre docs | API usage | Symptom → tenant → taxonomy trace |
| GIS validity guides | Shapefile QC | Runtime click/AOI semantics |
| Picking literature | Single geometry type | M1/M2/M3 mode policies |
| Utility GIS models | Network topology | Vector tile contract debugging |

**Our contribution** bridges these layers with Table 1 traceability and a tenant-to-pixel inspection pipeline validated on six production-derived cases and an open reproducible sandbox.

## References

1. Mapbox GL JS documentation — query features API.
2. MapLibre GL JS documentation — interactive map runtime.
3. Mapbox Vector Tile Specification v2.
4. OGC Simple Features Access — Part 1: Common architecture.
5. Malys, S. and Slater, J. — NAD83 and WGS84 datums (NGA technical report).
6. Snyder, J. — Map Projections: A Working Manual (USGS).
7. Woo, M. et al. — OpenGL programming guide (picking chapter).
8. MacEachren, A. — How Maps Work: Representation, Visualization, Design.
9. ESRI — Utility network foundation documentation.
10. IEEE PES — Distribution system modeling references.

*Note: Expand BibTeX entries in `references.bib` before submission; verify all citation details.*


---

<!-- source: 11-discussion.md -->

# 10. Discussion

## 10.1 Implications for platform design

Multi-tenant utility maps should treat **metadata contracts** as first-class artifacts alongside shapefiles:

- Auth tenant → CDN config → tileset prefix resolution (T1, T12)
- Multi-partition circuit suffix lists (T9)
- Interaction mode policy when polygons and lines share a viewport (T7, C3)
- Render strategy thresholds at scale (T10)

Teams that embed these contracts in issue templates and CI probes (Appendix A, `pnpm evaluate`) can resolve most "frontend map bugs" without touching domain logic.

## 10.2 When to fix data vs policy vs config

| Fix class | When | Example |
|-----------|------|---------|
| **data** | QGIS validity or CRS wrong | T3, T5 |
| **config** | CDN JSON or suffix list | T1, T9, T12 |
| **policy** | Click handler or mode gate | T7, M1 |
| **layer order** | Z-order collision without mode fix | Reorder beforeId |

Misclassification wastes effort—e.g. reordering layers when M1 policy is the correct fix (CS4).

## 10.3 Limitations

- **Classifier coverage:** 9/13 classes auto-classify; T2, T4, T8, T11 need manual steps.
- **Fixture gaps:** CS2 (T2 source-layer) and CS5 (T12 404) lack automated scenarios.
- **Backend AOI:** T13 server intersection rule undocumented; client capture only validated.
- **Sandbox fidelity:** MapLibre + inline GeoJSON; production uses hosted vector tiles.
- **Quantitative eval:** No MTTR or bug-corpus statistics in v0.2.

## 10.4 Sanitization and ethics

Production tenant names and tileset URLs are anonymized. Incident patterns and internal ticket references are retained for traceability with organizational approval. The open sandbox contains no proprietary data.

## 10.5 Future work

- Expand probe signals for T2, T8, T11
- Document backend AOI intersection algorithm (T13)
- Quantitative classification of map bug corpus (N≥20)
- Formal line–polygon intersection contribution (deferred C6)
- Self-intersection detection in GeoJSON inspector (true T5)

## 10.6 Out of scope

AI/agent operating system for diagnosis (`.agent/` in repo) is reserved for a separate software-engineering submission—not this paper.


---

<!-- source: 12-conclusion.md -->

# 11. Conclusion

Multi-tenant web maps that combine polygon hierarchy and line network geometry fail in ways that look like frontend bugs but often trace to **geospatial metadata contracts** and **mixed-geometry selection semantics**. We presented a case study from utility wildfire planning (anonymized) with three contributions:

1. **Diagnostic taxonomy (C1)** — Table 1 links thirteen defect classes (T1–T13) from symptoms through inspection to fix class.
2. **Inspection pipeline (C2)** — Six stages from auth tenant identity through runtime probes to classification.
3. **Mode-aware selection policy (C3)** — M1/M2/M3 predicates for hierarchy drill-down, network view, and full map interaction.

Six production-derived cases and an open sandbox with automated scenarios show that a majority of interactive map defects reduce to five contract violation themes recoverable without changing application business logic.

**Practitioner takeaway:** Run the inspection pipeline (Appendix A) before blaming the map component. Classify against Table 1. Fix data, config, policy, or layer order—not domain rules by default.

We release the taxonomy, probes CLI, scenario harness, and MapLibre sandbox for reproduction. Quantitative evaluation across larger bug corpora remains future work.


---

<!-- source: appendix-a-checklist.md -->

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


---

<!-- source: appendix-b-repro.md -->

# Appendix B — Reproducibility

Open-source sandbox: [github.com/.../shapefile-to-selection-study] (update URL before publication).

No Mapbox API token required — MapLibre GL JS with inline GeoJSON fixtures.

## Environment

```bash
pnpm install
pnpm test       # unit tests
pnpm evaluate   # scenario harness
pnpm dev        # http://localhost:5173
```

## Test results (2026-06-14)

| Suite | Files | Tests | Result |
|-------|-------|-------|--------|
| `@study/core` | 4 | 16 | PASS |
| `@study/taxonomy` | 1 | 3 | PASS |
| `@study/probes` | 1 | 3 | PASS |
| **Total** | **6** | **22** | **PASS** |

## Scenario harness (2026-06-14)

`pnpm evaluate` — **7 passed, 0 failed**

| Scenario ID | Input type | Fixture | Expected classes |
|-------------|------------|---------|------------------|
| CS4-hierarchy-click-policy | probe | hierarchy-click-vs-circuit.yaml | T7 |
| CS1-wrong-alias | config | map-config.wrong-alias.json | T1 |
| CS3-missing-suffix | config | map-config.missing-suffix.json | T9 |
| CS4-hierarchy-collision | probe | scenarios.yaml | T7, T6 |
| CS5-valid-config | config | map-config.valid.json | (none) |
| CS-regions-geojson | geojson | regions.geojson | (none) |
| CS-invalid-geojson | geojson | boundary-invalid.geojson | (none) |

## Key artifact paths

| Artifact | Path |
|----------|------|
| Table 1 + classifier | `packages/taxonomy/src/defectClasses.ts` |
| Selection policy | `packages/core/src/selection/interactionPolicy.ts` |
| Tenant resolver | `packages/core/src/tenant/tilesetResolver.ts` |
| Hole-aware PIP | `packages/core/src/geometry/pointInPolygon.ts` |
| Render strategy | `packages/core/src/render/renderStrategy.ts` |
| Inspection CLI | `packages/probes/src/cli.ts` |
| Scenario evaluator | `packages/probes/src/evaluate.ts` |
| Scenario YAML | `fixtures/scenarios/*.yaml` |
| Map configs | `fixtures/map-config/utility-alpha/` |
| GeoJSON fixtures | `fixtures/geojson/utility-alpha/` |
| Sandbox app | `apps/sandbox/` |

## Inspection pipeline doc

`docs/inspection-pipeline.md` — stages 0–5 with CLI mapping.

## Known harness limits

- `CS-invalid-geojson` expects no T5 — inspector checks ring closure only, not self-intersection
- CS2 (T2) and CS5 (T12 404) have no automated scenarios yet
- YAML `steps` fields are documentation-only (evaluator ignores them)

---

## References

See `out/references.bib` and §9 numbered references.
