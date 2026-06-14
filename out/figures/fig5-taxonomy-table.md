# Figure 5 — Taxonomy matrix (Table 1 visual)

Grouped view of T1–T13 for slide/export. Full table in §4 (`05-taxonomy.md`).

## Identity contracts

| ID | Name | Fix class |
|----|------|-----------|
| T1 | Tenant contract | config |
| T9 | Multi-state suffix | config |
| T12 | CDN / config 404 | config |

## Data contracts

| ID | Name | Fix class |
|----|------|-----------|
| T3 | CRS / projection | data |
| T4 | Datum shift | data |
| T5 | Geometry validity | data |

## Tile contracts

| ID | Name | Fix class |
|----|------|-----------|
| T2 | Source-layer contract | config / tileset |
| T8 | Property key contract | config / tileset |

## Runtime interaction

| ID | Name | Fix class |
|----|------|-----------|
| T6 | Geometry type mismatch | policy |
| T7 | Z-order collision | policy / layer order |
| T10 | Filter / scale limits | policy |
| T11 | Polygon topology AOI | policy / algorithm |
| T13 | Client/server geometry | policy / backend |

## Auto-classify from probe

T1, T3, T5, T6, T7, T9, T10, T12, T13 — yes

T2, T4, T8, T11 — manual inspection only
