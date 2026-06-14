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
