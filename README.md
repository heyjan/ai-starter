# ai-starter

This project is for **defining AI best practices**. It is also a **starter template** you can copy to kickstart a new project with those practices in place.

Use it as the baseline for documentation, conventions, and tooling so new work starts from a shared standard instead of a blank slate.

## Tooling

- Node: `pnpm` + `oxlint` (`.oxlintrc.json`), type-aware rules and type checking via `oxlint --type-aware --type-check`; strict `tsconfig.base.json` to extend; `vue-tsc` for `.vue`
- Python: `uv` + `ruff` (`ruff.toml`, annotations required) + `ty` for type checking
- Dead code: `knip` (`knip.json`) for JS/TS, `vulture` for Python

Install the system tools (Node from `.node-version`, pnpm, uv). With [mise](https://mise.jdx.dev):

```bash
mise trust
mise install
```

Without mise, install Node (version in `.node-version`), [pnpm](https://pnpm.io/installation), and [uv](https://docs.astral.sh/uv/getting-started/installation/) yourself. Everything else (oxlint, TypeScript, ruff, ty) is a project dependency installed by `pnpm install` / `uv sync`.

Enable the pre-commit hook that enforces them:

```bash
git config core.hooksPath git-hooks
```

## Pi

Keep [`.pi/settings.json`](.pi/settings.json) when you copy or merge this starter into a new project. If the project already has Pi settings, merge the `packages` entries and keep its other settings.

Run `pi` from the project root and approve project trust after reviewing the package list. Pi installs these pinned packages and their companions on the first trusted launch. No separate `pi install` is needed.

- [pi-pstack-updated](https://github.com/heyjan/pi-pstack-updated): `/poteto-mode` adds coding playbooks, task checklists, and delegated work.
- [pi-design](https://pi.dev/packages/@srobroek/pi-design?q=design): `/skill:design-guide` routes to Impeccable-based UI design, critique, polish, and accessibility checks.

See the [Pi setup guide](.pi/README.md) for available workflows, browser and CLI requirements, and how to switch to the design package's reviewer agents.

## Claude Code

- `CLAUDE.md` and `docs/CLAUDE.md` only import the matching `AGENTS.md` (`@AGENTS.md`). Edit `AGENTS.md`; never copy rules into `CLAUDE.md`.
- `.claude/settings.json` turns the hard rules into permission denies: no reading or editing `.env` files, no `--no-verify`, no force push, no npm/yarn/bun/pip/poetry/pipenv/pdm.
- Personal overrides go in `.claude/settings.local.json` or `CLAUDE.local.md` (both git-ignored).
- Skills live in `.agents/skills/`. `.claude/skills` and `.skills` are relative symlinks to it, so Claude Code (and other harnesses) load the same single copy. Edit only `.agents/skills/`.
- Windows: symlinks need `git config core.symlinks true` and Developer Mode before cloning, otherwise they check out as plain text files and the skills go missing.
