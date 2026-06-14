# Testing

Applies to `**/__tests__/**` and `**/*.test.ts`.

## Test runner

Vitest (`pnpm test` at repo root runs all packages with a test script).

Packages with tests: `@study/core`, `@study/taxonomy`, `@study/probes`.
`apps/sandbox` has **no test script** — verify UI changes manually via `pnpm dev`.

## Mandatory test updates

| Change | Required test update |
|--------|---------------------|
| `interactionPolicy.ts` | `selection/__tests__/interactionPolicy.test.ts` |
| New `ProbeInput` field + classifier rule | `taxonomy/src/__tests__/defectClasses.test.ts` |
| `inspectConfig.ts` / `inspectGeoJson.ts` behavior | `probes/src/__tests__/inspect.test.ts` |
| `pointInPolygon.ts` hole logic | `geometry/__tests__/pointInPolygon.test.ts` |

## Pre-merge checks

When changing `packages/core`, `packages/taxonomy`, or `packages/probes`:

```bash
pnpm test
pnpm evaluate
```

Both must pass before commit.

## Coverage gaps (known)

Untested modules: `lassoRing.ts`, `fetchMapConfig.ts`, `hierarchyLayerSpec.ts`, `runtimeStats.ts`, `evaluate.ts` (integration only via `pnpm evaluate`), all of `apps/sandbox/`.

When adding tests, colocate under `src/**/__tests__/` following existing Vitest patterns.
