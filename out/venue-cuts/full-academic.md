# Full academic assembly (12–16 pp)

Target: IJGIS, ACM SIGSPATIAL (full paper)

## Include all sections

| Order | File | Notes |
|-------|------|-------|
| — | 00-metadata.md | Title page info |
| 1 | 01-abstract.md | ~250 words |
| 2 | 02-introduction.md | Full RQ + contribution tables |
| 3 | 03-background.md | Full terminology |
| 4 | 04-system-context.md | + Figure 1 |
| 5 | 05-taxonomy.md | Full Table 1 + classifier limits |
| 6 | 06-inspection-pipeline.md | All 6 stages + Figure 2 |
| 7 | 07-selection-policy.md | M1/M2/M3 + AOI + query table + Figures 3–4 |
| 8 | 08-case-studies.md | All CS1–CS6 + Figure 6 |
| 9 | 09-evaluation.md | Qual + unit tests + stretch quant as future work |
| 10 | 10-related-work.md | Full 5 buckets + novelty table |
| 11 | 11-discussion.md | Limits + future work |
| 12 | 12-conclusion.md | |
| A | appendix-a-checklist.md | |
| B | appendix-b-repro.md | |

## Figures required

All six figures. Export Mermaid to PNG for submission template.

## Before submission

- [ ] Expand references.bib with verified entries
- [ ] Expert review sign-off
- [ ] Fig 6 screenshots
- [ ] Co-authors in metadata
- [ ] Optional: quantitative §8.6 if Jira export available

## Build

```bash
node out/build.mjs
# Output: out/paper-full.md
```

Convert to LaTeX/PDF with your venue template separately.
