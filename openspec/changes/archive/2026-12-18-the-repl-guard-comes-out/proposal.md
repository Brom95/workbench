# Proposal

## Why

The repl door carries the guarded write mechanism the workbench added (row 1.2 of a-repl-door-the-codemode-block-names):
the child's imports of fs and fs/promises answer with virtual modules whose mutation calls ask the parent's guard
before they run, and the door hands the agent's home as the guarded root. The measurement of 2026-12-19
(scratch/repl-guard-probe.mjs, read in this repository) showed the mechanism covers only the async half:
fs.writeFileSync and require("fs").writeFileSync under the guarded root land on disk with no guard answering, and the
host's bash writes the agent's home unrefused (measured the same day through the host's own bash tool). The guard is
friction against accidental writes, not a boundary - the reader's ruling of 2026-12-19 («убирай guard») follows pi's
upstream stance, which ships no sandbox and says so.

## What Changes

- The repl child comes out whole of the guarded write mechanism: the virtual fs modules, the guard_call protocol and
  the REPL_GUARDED_ROOTS environment leave, and a cell's imports of fs and fs/promises answer with node's own modules
  as upstream's child does.
- The runtime loses its guardedRoots and guard options, and the door hands the runtime no guarded roots.
- The standing text's repl variant and the door's own description lose the direct-versus-guarded split; they name the
  call shape, the memory bound and the per-cell timeout only.
- The two guard tests come out with the mechanism, and the two text tests change with the text.
- docs/tools.md and docs/rules.md lose the guarded-mutation sentence.

## Capabilities

- **Modified capability: `repl-door`** - the requirement "Writes from the REPL pass through the guarded doors"
  stands removed; the door description's shape moves to a requirement of its own that names the call shape, the
  memory bound and the per-cell timeout, and promises no guarded surface.

## Impact

- units/workbench/repl/node-repl-child.mjs, units/workbench/repl/node-repl.ts, units/workbench/index.ts
- units/workbench/repl-guards.test.mjs and units/workbench/the-repl-door-routes-guarded-writes.test.mjs stand removed;
  units/workbench/the-repl-door-description-names-the-bounds.test.mjs and standing-prompt-carries-call-shape.test.mjs
  change with the text.
- units/workbench/standing-prompt.js, docs/tools.md, docs/rules.md, openspec/specs/repl-door/spec.md.
