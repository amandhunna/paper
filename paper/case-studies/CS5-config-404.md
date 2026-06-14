# CS5 — Missing map config (T12)

**Symptom:** Map opens at fallback center; boundaries absent.

**Cause:** Incomplete or missing map-config JSON for tenant.

**Fix:** Add longitude/latitude/zoom; verify config upload.

**Sandbox repro:** Tenant simulator → missing config file.
