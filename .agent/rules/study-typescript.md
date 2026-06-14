# TypeScript standards

- **Modules**: ESM only (`import` / `export`, `"type": "module"` in package.json).
- **Types**: Use `import type { ... }` for type-only imports. No `any` / `as any` in new code.
- **Exports**: Barrel via `src/index.ts` in each package. Export only public API surface.
- **Tests**: Vitest with `describe` / `it` / `expect`. Colocate under `src/**/__tests__/`.
- **Node scripts**: Use `tsx` for CLI entry points (`packages/probes/src/cli.ts`).

## Naming

- Defect class IDs: `"T1"` … `"T13"` (string literal union `DefectClassId`).
- Interaction modes: `"hierarchyExplore"` | `"networkView"` | `"fullMap"` (not M1/M2/M3 in code — those are UI labels).
- Package scope: `@study/*` only.

## Examples

```typescript
// ✅ GOOD — typed probe input
import type { ProbeInput, DefectClassId } from "@study/taxonomy";

// ❌ BAD
const probe: any = JSON.parse(raw);
```
