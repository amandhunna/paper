# Shapefile to Selection — agent context

Research sandbox for *From Shapefile to Selection: Diagnosing Vector-Tile Defects and Feature-Collision Semantics in Mixed Line–Polygon Web Maps*.

Sanitized, standalone — no proprietary tenant names or production tilesets.

## Monorepo in one paragraph

pnpm workspace with four packages under `@study/*` and one demo app. `@study/core` holds geometry, selection policy, and tenant resolution. `@study/taxonomy` defines defect classes T1–T13. `@study/probes` provides the inspection CLI and scenario evaluator. `apps/sandbox` is a MapLibre demo with M1/M2/M3 modes and defect injectors. Fixtures live in `fixtures/`. Paper artifacts in `paper/` and `docs/`.

## Commands (repo root)

| Command | Use |
|---------|-----|
| `pnpm install` | Install deps |
| `pnpm dev` | MapLibre sandbox (`http://localhost:5173`) |
| `pnpm test` | Vitest across core, taxonomy, probes |
| `pnpm build` | Build all packages |
| `pnpm inspect -- config --tenant utility-alpha` | Inspect map config |
| `pnpm inspect -- geojson <path>` | Inspect GeoJSON source |
| `pnpm inspect -- classify --probe <json>` | Classify runtime probe |
| `pnpm evaluate` | Run scenario YAML harness |

## Where to put code

| Area | Path |
|------|------|
| Selection policy, geometry, tenant resolver | `packages/core/src/` |
| Defect taxonomy T1–T13 | `packages/taxonomy/src/` |
| Inspection CLI, scenario evaluator | `packages/probes/src/` |
| MapLibre demo UI + map wiring | `apps/sandbox/src/` |
| Synthetic GeoJSON, map configs | `fixtures/geojson/`, `fixtures/map-config/` |
| Scenario harness entries | `fixtures/scenarios/*.yaml` |
| Paper draft, case studies | `paper/` |
| Architecture docs | `docs/` |

## Agent assets

| Path | Role |
|------|------|
| [`.agent/rules/`](.agent/rules/) | Coding standards — always active or glob-scoped |
| [`.agent/skills/`](.agent/skills/) | Domain workflows — load on demand |
| [`.agent/commands/`](.agent/commands/) | Repeatable agent workflows |
| [`.cursor/rules/`](.cursor/rules/) | Cursor `.mdc` pointers to `.agent/rules/` |
| [`.cursor/skills/`](.cursor/skills/) | Cursor skill pointers to `.agent/skills/` |
| [`.cursor/commands/`](.cursor/commands/) | Cursor command pointers to `.agent/commands/` |

Source of truth is **`.agent/`**. Cursor and Claude entry points import from there.

## Skill selection

| Intent | Skill | Also read |
|--------|-------|-----------|
| Diagnose defect, run inspect CLI | `study-inspection-pipeline` | `docs/inspection-pipeline.md` |
| Click policy, M1/M2/M3, collision | `study-selection-policy` | `docs/system-context.md` |
| AOI lasso, point-in-polygon, T11 | `study-geometry-aoi` | `packages/core/src/geometry/` |
| Add case study or scenario | `study-case-study` | `fixtures/scenarios/` |
| Paper–code alignment | `study-paper-sync` | `paper/appendix-checklist.md` |
| Pre-merge review | — | `.agent/commands/review-research-change.md` |

## Key docs

- [docs/system-context.md](docs/system-context.md) — module boundaries, interaction modes
- [docs/inspection-pipeline.md](docs/inspection-pipeline.md) — five-stage pipeline
- [docs/agent-config-review.md](docs/agent-config-review.md) — agent config review and rollout plan
- [paper/appendix-checklist.md](paper/appendix-checklist.md) — practitioner checklist
