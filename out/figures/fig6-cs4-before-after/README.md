# Figure 6 — CS4 before/after (placeholder)

Capture screenshots from sandbox (`pnpm dev`):

1. **Before (no M1 policy):** Mode M3 or ungated click — circuit detail opens on subregion boundary click. Probe log shows `network-circuits` as top source.

2. **After (M1 policy):** Mode M1 hierarchy exploration — drill-down fires; circuit click ignored. Probe log shows taxonomy hint T7 when misconfigured, no erroneous navigation when fixed.

## Capture steps

```bash
pnpm dev
# Open http://localhost:5173
# Set mode M1, click subregion boundary
# Screenshot probe sidebar + map state
# Save as before.png / after.png in this directory
```

Replace this README with PNG files before submission.
