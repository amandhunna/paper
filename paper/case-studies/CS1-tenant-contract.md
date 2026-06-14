# CS1 — Tenant identity contract (T1)

**Symptom:** CDN 404 or wrong tileset for auth tenant `utility_alpha`.

**Cause:** Normalization converted `_` to `-`, breaking config key convention.

**Fix:** Preserve underscores; use explicit `tilesetTenantId` where alias needed.

**Sandbox repro:** Load `map-config.wrong-alias.json` in tenant simulator.
