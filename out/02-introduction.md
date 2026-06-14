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
