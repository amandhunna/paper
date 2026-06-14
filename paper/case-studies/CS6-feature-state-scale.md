# CS6 — Feature-state at scale (T10)

**Symptom:** AOI with 800+ circuits loses per-circuit styling.

**Cause:** Map filter literal limits; switch to feature-state render strategy.

**Fix:** `resolveRenderStrategy` returns `featureState` at 801+ circuits.

**Sandbox repro:** Runtime stats panel shows strategy flip in sandbox defect injector.
