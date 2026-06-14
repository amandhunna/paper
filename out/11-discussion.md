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
