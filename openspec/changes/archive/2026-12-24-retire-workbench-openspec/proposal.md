# Proposal

## Why

The workbench carries its own OpenSpec tools, planning capabilities and generated skill copies while the OpenSpec CLI and its native skills already own the procedure. Keeping both makes every change pay for the same workflow twice and leaves the workbench responsible for a surface the reader wants to keep in his own rules. The workbench should retain its core rules, skills and audit, and OpenSpec should be used through the native CLI and skills.

## What Changes

- **BREAKING** Remove the workbench's built-in OpenSpec tools, their shell pointers and their dependent planning layer; use the OpenSpec CLI and native skills instead.
- Remove the OpenSpec entry skill and the project's copies of generated `openspec-*` skills, leaving the CLI-managed native skills as the source of that procedure.
- Retire the capabilities that exist only for the removed planning tools: `openspec-workflow-access`, `openspec-subproject-roots`, `planning-tools`, `change-artifact-integrity` and `work-goal-lifecycle`.
- Remove planning-only requirements from the shared `agent-tool-review`, `reader-instruction-routing`, `session-skill-selection` and `workbench-kernel` capabilities while keeping their rules, audit, installer and tool-review standards.
- Add the reader-owned rule that routes behavior or product changes through OpenSpec and the native skill at `~/.agents/skills/openspec/SKILL.md`.
- The separate `find_tool` removal and the general migration of machine rules into user rules are not part of this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `openspec-workflow-access`: every requirement is removed because the capability describes only the workbench OpenSpec wrapper.
- `openspec-subproject-roots`: every requirement is removed because the capability describes only the workbench OpenSpec root and store wrapper.
- `planning-tools`: every requirement is removed because the capability describes only the removed planning tools.
- `change-artifact-integrity`: every requirement is removed because the capability describes only writes through the removed change-artifact tools.
- `work-goal-lifecycle`: every requirement is removed because the capability describes only the removed change goal and work-record lifecycle.
- `agent-tool-review`: remove the requirements whose subject is the OpenSpec planning tool, its checklist, work record or archive; keep the general tool-review and installer standards.
- `reader-instruction-routing`: remove the OpenSpec writing tool refusal from the standing-rule requirement; the rules tool and ownership routing remain.
- `session-skill-selection`: remove the active OpenSpec change trigger and the OpenSpec-specific code-work route coverage; keep the general skill selection rules.
- `workbench-kernel`: remove the OpenSpec by-product boundary and keep the kernel as the core rules, skills and audit module.

## Impact

- Deleted or retired: `skills/openspec-entry`, the workbench OpenSpec registrations and shell pointers in `units/workbench/index.ts`, the OpenSpec-specific planning code in `units/workbench/openspec-core.js`, the OpenSpec row in `units/workbench/skill-call-pairs.js`, their tests and documentation, and the tracked `.agents/skills/openspec*` copies. Generic rule, research and placement helpers are moved out of the OpenSpec-named module rather than deleted.
- Updated: the affected capability specs, the workbench documentation, the installer rule list and the reader's `~/.pi/agent/RULES.md`.
- OpenSpec's own CLI remains available; its native global skills are refreshed through `openspec update` only when the reader approves that write.
- The package no longer depends on the workbench OpenSpec implementation; the native OpenSpec CLI is an external tool used by the reader's rule.
