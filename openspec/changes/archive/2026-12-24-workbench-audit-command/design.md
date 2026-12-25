# Design

## Context

The workbench already registers reader commands in `units/workbench/index.ts` and has pure readings for the tool surface, command/skill routes, and installed skills. Pi's installed API provides `getAllTools()`, `getActiveTools()`, and `getCommands()`; command entries carry canonical `sourceInfo` provenance, and skill commands are included when enabled. Filesystem skill discovery is still needed for skills hidden from command discovery.

## Goals / Non-Goals

**Goals:**
- Give the reader one explicit audit command over the complete configured tool and installed skill surface.
- Reuse the workbench's existing route readings and produce deterministic, testable gap reports.
- Keep all recommendations separate from writes.

**Non-Goals:**
- Adding another model-visible finding tool or changing tool discovery.
- Editing reader rules, skills, commands, or foreign packages as part of the audit.
- Changing activation, exposure, or installation state.

## Decisions

### Use a reader command, not another tool
Register `/workbench_audit` beside the existing workbench commands. A model-facing tool would duplicate the finding door; a slash command is the reader's explicit audit operation and can render a report directly. The reader subsequently asked that `/workbench_init` also call the audit: both commands share `surfaceAuditResultOf`, while init retains its own settings and rules checks and returns the combined report.

### Take inventories from Pi and the filesystem
Use `getAllTools()` for every configured tool and `getActiveTools()` for active state. Use `getCommands()` for extension, prompt, and skill commands, preserving `sourceInfo` rather than inferring ownership from names. Enumerate skill files in user, project, and declared package locations so a skill without a skill command is not lost. De-duplicate by canonical path/source information and report collisions instead of guessing ownership.

### Separate inventory from coverage planning
Add a pure planner that accepts tool, command, skill, and existing route snapshots and returns covered items, gaps, exposure states, and source warnings. The command handler only collects the snapshots and renders the result. This makes foreign tools, package skills, hidden/deferred tools, and failed inventories testable without a running Pi session.

### Reuse existing route definitions
Tool coverage uses the existing standing-text, catalog-group, mechanism, skill-body, and command naming places. Skill coverage uses skill commands, rules routes, and entry-skill paths. A gap recommendation names the proposed home but never applies it. Hidden tools are reported with their state and are not recommended solely because they are hidden; inactive, deferred, and codemode states remain visible in the report.

## Risks / Trade-offs

- **Pi API differences** → use the installed API contract and report an unavailable inventory source explicitly instead of silently producing a partial audit.
- **Skill discovery duplicates or name collisions** → use canonical paths and `sourceInfo`, and surface collisions rather than merging items by name.
- **A large report** → keep the command output bounded and structured; do not paste every skill body or tool schema into the reader context.
- **Recommendations becoming accidental edits** → keep the planner pure and route all writes behind separate reader approval and the existing write tools.

## Migration Plan

No migration is needed. The command becomes available when the workbench extension is reloaded or reinstalled; removing the command and its pure planner rolls back the change without touching user files.
