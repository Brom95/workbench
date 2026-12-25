# Proposal

## Why

An installed extension tool or skill can be reachable through Pi while still having no route in the workbench command and skill tree. The existing readings cover selected calls, rules and routes, but the reader has no whole-surface audit to show those gaps and propose additions without editing rules or skills.

## What Changes

- Add a reader-invoked `/workbench_audit` command that enumerates **all configured tools**, including tools registered by other extensions, and **all installed skills**, including skills from user, project and declared package locations.
- `/workbench_init` also invokes the same audit after its installation checks and returns the combined report, as the reader requested.
- Read Pi's command inventory (`pi.getCommands()`) together with the existing tool, command and skill route readings; report items with no place and propose the rules text, catalog group, command or entry skill that would carry them.
- Keep the audit read-only: it proposes additions but writes no rules, skill files, commands or foreign package files. It distinguishes inactive, deferred and hidden tools from missing routes instead of treating exposure as a defect.

## Capabilities

### New Capabilities
- `surface-audit`: a whole-surface, read-only audit of installed tools and skills and its non-writing recommendations.

### Modified Capabilities
- None; the audit reuses the existing readings rather than changing their requirements.

## Impact

Affected code is the workbench unit, its pure audit helpers and tests under `units/workbench`, plus this OpenSpec change. No new runtime dependency and no write to another package is required.
