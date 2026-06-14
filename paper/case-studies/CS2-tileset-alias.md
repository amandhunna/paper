# CS2 — Tileset tenant alias (T1)

**Symptom:** Map loads but tiles belong to wrong utility.

**Cause:** Auth tenant `tenant_a` ≠ tileset prefix `utility_beta`.

**Fix:** CDN JSON `"tilesetTenantId": "utility_beta"`.

**Sandbox repro:** Tenant simulator → wrong alias config.
