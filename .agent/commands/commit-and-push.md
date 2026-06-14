# Commit and push workflow

## Before committing

```bash
pnpm test
```

If probes, taxonomy, or core changed:

```bash
pnpm evaluate
```

## Commit rules

- Never use `--no-verify` or `--no-gpg-sign` unless explicitly requested.
- Never force-push to `main`.
- Do not commit `.env`, credentials, or production URLs.
- Scope commit messages to the study packages (`core`, `taxonomy`, `probes`, `sandbox`, `paper`, `fixtures`).

## Message format

```
<type>(<scope>): <summary>

<optional body explaining why>
```

Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`

Examples:
- `feat(taxonomy): add ProbeInput signal for T4 datum shift`
- `fix(core): suppress clicks when network view active in M1`
- `test(probes): add scenario for CS4 hierarchy collision`

## Push

Only push when explicitly asked by the user.
