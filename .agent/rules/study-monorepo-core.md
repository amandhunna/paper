# Study monorepo core

- **Package manager**: pnpm only (`packageManager` in root `package.json`). Do not use npm or yarn.
- **Node**: ≥20 per root `engines`.
- **Workspace**: `packages/*` and `apps/*` via `pnpm-workspace.yaml`.
- **TypeScript**: ESM (`"type": "module"`). No `any` in new code; prefer `unknown` + guards.
- **Tests**: Vitest (`pnpm test` at root runs all packages).

## Package boundaries

| Package | Scope |
|---------|-------|
| `@study/core` | Geometry, selection policy, tenant resolver, render strategy — no React, no MapLibre |
| `@study/taxonomy` | Defect classes T1–T13, `classifyFromProbe` — no I/O |
| `@study/probes` | CLI inspection + scenario evaluator — Node only |
| `@study/sandbox` | MapLibre demo app — imports from `@study/core` and `@study/taxonomy` |

Do not put business logic in the sandbox that belongs in `@study/core` or `@study/taxonomy`.

## Commands (repo root)

| Command | Use |
|---------|-----|
| `pnpm install` | Install workspace deps |
| `pnpm dev` | MapLibre sandbox (`http://localhost:5173`) |
| `pnpm test` | Vitest across core, taxonomy, probes |
| `pnpm build` | Build all packages |
| `pnpm inspect -- <cmd>` | Inspection CLI (`config`, `geojson`, `classify`) |
| `pnpm evaluate` | Run scenario YAML harness |

## File placement

Read [AGENTS.md](../../AGENTS.md) before guessing where new code belongs.
