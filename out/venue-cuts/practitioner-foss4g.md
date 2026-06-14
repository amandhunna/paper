# Practitioner cut — FOSS4G / utility GIS (6–8 pp)

Same source files in `out/`; assemble subset below.

## Include

| Section | File | Trim |
|---------|------|------|
| Abstract | 01-abstract.md | Keep as-is |
| Introduction | 02-introduction.md | Shorten §1.3; keep RQ table abbreviated (RQ1–RQ3 only) |
| Background | 03-background.md | Keep §2.1–2.4; drop §2.5 table (move key terms inline) |
| System context | 04-system-context.md | One paragraph + Figure 1 |
| Taxonomy | 05-taxonomy.md | Table 1 full; drop §4.3 classifier detail |
| Pipeline | 06-inspection-pipeline.md | Full + Figure 2 — **core practitioner value** |
| Selection policy | 07-selection-policy.md | §6.1 + §6.4 only + Figure 3; drop AOI backend discussion |
| Case studies | 08-case-studies.md | **CS1, CS3, CS4 only**; drop CS2, CS5, CS6 |
| Evaluation | 09-evaluation.md | §8.1 + §8.2 only (coverage + scenario pass) |
| Related work | 10-related-work.md | §9.5 gap table only; 3–5 citations |
| Discussion | 11-discussion.md | §10.1 + §10.3 limits (half page) |
| Conclusion | 12-conclusion.md | Keep |
| Appendix A | appendix-a-checklist.md | **Required** — primary practitioner artifact |

## Drop

- Appendix B (or 1-paragraph repro pointer only)
- Figure 4, Figure 5, Figure 6
- Quantitative evaluation stretch
- T13 backend discussion

## Figures (2 required)

- Figure 2 — inspection pipeline
- Figure 3 — M1/M2/M3 modes

## Talk-friendly hook

*"Run the pipeline before blaming the map component — most bugs are contract violations, not business logic."*

## Build custom cut

Edit `SECTIONS` array in `out/build.mjs` or manually concatenate listed files.
