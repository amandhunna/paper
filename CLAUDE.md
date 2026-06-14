# Shapefile to Selection — Claude Code standards

Entry point for Claude Code CLI sessions.
For Cursor, rules are delivered via `.cursor/rules/*.mdc` (which point here).
The source of truth for all standards is `.agent/` — rules, commands, and skills all live there.

## Workflow — always follow .agent/

1. **Rules are always active.** Everything under `.agent/rules/` applies to every file you touch. Follow them without exception.
2. **Before writing logic.** Check `.agent/rules/` for the relevant standard. If a pattern exists, use it — do not invent a new approach.
3. **Before a domain task.** Load the matching skill from `.agent/skills/` (inspection → `study-inspection-pipeline`, click policy → `study-selection-policy`, AOI → `study-geometry-aoi`, scenarios → `study-case-study`, paper → `study-paper-sync`).
4. **Before git or test commands.** Use `.agent/commands/` — especially `commit-and-push.md` (never `--no-verify`).
5. **Before reviewing changes.** Run `.agent/commands/review-research-change.md`.
6. **Adding a new standard.** Create the file in `.agent/` first, then add an `@`-import here, then add a `.cursor/rules/*.mdc` pointer. Never add content directly to `.cursor/` or `.claude/`.

## Standards

@.agent/rules/study-monorepo-core.md
@.agent/rules/study-sanitization.md
@.agent/rules/study-typescript.md
@.agent/rules/study-core-packages.md
@.agent/rules/study-probes-cli.md
@.agent/rules/study-sandbox-map.md
@.agent/rules/study-paper-artifacts.md
@.agent/rules/study-fixtures.md
@.agent/rules/study-testing.md

## Commands

@.agent/commands/run-inspection.md
@.agent/commands/review-research-change.md
@.agent/commands/commit-and-push.md

## Skills (on-demand context)

@.agent/skills/study-inspection-pipeline.md
@.agent/skills/study-selection-policy.md
@.agent/skills/study-geometry-aoi.md
@.agent/skills/study-case-study.md
@.agent/skills/study-paper-sync.md

## Project orientation

See AGENTS.md for monorepo structure, pnpm commands, and skill selection.
