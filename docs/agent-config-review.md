# Study Code and Agent Config Review

Saved implementation plan — completed per agent config rollout.

## Current state

The repo is a **sanitized D+A research sandbox** with four `@study/*` packages, one MapLibre demo, fixtures, and paper artifacts. AI guidance lives in [`.agent/`](../.agent/) (source of truth), with thin adapters in [`.cursor/`](../.cursor/), plus [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md).

**Verdict:** Agent architecture is correct (single source of truth, no external project references). Coverage is strong for the research spine (taxonomy, inspection CLI, selection policy, sandbox modes, paper sync).

## Code review summary

### Strengths

| Area | Evidence |
|------|----------|
| Package boundaries | `packages/core` is pure logic; sandbox imports `resolveClickPolicy` from core |
| Selection policy | `interactionPolicy.ts` cleanly models M1/M2/M3; well-tested |
| Taxonomy contract | `classifyFromProbe` is the single classifier; T1–T13 stable for paper Table 1 |
| Inspection harness | CLI + `evaluate.ts` + YAML scenarios provide reproducibility |
| Sanitization | Synthetic `utility-alpha` fixtures; MapLibre + inline GeoJSON |

### Code gaps (documented in agent rules)

| Gap | Impact |
|-----|--------|
| Partial auto-classification | `classifyFromProbe` covers ~9/13 defects; T2, T4, T8, T11 have no probe signals |
| GeoJSON T5 limited | `inspectGeoJson` checks ring closure only, not self-intersection |
| Unwired core modules | `hierarchyLayerSpec.ts` and `fetchMapConfig.ts` exported but sandbox hardcodes layer IDs |
| Unused probe helper | `runtimeStatsToProbe` defined but never called |
| Thin test coverage | 6 test files; taxonomy tests only T1/T7; sandbox has zero tests |
| CS2 / CS5 paper-only | No fixture/scenario for T2 source-layer or T12 config-404 |

## Agent config inventory (post-implementation)

| Asset | Count |
|-------|-------|
| Rules | 9 in `.agent/rules/` |
| Skills | 5 in `.agent/skills/` |
| Commands | 3 in `.agent/commands/` |
| Cursor pointers | 9 `.mdc` + 5 `SKILL.md` + 3 commands |

## Implementation completed

- P0: Fixed doc drift in probes-cli, core-packages, inspection-pipeline, case-study skills
- P1: Added `study-fixtures` and `study-testing` rules
- P1: Updated AGENTS.md and CLAUDE.md
- P2: Added `study-geometry-aoi` skill
- P2: Added `.cursor/commands/` pointers
- P3: Enabled auto-invocation on inspection-pipeline and selection-policy skills

## Code improvements (future, not in agent rollout)

1. Wire sandbox to `buildStandardHierarchyStack` or document why it stays hardcoded
2. Add `ProbeInput` signals for T2/T8/T11 when reproducible in fixtures
3. Strengthen `inspectGeoJson` for self-intersection (true T5 detection)
4. Add scenario fixtures for CS2 (T2) and CS5 (T12)
5. Expand `defectClasses.test.ts` to cover full `classifyFromProbe` matrix
6. Call `runtimeStatsToProbe` from sandbox probe flow
