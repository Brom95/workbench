# Proposal

## Why

The repl door hands the session a cell that is already stateful: variables, imports and functions stand between
calls. The reader's ask of 2026-12-19 was to use this fact for the work and to explain it to the agent without
bloating the description («repl позваляет нам работать statefull режиме. нужно подумать и поисследовать, как мы
можем использовать этот факт... но statefull режим это то, что нужно объяснить агенту и не раздуть описание»). The
measurement of the live session settled the shape: a shell the cell spawned stood in a cell variable across two
door calls - its directory, its exported environment and a background job alive in the second call
(scratch/repl-held-process-pattern.mjs) - so the held-process capacity needs no new tool surface, and upstream
repl-mode's philosophy has the model compose its tools from code. What the session lacks is the teaching: nothing
in the standing text tells a repl run that a process it spawns stands between calls, nor the wiring a held process
needs to answer cleanly.

## What Changes

- The standing text's repl variant gains a held-process paragraph: a process the cell spawns stands in a variable
  the REPL keeps between calls, a reset clears the held processes with its notice, and the wiring a held process
  needs is named as one pattern - a marker written after each command, a timeout around the wait, and a buffer
  read back whole.
- The built-in door's variant stays byte-identical: a built-in codemode script runs stateless per call in the
  QuickJS sandbox, and the teaching belongs to the repl variant alone.
- The test that reads the repl text guards the new sentences, and docs/tools.md names the capacity where a reader
  looks for the door.
- The tested reference wiring stands in scratch/ as the row's evidence, not as a shipped surface: a skill or a
  module follows only if a measurement later shows the sentence is not enough.

## Capabilities

- **Modified capability: `repl-door`** - the door description requirement gains the held-process sentences.

## Impact

- units/workbench/standing-prompt.js (the repl variant), standing-prompt-carries-call-shape.test.mjs,
  docs/tools.md, openspec/specs/repl-door/spec.md.
