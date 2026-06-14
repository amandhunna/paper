# Build checklist

Track manuscript readiness before submission.

## Assembly

```bash
node out/build.mjs   # → out/paper-full.md
pnpm test            # 22 tests (record date in appendix-b)
pnpm evaluate        # 7 scenarios (record date in appendix-b)
```

## Word budgets (approximate)

| Section | Target words | File |
|---------|-------------|------|
| Abstract | 220–250 | 01-abstract.md |
| Introduction | 1,200 | 02-introduction.md |
| Background | 1,200 | 03-background.md |
| System context | 800 | 04-system-context.md |
| Taxonomy | 1,600 | 05-taxonomy.md |
| Pipeline | 1,200 | 06-inspection-pipeline.md |
| Selection policy | 1,600 | 07-selection-policy.md |
| Case studies | 2,400 | 08-case-studies.md |
| Evaluation | 1,200 | 09-evaluation.md |
| Related work | 1,200 | 10-related-work.md |
| Discussion | 800 | 11-discussion.md |
| Conclusion | 400 | 12-conclusion.md |

## Claims ledger

Every major claim → evidence.

| Claim | Evidence |
|-------|----------|
| T1–T13 taxonomy covers production defect classes | CS1–CS6 map to Table 1 (§8) |
| Tenant identity chain resolves alias | `tilesetResolver.test.ts` (4 tests) |
| M1/M2/M3 click policy | `interactionPolicy.test.ts` (7 tests) |
| T10 feature-state at 801+ circuits | `renderStrategy.test.ts` (2 tests) |
| T11 hole-aware PIP | `pointInPolygon.test.ts` (3 tests) |
| Pipeline classifies CS1/CS3/CS4 | `pnpm evaluate` scenarios |
| 9/13 defects auto-classify from probes | `classifyFromProbe` in `defectClasses.ts` |
| Majority map bugs = contract violations | Qualitative — 6 CS; quant stretch pending |
| No MTTR reduction claimed | §9 — expert review only until Jira export |

## Review checklist

- [x] Every contribution C1–C5 has a dedicated section
- [x] C1–C5 each reference at least one figure or table
- [x] CS1–CS6 follow template; 4 link to `pnpm inspect` / `pnpm evaluate`
- [x] Tenant names sanitized (`utility_alpha`, not production slugs)
- [x] Evaluation claims match evidence (no MTTR unless measured)
- [ ] Related work ≥10 citations verified (expand before submission)
- [ ] Abstract updated after §8–§9 final review
- [x] Practitioner cut identified in `venue-cuts/`
- [x] `pnpm test` + `pnpm evaluate` recorded in appendix B
- [ ] Fig 6 screenshots captured from sandbox
- [ ] Expert review: 1 GIS + 1 frontend engineer walkthrough
- [ ] Co-authors confirmed in 00-metadata.md

## Open inputs (from draft §12)

1. Backend AOI algorithm — mark T13 server rule as future work until backend interview
2. QGIS export checklist — add paragraph to §6 Stage 3 when available
3. Datum cases — quantify T4 if measured offset exists in production
4. Jira export — optional quant for §9 stretch
5. Co-authors — fill in 00-metadata.md
6. C6 line–polygon algorithm — deferred to future work
