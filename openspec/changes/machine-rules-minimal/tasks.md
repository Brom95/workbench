# Tasks

## 1. Inventory and backup

- [ ] 1.1 Inventory global, local, and ancestor `AGENTS.md`, legacy `RULES.md`, `MACHINE_RULES.md`, and skills under `.agents/skills`, `.pi/skills`, `~/.agents/skills`, and declared packages; verify the inventory names every path and writes no file
- [ ] 1.2 Back up live rules files and affected skill paths before apply; verify backup copies exist and their checksums match the originals

## 2. Reader skills and AGENTS migration

- [ ] 2.1 Copy `working-with-code`, `long-steps-go-to-the-background`, `review-agent-tools`, and `research-and-analysis` to reader-owned skill paths; verify each copied `SKILL.md` is byte-identical to its source
- [ ] 2.2 Migrate legacy `RULES.md` into the appropriate global or local `AGENTS.md` only after reader approval; verify custom lines are preserved and conflicting duplicates are named rather than silently merged
- [ ] 2.3 Add scope-correct routes for the four procedures and local tools, skills, and extensions; verify every route has a full openable path and no project route is duplicated in global AGENTS or machine rules

## 3. Workbench watched rules and hot reload

- [ ] 3.1 Update the watched set to global AGENTS, applicable local/ancestor AGENTS, and machine rules, excluding legacy `RULES.md`; verify watch tests cover every scope and no unrelated home entry
- [ ] 3.2 Compose each watched AGENTS and machine block once without separately composing Pi `project_context`; verify a nested-project test finds the same reader rule only once
- [ ] 3.3 Implement hot reload and compaction restoration for every watched block; verify event tests carry changed text, restore missing blocks, avoid duplicates, and write no conversation message about the change

## 4. Audit and rules placement

- [ ] 4.1 Update audit inventory and default placements for global/local AGENTS and both local skill homes; verify a fixture containing `.agents/skills` and `.pi/skills` reports both with full paths
- [ ] 4.2 Implement non-writing duplicate detection across global/local AGENTS and machine rules; verify duplicate fixtures name both paths, require reader selection, and leave every file unchanged
- [ ] 4.3 Update rules placement for global, local, machine, and skill homes, including English rule lines and ambiguous-scope refusal; verify project routes land in local AGENTS and ambiguous calls write nothing

## 5. Installer, stategate boundary, and tests

- [ ] 5.1 Reduce the installer catalogue to `audit-surface` and `place-the-instruction` and keep reader AGENTS files unwritten; verify installation retires old machine lines, preserves reader bytes, and is idempotent on a second run
- [ ] 5.2 Remove workbench-composed script-door call-shape guidance and verify pi-stategate remains its sole owner; run the pi-stategate script-door and machine-script-execution tests
- [ ] 5.3 Update the affected tests and documentation and run the relevant workbench and stategate suites; verify all tests pass and `git diff --check` reports no whitespace errors

## 6. Live migration and verification

- [ ] 6.1 Apply the approved live migration and verify global/local AGENTS hot reload, local skill/tool routes, minimal machine rules, and absence of duplicate Pi project context
- [ ] 6.2 Verify rollback readiness from the backup; verify the restore procedure names the prior rules files and skill paths and does not discard reader customizations

## Workflow follow-up

- Validate the change with `openspec validate machine-rules-minimal --type change --store pi-workbench --strict` before archive.
- Archive the change after the project's review requirements are satisfied.
- Verify the archived result and the live migration.
