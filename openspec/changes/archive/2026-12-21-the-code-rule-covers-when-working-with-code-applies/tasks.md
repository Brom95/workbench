# Tasks

## 1. Rule list and retired record

- [x] 1.1 Replace the code route line in `rules/skill-and-tool-rules.md` with the line named in design.md, keeping one full skill path and the skill's exclusions; verify `bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs` passes.
  Measured 2026-12-21: Replaced the code route line in rules/skill-and-tool-rules.md with the OpenSpec and exclusions boundary from design.md; `bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs` reported 7 pass, 0 fail, exit 0.
- [x] 1.2 Add the old line to `rules/retired-rule-lines.md` with the `> ` prefix and a reason naming this change; move the retired-count guards in `units/workbench/code-rules-stand-in-one-route.test.mjs` and `installer.test.mjs` from 29 to 30; verify both tests pass.
  Measured 2026-12-21: Added the exact previous code route line to rules/retired-rule-lines.md with the change-named reason and moved both retired-count guards to 30; `bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs` reported 7 pass, 0 fail, and `bun test --timeout 30000 installer.test.mjs` reported 16 pass, 0 fail, both exit 0.
- [x] 1.3 Update `docs/rules.md` and `CHANGELOG.md` to describe the code-work boundary and its exclusions; verify the documented catalogue shape still matches the list.
  Measured 2026-12-21: Updated docs/rules.md and CHANGELOG.md with the code-work boundary and its exclusions; a catalogue comparison read both files and found 5 list lines and 5 documented situations in the same order, with each documented situation a prefix of its list line, exit 0.

## 2. Live machine rules and integration

- [x] 2.1 Run `./install-extension.sh --force`; verify `--check` answers 0 missing and 0 retired lines still standing, and `bun test --timeout 30000 installer.test.mjs` passes.
  Measured 2026-12-21: `./install-extension.sh --force` exited 0 and retired the previous code route line, adding the new one (1 retired, 1 added, 4 already standing); `./install-extension.sh --check` exited 0 with `rules: 0 missing, 0 retired lines still standing`; `bun test --timeout 30000 installer.test.mjs` reported 16 pass, 0 fail, exit 0.
- [x] 2.2 Run `openspec validate 2026-12-21-the-code-rule-covers-when-working-with-code-applies` and the two rule tests together; verify the change validates and both test files report 0 failures.
  Measured 2026-12-21: `openspec validate 2026-12-21-the-code-rule-covers-when-working-with-code-applies --store pi-workbench` answered that the change is valid, exit 0, with skip_specs noted; `bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs installer.test.mjs` reported 23 pass, 0 fail across 2 files, exit 0.

## 3. Spec delta

- [x] 3.1 Add `specs/session-skill-selection/spec.md` with the code-work route requirement, update proposal.md, design.md and `.openspec.yaml`, and verify `openspec validate --specs --store pi-workbench` passes.
  Measured 2026-12-21: Added specs/session-skill-selection/spec.md with the code-work route requirement, updated proposal.md, design.md and .openspec.yaml without skip_specs; openspec validate 2026-12-21-the-code-rule-covers-when-working-with-code-applies --store pi-workbench reported the change is valid, exit 0, and openspec validate --specs --store pi-workbench reported 25 passed, 0 failed.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
