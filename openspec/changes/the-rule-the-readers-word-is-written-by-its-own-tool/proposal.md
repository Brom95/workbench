## Why

A rule the reader gives is written today by an OpenSpec tool: `openspec_write` carries a `rule` action (`units/workbench/index.ts:2452`, writing through `core.appendRule`), and the capability `reader-instruction-routing` requires it there ("The OpenSpec writing tool MUST accept a rule-write action that appends one rule sentence to the rules file the call names"). The reader's word of 2026-11-30 is that a rule is not openspec work and needs a tool of its own. Measured the same day: three rules reached `~/.pi/agent/RULES.md` through `openspec_write` in one run — `measure/rules-length-budget` read 15 rules and 3 416 characters before those writes and 18 rules and 3 994 characters after them.

## What Changes

- A tool of its own answers a rule write: append one rule sentence to the rules file the call names, create a file that does not exist with a rules heading, refuse a rule the file already carries, refuse a call that names no file, and write nothing in either refusal.
- **BREAKING**: `openspec_write` loses its `rule` action. A call that asks it for one is refused and names the rules tool that answers it.
- `rules/skill-and-tool-rules.md`, the file the installer reads when it writes the machine's rules, stops naming `openspec_write` as the route a reader's rule takes.
- The rules-tool's name, its actions and the text its description costs every request are decided in design.md.

## Capabilities

### New Capabilities

None. The work belongs to a capability the project already holds.

### Modified Capabilities

- `reader-instruction-routing`: the rule-write requirement moves off the OpenSpec writing tool onto the machine's own rules tool.

## Impact

- `units/workbench/index.ts`: the write door, its refusal text, and the list of tools the extension registers (15 today).
- `units/workbench/openspec-core.js`: `appendRule` and its guards move behind the new door.
- `rules/skill-and-tool-rules.md`: the sentence that points a reader's rule at `openspec_write`.
- Tests under `units/workbench/`, and the tool-text budget the `planning-tools` capability measures — a new tool rides its own description into every request.