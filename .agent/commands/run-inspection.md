# Run inspection workflow

End-to-end defect diagnosis for this study sandbox.

## Steps

1. **Reproduce** in sandbox (`pnpm dev`):
   - Set interaction mode (M1/M2/M3)
   - Note hierarchy filters (subRegion, circuit)
   - Toggle defect injectors if relevant (T3, T7, T10)
   - Click map and read probe log + taxonomy hint

2. **Identity chain**:
   ```bash
   pnpm inspect -- config --tenant utility-alpha
   ```

3. **Source geometry**:
   ```bash
   pnpm inspect -- geojson fixtures/geojson/utility-alpha/regions.geojson
   ```

4. **Classify runtime probe**:
   ```bash
   pnpm inspect -- classify --probe fixtures/scenarios/sample-probe.json
   ```

5. **Batch scenarios**:
   ```bash
   pnpm evaluate
   ```

6. **Map to fix class**: data | config | policy | layer order (per Table 1).

## Ready-to-use prompt

```
Run the full inspection pipeline for this defect.

1. Read docs/inspection-pipeline.md for the five stages.
2. Reproduce in sandbox if applicable (pnpm dev).
3. Run pnpm inspect commands for config, geojson, and classify.
4. Run pnpm evaluate for scenario validation.
5. Report: symptom, root cause, defect class (T*), fix class, and which fixture/scenario covers it.
```
