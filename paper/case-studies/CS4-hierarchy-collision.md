# CS4 — Hierarchy drill-down vs circuit click (T7)

**Symptom:** Clicking subregion boundary opens circuit detail instead of drill-down.

**Cause:** Missing mode policy; network line layers winning z-order collision.

**Fix:** `isHierarchySourceClick` + mode-aware click policy (M1).

**Sandbox repro:** Mode M1 + click probe shows network source on top → taxonomy hint T7.
