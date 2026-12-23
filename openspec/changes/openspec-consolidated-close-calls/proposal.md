# Proposal

## Why

The workbench registers one consolidated `openspec` tool, but the row-close guard and several close prompts still name the unavailable `openspec_close` and forbid every manual tick. A completed row therefore cannot be closed through the available surface, and the native apply workflow's manual checkbox step contradicts the guard.

## What Changes

- Use `openspec { action: "close" }` in the live close prompts, refusals, guard messages and tests.
- Allow a manual `tasks.md` edit to close a row only when the same edit also writes a `Measured` evidence note under that row; a tick without that note remains refused.
- Align the apply skill and the affected specifications with the evidenced manual fallback. Other artifact writes remain owned by the OpenSpec tool.
- Clear the existing Biome errors in `workbench.wiring.test.mjs`, as the reader requested, without changing the tests' behavior.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-artifact-integrity`: a checklist row may close by hand only with measured evidence in the same edit; artifact ownership otherwise stays with the tool.
- `openspec-workflow-access`: the row-close contract names both the consolidated close call and the evidenced manual fallback.

## Impact

`pi-workbench` row-close guards, OpenSpec prompts and focused tests, the native apply skill's checkbox guidance, and a behavior-preserving lint cleanup of `workbench.wiring.test.mjs`. No `pi-stategate` code or contract changes.
