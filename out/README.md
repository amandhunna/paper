# Paper manuscript — `out/`

Modular draft for *From Shapefile to Selection: Diagnosing Vector-Tile Defects and Feature-Collision Semantics in Mixed Line–Polygon Web Maps*.

**Status:** v0.2 build — review section-by-section before submission.

## Read order

| Order | File | Section | Target length |
|-------|------|---------|---------------|
| — | [00-metadata.md](00-metadata.md) | Title, authors, venues | — |
| 1 | [01-abstract.md](01-abstract.md) | Abstract | ~250 words |
| 2 | [02-introduction.md](02-introduction.md) | Introduction + RQs | ~1.5 pp |
| 3 | [03-background.md](03-background.md) | Background | ~1.5 pp |
| 4 | [04-system-context.md](04-system-context.md) | System context | ~1 pp |
| 5 | [05-taxonomy.md](05-taxonomy.md) | Table 1 (C1) | ~2 pp |
| 6 | [06-inspection-pipeline.md](06-inspection-pipeline.md) | Pipeline (C2) | ~1.5 pp |
| 7 | [07-selection-policy.md](07-selection-policy.md) | Selection policy (C3) | ~2 pp |
| 8 | [08-case-studies.md](08-case-studies.md) | Case studies (C4) | ~3 pp |
| 9 | [09-evaluation.md](09-evaluation.md) | Evaluation | ~1.5 pp |
| 10 | [10-related-work.md](10-related-work.md) | Related work | ~1.5 pp |
| 11 | [11-discussion.md](11-discussion.md) | Discussion | ~1 pp |
| 12 | [12-conclusion.md](12-conclusion.md) | Conclusion | ~0.5 pp |
| A | [appendix-a-checklist.md](appendix-a-checklist.md) | Practitioner checklist (C5) | — |
| B | [appendix-b-repro.md](appendix-b-repro.md) | Reproducibility | — |

## Build

Assemble all sections into one file:

```bash
node out/build.mjs
```

Output: [paper-full.md](paper-full.md)

## Venue cuts

- **Full academic (12–16 pp):** [venue-cuts/full-academic.md](venue-cuts/full-academic.md)
- **Practitioner / FOSS4G (6–8 pp):** [venue-cuts/practitioner-foss4g.md](venue-cuts/practitioner-foss4g.md)

## Figures

Mermaid sources in [figures/](figures/). Export PNG when a section is approved.

| Fig | Source | Referenced in |
|-----|--------|---------------|
| 1 | `figures/fig1-architecture.mmd` | §4 |
| 2 | `figures/fig2-pipeline.mmd` | §6 |
| 3 | `figures/fig3-modes.mmd` | §7 |
| 4 | `figures/fig4-collision.mmd` | §7 |
| 5 | `figures/fig5-taxonomy-table.md` | §5 |
| 6 | `figures/fig6-cs4-before-after/` | §8 CS4 |

## Source of truth

Working notes remain in `paper/draft-full.md`. Edit `out/` for submission draft; merge back to `paper/` only after review.
