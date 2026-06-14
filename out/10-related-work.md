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
