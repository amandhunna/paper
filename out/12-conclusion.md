# 11. Conclusion

Multi-tenant web maps that combine polygon hierarchy and line network geometry fail in ways that look like frontend bugs but often trace to **geospatial metadata contracts** and **mixed-geometry selection semantics**. We presented a case study from utility wildfire planning (anonymized) with three contributions:

1. **Diagnostic taxonomy (C1)** — Table 1 links thirteen defect classes (T1–T13) from symptoms through inspection to fix class.
2. **Inspection pipeline (C2)** — Six stages from auth tenant identity through runtime probes to classification.
3. **Mode-aware selection policy (C3)** — M1/M2/M3 predicates for hierarchy drill-down, network view, and full map interaction.

Six production-derived cases and an open sandbox with automated scenarios show that a majority of interactive map defects reduce to five contract violation themes recoverable without changing application business logic.

**Practitioner takeaway:** Run the inspection pipeline (Appendix A) before blaming the map component. Classify against Table 1. Fix data, config, policy, or layer order—not domain rules by default.

We release the taxonomy, probes CLI, scenario harness, and MapLibre sandbox for reproduction. Quantitative evaluation across larger bug corpora remains future work.
