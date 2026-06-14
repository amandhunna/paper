# Shapefile to Selection — D+A Research Sandbox

Research lab for the paper *From Shapefile to Selection: Diagnosing Vector-Tile Defects and Feature-Collision Semantics in Mixed Line–Polygon Web Maps*.

Sanitized, standalone reproduction of map inspection and selection concepts — no proprietary tenant names or production tilesets.

## Structure

| Path | Purpose |
|------|---------|
| `paper/` | Working draft, case studies, figures |
| `packages/core` | Geometry, selection policy, tenant resolver, render strategy |
| `packages/taxonomy` | Defect classes T1–T13 |
| `packages/probes` | Inspection CLI + scenario evaluator |
| `apps/sandbox` | MapLibre demo (M1/M2/M3 modes, click probe) |
| `fixtures/` | Synthetic GeoJSON, map configs, scenarios |

## Commands

```bash
pnpm install
pnpm test              # vitest: core, taxonomy, probes
pnpm dev               # MapLibre sandbox (http://localhost:5173)
pnpm inspect -- config --tenant utility-alpha
pnpm inspect -- geojson fixtures/geojson/utility-alpha/regions.geojson
pnpm inspect -- classify --probe fixtures/scenarios/sample-probe.json
pnpm evaluate          # run scenario YAML harness
```

## Research questions

See [paper/draft.md](paper/draft.md) for RQ1–RQ5, taxonomy Table 1, and case studies CS1–CS6.

## Reproducibility

The sandbox uses **MapLibre GL JS** with inline GeoJSON — no API token required.
