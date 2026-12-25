# Tasks

## 1. Pure surface audit

- [x] 1.1 Implement the pure inventory and coverage planner for configured tools, commands, and installed skills, including foreign extensions and package locations; verify the planner unit tests pass for own and foreign items and for existing route coverage.
  Measured 2026-12-24: surface-audit planner tests for own and foreign tools, package skills and existing route coverage: 8 pass, 0 fail; bun run typecheck exit 0.
- [x] 1.2 Add exposure, provenance-collision, and failed-inventory handling to the planner; verify tests cover inactive, deferred, hidden, duplicate-source, and incomplete-inventory cases.
  Measured 2026-12-24: surface-audit exposure, provenance-collision and failed-inventory cases: 8 pass, 0 fail; bun run typecheck exit 0.

## 2. Reader command and documentation

- [x] 2.1 Register `/workbench_audit`, collect the Pi tool/command inventories and installed skills, and render the pure plan without writing files; make `/workbench_init` invoke the same audit and return the combined report; verify the command-handler tests return both reports and leave fixture files unchanged.
  Measured 2026-12-24: focused init/audit/wiring run: 137 pass, 0 fail; the init regression was red before the shared handler and green after; fixture rules remained unchanged.
- [x] 2.2 Document `/workbench_audit` and its read-only, whole-surface behavior in `docs/tools.md`; verify the documentation names the invocation and the no-write guarantee.
  Measured 2026-12-24: docs/tools.md and docs/session.md name /workbench_audit, /workbench_init and the read-only guarantee; strict store validation passed.

## 3. Integration verification

- [x] 3.1 Run the workbench test suite and `openspec validate --strict --store pi-workbench`; verify all tests pass and the change validates without warnings.
  Measured 2026-12-24: original-source wrapper run: 673 pass, 0 fail across 105 files; bun run typecheck exit 0; openspec validate workbench-audit-command --strict --store pi-workbench answered valid.

## Workflow follow-up

- Apply the change only after the reader approves implementation.
- Archive the change after the project's review requirements are satisfied.
