# CS3 — Multi-state circuit suffixes (T9)

**Symptom:** Circuits visible in one partition but not others.

**Cause:** Single `{tenant}_circuits` tileset; multi-partition needs `{tenant}_circuits_{suffix}`.

**Fix:** `circuitTileStateSuffixes: ["north","south"]` in map config.

**Sandbox repro:** `map-config.missing-suffix.json`.
