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
