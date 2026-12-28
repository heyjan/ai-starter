# Pi setup and workflows

## First run

1. Install [Pi](https://pi.dev/docs/latest/quickstart) and make sure `npm` and `npx` are on your PATH. Pi manages its own packages; these are not app dependencies.
2. Keep [`settings.json`](settings.json) when you clone, copy, or merge the starter. If the target project already has a `.pi/settings.json`, merge the `packages` arrays and keep one entry per package. Keep the starter's pins unless you intend to change versions.
3. Review the settings and package sources, then run `pi` from the project root and grant project trust. Pi installs missing packages on the first trusted launch. It skips them if you decline trust. Pi-design also registers MCP servers for browser work, accessibility checks, and wireframes.
4. Type `/poteto-mode` or `/skill:design-guide` to check autocomplete. From the project root, `pi list --approve` shows the project packages and their installed paths. Use `--approve` only after reviewing the project.

The pins live in project settings and don't change global Pi settings. To upgrade, review the upstream changes and edit the pins in `settings.json`.

## Poteto Mode and design agents

[pi-pstack-updated](https://github.com/heyjan/pi-pstack-updated) adds `/poteto-mode` for coding playbooks, checklists, and delegated work. Use `/skill:poteto-help` to find a playbook and `/setup-pstack` to set model roles. By default, delegates inherit the session's model.

[pi-design](https://pi.dev/packages/@srobroek/pi-design?q=design) ships the Impeccable skills. Its companions are `pi-subagents` for reviewer and advisor agents, `pi-web-access` for reviewer web research, and `@srobroek/pi-debate` for the advocate and skeptic in the product council.

Poteto Mode and `pi-subagents` both register a tool called `subagent`, so only one extension can be enabled. The starter enables Poteto Mode and installs `pi-subagents` with its extension disabled. Impeccable and the other design skills still load.

To use `/design-review` or `/council-product`, exit Pi and replace the two package entries in `settings.json` with these, leaving the other entries in place:

```json
[
  { "source": "npm:pi-pstack-updated@0.1.1", "extensions": [] },
  "npm:pi-subagents@0.91.0"
]
```

Restart Pi. Restore the starter's entries and restart to return to Poteto Mode. If you have a personal install of either extension from a different source, disable it too so that only one registers the tool.

## Design workflows

Start with `/skill:design-guide`. It selects the right workflow and loads the bundled [Impeccable](https://github.com/pbakaus/impeccable) skill for new designs, redesigns, and refinements. The starter doesn't need its own copy of Impeccable.

Pass a playbook as an argument to the skill, for example `/skill:impeccable shape a mobile onboarding flow`. The playbooks are not separate Pi slash commands.

| Impeccable playbooks | Use |
| --- | --- |
| `init` (alias `teach`), `shape` | Capture product context in `PRODUCT.md` and plan the UX before implementation. |
| `document`, `extract` | Generate `DESIGN.md` from code and extract reusable tokens and components. |
| `critique`, `audit`, `polish` | Review hierarchy and usability, check accessibility and responsive behavior, and give the UI a final quality pass. |
| `layout`, `typeset`, `colorize`, `animate` | Improve spacing, typography, color, and motion. |
| `bolder`, `quieter`, `distill`, `delight`, `overdrive` | Change the visual intensity, simplify the UI, or explore a more expressive direction. |
| `harden`, `onboard`, `clarify`, `adapt`, `optimize` | Handle errors and edge cases, improve first-run flows and copy, adapt to different screens, and improve performance. |
| `live`, `generate` | Pick an element in the live browser or try several variants of one element. These paths need the browser and CLI setup below. |

The package also provides the entry points below. The last two require switching to the `pi-subagents` extension first.

| Pi entry point | Use |
| --- | --- |
| `/skill:design-system-audit`, `/skill:design-md` | Inventory tokens and components; write or lint `DESIGN.md`. |
| `/skill:design-prototype`, `/skill:wireloom` | Choose a prototype format or sketch a wireframe as inline SVG. |
| `/skill:motion-design`, `/skill:ui-microcopy` | Design motion with reduced-motion support; write labels, errors, empty states, and onboarding copy. |
| `/skill:ui-review`, `/skill:accessibility-audit` | Check rendered UI across widths, inspect keyboard navigation and ARIA, and audit against WCAG 2.2 AA. |
| `/design-review <url> [paths]` | Run visual and accessibility reviewers in parallel against a running UI. |
| `/council-product <question>` | Compare UX, user, advocate, and skeptic views on a product decision. |

Five supporting skills cover token discipline, avoiding generic UI patterns, checking component APIs, collecting rendered evidence, and checking tool prerequisites. The `design_impeccable_scan` tool calls the Impeccable detector; its findings need confirmation on the rendered UI. If you already use Beads, `design_setup` can copy the package's workflow formulas into that workspace. Beads is not needed for the skills above.

## Browser and CLI setup

- **Impeccable CLI:** The skill text ships with pi-design. No `impeccable install` is needed to register it with Pi. Install the separate CLI (4.13.16 or newer) for the detector and engine-backed features, for example with `mise use -g npm:impeccable@4.13.16`. Confirm with `impeccable --version` and restart Pi. Without the CLI, the skill can fall back to reading project context directly, but CLI-backed features won't be ready out of the box.
- **Browser:** For rendered review, use Google Chrome or install the Chromium build that matches the package's Playwright MCP pin: `pnpm dlx @playwright/mcp@0.0.86 install-browser chromium chromium-headless-shell`. The accessibility scanner server specifically needs a Chrome binary it can find, or one set with `CHROME_PATH`.

## Troubleshooting

- If package installation fails, check registry access and restart Pi or use `/reload`. After reviewing the settings, run `pi update --extensions --approve` to retry from the command line and report failures. This also reconciles your global packages, if any.
- If an old project copy of `impeccable` shadows the bundled skill, remove that duplicate rather than maintaining both.
- For a project that doesn't need UI work, omit the four design-related package entries. The extension registers its MCP servers even in projects without a frontend.

## Shared starter skills

These skills are separate from pi-design and live in [`.agents/skills/`](../.agents/skills/). `.skills/` and `.claude/skills` are symlinks to that directory. Edit the canonical copy.

| Skill | Use |
| --- | --- |
| `product-capability` | Interview, then write a PRD, Arc42 section, or ADR. |
| `security-audit` | Review auth, input, secrets, and APIs. |
| `coding-standards` | Check naming, immutability, and code quality. |
| `api-design` | Design REST contracts. |
| `agent-introspection-debugging` | Diagnose failed or looping agent runs. |
