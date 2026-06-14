# 7. Case studies (C4)

Six production-derived cases (anonymized) demonstrate Table 1 coverage. Each follows: symptom → reproduction → root cause → fix → inspection path → lesson → evidence.

**Coverage summary:** 6/6 cases map to Table 1. Four have automated sandbox or scenario repro; two (CS2, CS5) are narrative + manual inspection only.

---

## CS1 — Tenant underscore vs hyphen (T1)

| Field | Detail |
|-------|--------|
| **Ticket** | CRIS-5882 (shapefile fixes) |
| **Symptom** | CDN 404 or wrong tileset for auth tenant `utility_alpha` |
| **Reproduction** | `pnpm inspect config --tenant utility-alpha` with `map-config.wrong-alias.json`; scenario `CS1-wrong-alias` |
| **Root cause** | `normalizeTenantId` converted `_` → `-`, breaking config key convention |
| **Fix** | Preserve underscores; explicit `tilesetTenantId` where alias needed |
| **Inspection path** | Stage 1 identity chain |
| **Lesson** | Tenant identity is a cross-system contract (auth, CDN, tileset) |
| **Evidence** | `[PASS] CS1-wrong-alias` — expected T1 |

---

## CS2 — Tileset tenant alias (T1)

| Field | Detail |
|-------|--------|
| **Symptom** | Map loads but tiles belong to wrong utility |
| **Reproduction** | Manual: compare auth tenant `tenant_a` with config `tilesetTenantId` |
| **Root cause** | Auth slug ≠ Mapbox tileset prefix (`utility_beta`) |
| **Fix** | CDN JSON `"tilesetTenantId": "utility_beta"` |
| **Inspection path** | Stage 1 → Stage 2 tileset URL verification |
| **Lesson** | Never assume auth slug equals tileset prefix |
| **Evidence** | Narrative only; fixture/scenario planned (see BUILD.md gaps) |

---

## CS3 — Multi-state circuit suffixes (T9)

| Field | Detail |
|-------|--------|
| **Ticket** | CRIS-5882 (create-plan) |
| **Symptom** | Circuits visible in one partition (`north`) but not other (`south`) |
| **Reproduction** | `map-config.missing-suffix.json`; scenario `CS3-missing-suffix` |
| **Root cause** | Single `{tenant}_circuits` tileset; multi-partition needs `{tenant}_circuits_{suffix}` |
| **Fix** | `circuitTileStateSuffixes: ["north","south"]` in map config |
| **Inspection path** | Stage 2 tileset inventory |
| **Lesson** | Geographic partition of line networks is a data publication concern |
| **Evidence** | `[PASS] CS3-missing-suffix` — expected T9 |

---

## CS4 — Hierarchy drill-down vs circuit click (T7 + T6)

| Field | Detail |
|-------|--------|
| **Ticket** | CRIS-5882 (hierarchy drill-down) |
| **Symptom** | Clicking subregion boundary opens circuit detail instead of drill-down |
| **Reproduction** | Sandbox mode M1 + click probe; `sample-probe.json`; scenarios `CS4-hierarchy-collision`, `CS4-hierarchy-click-policy` |
| **Root cause** | Missing M1 mode policy; circuit layers winning z-order collision |
| **Fix** | `isHierarchySourceClick` + mode-aware click policy |
| **Inspection path** | Stage 0 (mode M1) → Stage 4 runtime probe |
| **Lesson** | Mixed-geometry maps need explicit interaction modes, not one global click handler |
| **Evidence** | `[PASS] CS4-hierarchy-collision` — expected T7, T6; **Figure 6** (screenshots TBD) |

**Figure 6 placeholder:** Capture before/after in sandbox (`pnpm dev`) — M1 click on subregion boundary with probe log showing T7 hint.

---

## CS5 — Missing map config (T12)

| Field | Detail |
|-------|--------|
| **Ticket** | CRIS-2733 |
| **Symptom** | Map opens at fallback center; boundaries absent |
| **Reproduction** | Manual: missing map-config JSON for tenant; checklist Stage 1 HTTP 404 |
| **Root cause** | Incomplete or missing map-config JSON on CDN |
| **Fix** | Add longitude/latitude/zoom; verify config upload |
| **Inspection path** | Stage 1 config fetch |
| **Lesson** | Config 404 is silent degradation — always log and test |
| **Evidence** | Narrative + Appendix A checklist; scenario `CS5-valid-config` validates happy path inverse |

---

## CS6 — Feature-state at scale (T10)

| Field | Detail |
|-------|--------|
| **Ticket** | CRIS-5882 (virtual circuit list) |
| **Symptom** | AOI with 800+ circuits loses per-circuit risk coloring |
| **Reproduction** | `renderStrategy.test.ts`; sandbox defect injector for large AOI |
| **Root cause** | Map filter literal limits; switch to featureState at 801+ circuits |
| **Fix** | `resolveRenderStrategy` returns `featureState`; verify `promoteId` |
| **Inspection path** | Stage 4 runtime stats — render strategy log |
| **Lesson** | Scale thresholds are part of selection/collision design |
| **Evidence** | Unit test: 801 circuits → `featureState` |

---

## Cross-case pattern

Five recurring **contract violation** classes account for all six cases:

1. **Tenant/config identity** (CS1, CS2, CS5) — T1, T12
2. **Tile publication** (CS3) — T9
3. **Interaction policy** (CS4) — T7, T6
4. **Render scale** (CS6) — T10

None required changes to wildfire domain business logic—only config, policy, or data contracts.
