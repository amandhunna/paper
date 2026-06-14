# Review research change

Pre-merge check for code changes in this study repo.

## Steps

1. **Understand the diff**:
   ```bash
   git diff --stat
   git diff
   ```

2. **Run tests**:
   ```bash
   pnpm test
   ```

3. **Run scenario harness** (if probes/taxonomy/core changed):
   ```bash
   pnpm evaluate
   ```

4. **Check package boundary**:
   - Logic in `@study/core` or `@study/taxonomy`, not duplicated in sandbox?
   - No proprietary tenant names introduced?
   - Fixtures updated if behavior changed?

5. **Check paper alignment** (if behavior or taxonomy changed):
   - `DEFECT_CLASSES` still matches Table 1?
   - Scenario YAML `expected` arrays updated?
   - Relevant case study or docs updated?

## Report format

- **MUST FIX**: test failures, scenario failures, boundary violations, sanitization breaches
- **SHOULD FIX**: missing tests for policy changes, stale paper/docs cross-refs
- **CONSIDER**: additional scenario coverage, appendix checklist update

## Ready-to-use prompt

```
Review my changes against study repo standards.

1. git diff --stat && git diff
2. pnpm test && pnpm evaluate
3. Check .agent/rules/ for package boundaries and sanitization
4. If taxonomy or policy changed, verify paper/scenario alignment
5. Report MUST FIX / SHOULD FIX / CONSIDER
```
