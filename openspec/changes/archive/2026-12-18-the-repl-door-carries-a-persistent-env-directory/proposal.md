# Proposal

## Why

The repl door's runtime carries the persistent env directory the vendored core implements - $REPL_ENV: a directory
with its own package.json and node_modules, its bare-specifier resolution hooked ahead of the project's - but no
production code ever names one. deps.replEnvDir stands in the Deps interface and the reset test drives it, yet
defaultDeps() carries no provider, and the live reading of 2026-12-18 (this session's own cell:
process.env.REPL_ENV === null, and the child spawned without the envDir argument) confirms the live door runs with
the mechanism disabled. A cell that needs a third-party npm package therefore installs into the project's
node_modules - polluting the repository the reader works in - or into a temporary directory that dies at the first
reset. Upstream pi-repl-mode ships the same shape with envDir defaulting to a directory under the agent dir; the
workbench vendored the mechanism and left the wiring out.

## What Changes

- defaultDeps() gains the replEnvDir provider: one persistent directory under the agent home,
  <agentHome>/repl-env, the machine's one REPL package directory shared by every repl session.
- The standing text's repl variant gains one sentence naming the directory: a package installed under $REPL_ENV
  stands across resets and sessions and imports bare from the cell. The built-in variant stays byte-identical.
- The repl-door spec gains the requirement that names the directory and its standing.

## Capabilities

- **Modified capability: `repl-door`** - the new requirement "The REPL carries a persistent package directory"
  says where the directory stands, that installs into it outlive the REPL's resets, and that the standing text's
  repl variant names it in one sentence.

## Impact

- units/workbench/index.ts (defaultDeps), units/workbench/standing-prompt.js (the repl variant's one sentence)
- units/workbench/standing-prompt-carries-call-shape.test.mjs gains the sentence's scenario; a defaultDeps reading
  test stands for the provider; the live probe (scratch) installs a small package under the directory and imports
  it across two runtime instances, then removes it.
- openspec/specs/repl-door/spec.md. No installer change: the runtime's own mkdirSync stands the directory up on
  the first repl call.