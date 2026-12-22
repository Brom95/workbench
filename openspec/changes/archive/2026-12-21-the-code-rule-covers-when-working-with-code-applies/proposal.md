# Proposal

## Why

The machine rule that routes code work to `working-with-code` is too easy to read as not applying to the run's own work. The reader asked to rephrase it so it covers the situations where the skill is actually needed, and clarified that this is a machine rule placed by the workbench. The current line does not name the OpenSpec change work inside that route and does not carry the skill's own exclusions, so a run can pass the opening by.

## What Changes

- Rephrase the code route line in `rules/skill-and-tool-rules.md` so it names code work the run undertakes - reading, changing, generating or deleting code in a project, or deciding whether a piece of work is a code change at all, including working an OpenSpec change - and opens `working-with-code` before the reading that serves the change or any code is written.
- Carry the skill's own exclusions in the line: a step that only runs an existing command, reads a file to answer a question, or measures the machine's records does not open it.
- Retire the current line in `rules/retired-rule-lines.md` with the reason naming this change, and move the live `~/.pi/agent/MACHINE_RULES.md` through `install-extension.sh`.
- Keep the procedure of `working-with-code` itself unchanged; the rule names the situation and the entry skill, while the skill body carries the procedure and routes.
- Add a `session-skill-selection` delta that carries the code-work route and its exclusions, and archive the change with that spec delta.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `session-skill-selection`: add the code-work route requirement. `.openspec.yaml` no longer carries `skip_specs: true`.

## Impact

- `rules/skill-and-tool-rules.md`, `rules/retired-rule-lines.md`, the retired-count guard in `units/workbench/code-rules-stand-in-one-route.test.mjs`, the related docs, and the live machine rules text written by the workbench installer.
- Add `openspec/changes/2026-12-21-the-code-rule-covers-when-working-with-code-applies/specs/session-skill-selection/spec.md`.
- No project code or tool registration; the only spec requirement change is the `session-skill-selection` delta.
