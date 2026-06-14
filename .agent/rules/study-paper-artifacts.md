# Paper and documentation artifacts

Applies to `paper/` and `docs/`.

## Contributions (code mapping)

| ID | Artifact | Code path |
|----|----------|-----------|
| C1 | Diagnostic taxonomy (Table 1) | `packages/taxonomy/src/defectClasses.ts` |
| C2 | Inspection pipeline (Figure 2) | `docs/inspection-pipeline.md`, `packages/probes/` |
| C3 | Mode-aware selection policy | `packages/core/src/selection/interactionPolicy.ts` |
| C4 | Case studies CS1–CS6 | `paper/case-studies/`, `fixtures/scenarios/` |
| C5 | Practitioner checklist | `paper/appendix-checklist.md` |

## When editing code

- If behavior changes, update the matching case study or scenario YAML.
- If a new defect class is added, update Table 1 in `paper/draft.md` / `paper/draft-full.md` and `DEFECT_CLASSES`.
- Cross-reference `docs/system-context.md` for module boundaries and mode table.

## Case study format

Each `paper/case-studies/CS*.md` should trace:
1. Symptom observed
2. Inspection steps run (CLI commands)
3. Taxonomy classification (T*)
4. Fix class (data | config | policy | layer order)
5. Matching fixture/scenario ID

Do not reference proprietary platform names — use "utility planning platform" or "production system" generically.
