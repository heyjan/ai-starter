# leprac

This project is for **defining AI best practices**. It is also a **starter template** you can copy to kickstart a new project with those practices in place.

Use it as the baseline for documentation, conventions, and tooling so new work starts from a shared standard instead of a blank slate.

## Tooling

- Node: `pnpm` + `oxlint` (`.oxlintrc.json`)
- Python: `uv` + `ruff` (`ruff.toml`)

Enable the pre-commit hook that enforces them:

```bash
git config core.hooksPath git-hooks
```

## Claude Code

- `CLAUDE.md` and `docs/CLAUDE.md` only import the matching `AGENTS.md` (`@AGENTS.md`). Edit `AGENTS.md`; never copy rules into `CLAUDE.md`.
- `.claude/settings.json` turns the hard rules into permission denies: no reading or editing `.env` files, no `--no-verify`, no force push, no npm/yarn/bun/pip/poetry/pipenv/pdm.
- Personal overrides go in `.claude/settings.local.json` or `CLAUDE.local.md` (both git-ignored).
- Skills live in `.agents/skills/` (mirrored in `.skills/`). Claude Code only auto-loads skills from `.claude/skills/`, so they are not registered as Claude Code skills; `AGENTS.md` references them by path and the agent reads them on demand.
