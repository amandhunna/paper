# Paper sync skill

## When to use

Load when editing paper drafts, appendix, contributions C1–C5, or verifying code–paper alignment.

## Contribution map

| ID | Paper section | Repo artifact |
|----|--------------|---------------|
| C1 | Table 1 taxonomy | `packages/taxonomy/src/defectClasses.ts` |
| C2 | Inspection pipeline figure | `docs/inspection-pipeline.md`, `packages/probes/` |
| C3 | Selection policy figure | `packages/core/src/selection/interactionPolicy.ts` |
| C4 | Case studies §8 | `paper/case-studies/CS*.md` |
| C5 | Appendix A checklist | `paper/appendix-checklist.md` |

## Sync checklist

When code changes affect published claims:

- [ ] `DEFECT_CLASSES` matches Table 1 in `paper/draft.md`
- [ ] Inspection stages in `docs/inspection-pipeline.md` match CLI commands
- [ ] Mode table in `docs/system-context.md` matches `InteractionMode` enum
- [ ] Each CS*.md references a passing scenario in `fixtures/scenarios/`
- [ ] `paper/appendix-checklist.md` CLI examples still run
- [ ] README commands table is current

## Paper files

| File | Purpose |
|------|---------|
| `paper/draft.md` | Working draft, RQ1–RQ5 |
| `paper/draft-full.md` | Full narrative draft |
| `paper/appendix-checklist.md` | Practitioner checklist (Appendix A) |
| `paper/case-studies/CS*.md` | Annotated case studies |

## Terminology

Use generic terms: "utility planning platform", "mixed line–polygon web map", "tenant contract". Never use real tenant or production system names.

## Related

- Rule: [study-paper-artifacts.md](../rules/study-paper-artifacts.md)
- Skill: [study-case-study.md](study-case-study.md)
