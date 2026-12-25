# Proposal

## Why

The workbench still watches `RULES.md` beside `MACHINE_RULES.md`, while Pi separately loads global and project `AGENTS.md`. That gives reader rules two homes, makes hot reload and duplicate detection unreliable, and leaves local skill/tool routes without a project-owned place. The machine rules also carry procedures that belong to reader skills or pi-stategate.

## What Changes

- Replace the watched reader `RULES.md` with the global `~/.pi/agent/AGENTS.md` and the project/ancestor `AGENTS.md` files. The workbench watches those files and hot-reloads their marked blocks in its forced standing prompt; Pi's separate `project_context` is not composed a second time.
- Retire legacy `RULES.md` through an explicit migration. Preserve reader customizations, name conflicting duplicates for reader selection, and never silently merge or delete them.
- Keep only the rule-maintenance routes `audit-surface` and `place-the-instruction` in `MACHINE_RULES.md`. Move `working-with-code`, `long-steps-go-to-the-background`, `review-agent-tools`, and `research-and-analysis` to reader-owned skills, with routes in the appropriate global or local `AGENTS.md`.
- Keep codemode, repl, script-call teaching, and script-call advices owned by pi-stategate; the workbench composes no second script-door part.
- Make the audit compare global and local `AGENTS.md` for duplicate rules/routes and propose moves or retirements without writing. Inventory local skills in both `.agents/skills` and `.pi/skills`, plus tools and extensions, and place project-specific routes in the local `AGENTS.md`.
- **BREAKING**: applying the change changes watched reader-rule paths, live rule hot reload, skill paths, and installer behavior. Migration and rollback must preserve reader-owned content and require approval for destructive deduplication.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `rules-reach-a-running-session`: global/local `AGENTS.md` and `MACHINE_RULES.md` are watched and hot-reloaded without duplicate Pi context or legacy `RULES.md`.
- `reader-instruction-routing`: rules targets distinguish global, local, machine, and skill homes; project rules and project skills/extensions use local `AGENTS.md`.
- `surface-audit`: audit detects duplicates across global/local `AGENTS.md` and inventories local `.agents` and `.pi` skill homes.
- `agent-instruction-voice`: catalogues and English rule lines cover global/local `AGENTS.md` and machine rules; code/research routes and script-door guidance have separate owners.
- `session-skill-selection`: skill routes and duplicate-route checks cover every watched reader `AGENTS.md` and the machine text, including local skill homes.
- `research-procedure`: the research route lives in reader-owned global or local `AGENTS.md`, not in machine rules.
- `agent-tool-review`: global rules guards use `AGENTS.md`, retire `RULES.md`, and route behavior comments to the correct reader home without changing tool behavior.

## Impact

- `pi-workbench`: rules source and installer, standing-text composition and watches, audit and rules placement, tests, and shipped skill files.
- `pi-stategate`: remains authoritative for script-door behavior; no second workbench implementation is introduced.
- Live `~/.pi/agent/RULES.md`, global/local `AGENTS.md`, `~/.pi/agent/MACHINE_RULES.md`, and reader skills: migrated only during apply, not during this planning step.
- Out of scope: shell/write tool behavior, background-work behavior, and tool-review behavior itself. Their rule ownership may change, but their tool contracts do not.
