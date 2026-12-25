# Tasks

## 1. Core helper extraction and registration removal

- [x] 1.1 Move the generic rule, research and placement helpers out of `units/workbench/openspec-core.js` into a neutral core/helper module and verify that the existing rules, placement and research tests pass.
- [x] 1.2 Remove the OpenSpec tool registrations, root/store discovery, work-loop and archive hooks from `units/workbench/index.ts` while retaining the other tools and verify that the remaining workbench wiring tests pass and no OpenSpec tool is registered.
- [x] 1.3 Remove the OpenSpec-specific planning, artifact, capability and goal code and its tests from the core module and verify that no remaining module imports the removed helpers.

## 2. Skills, package and installer cleanup

- [x] 2.1 Remove `skills/openspec-entry` and the `openspec-entry` row from `units/workbench/skill-call-pairs.js`, update the affected skill-selection and code-route tests, and verify that no active route names `openspec-entry`.
- [x] 2.2 Remove the tracked `.agents/skills/openspec*` skill copies while leaving `.agents/skills/.openspec-target` unchanged and verify that the native `~/.agents/skills/openspec/SKILL.md` remains present.
- [x] 2.3 Remove `@fission-ai/openspec` from `package.json`, update `bun.lock`, `install-extension.sh`, installer tests and documentation together and verify that `bun install --frozen-lockfile` and the installer checks pass.

## 3. Reader-owned OpenSpec route

- [x] 3.1 After the reader explicitly approves the write, add “When a change alters behavior or a product, use OpenSpec: open `~/.agents/skills/openspec/SKILL.md` and follow the native stage skill it names.” to `~/.pi/agent/RULES.md` and verify that the rule occurs once and names the native skill path.

## 4. Integration verification

- [x] 4.1 Run the full workbench test suite and typecheck and verify that all remaining tests pass and the retired OpenSpec registrations are absent.
- [x] 4.2 Run `openspec validate "retire-workbench-openspec" --strict` and the installer checks and verify that both complete successfully.
- [x] 4.3 Search active code, skills and documentation for stale workbench OpenSpec routes and verify that only native OpenSpec references, historical/archive records and explicit retirement guards remain.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Refresh the global OpenSpec skills with `openspec update` only after a separate reader approval.
