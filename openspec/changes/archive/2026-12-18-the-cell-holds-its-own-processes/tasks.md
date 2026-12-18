# Tasks

## 1. The teaching stands in the text

- [x] 1.1 The repl variant carries the held-process paragraph and the test guards it, while the built-in variant stays byte-identical - the suite answers 0 fail.
  Measured 2026-12-18: Measured 2026-12-19: the standing text's repl variant carries the held-process paragraph (standing-prompt.js: REPL_DOOR_LINES ends with the paragraph - a process the cell spawns stands in a variable the REPL keeps between calls, a reset clears the held processes with its notice, and the wiring is named as one pattern: a marker written after each command, a timeout around the wait, and a buffer read back whole). Two tests guard it in standing-prompt-carries-call-shape.test.mjs: the repl text names the capacity, the wiring and the reset's clearing; an only session is taught nothing of it. The built-in variant stays byte-identical - the paragraph stands in REPL_DOOR_LINES alone. Green: bun test over standing-prompt-carries-call-shape.test.mjs and the-repl-door-description-names-the-bounds.test.mjs answers 16 pass 0 fail (one first red: the wiring phrase spanned a line break, the paragraph rewrapped); the whole suite answers 757 pass 0 fail over 122 files; npx tsc exits 0.

## 2. The record agrees

- [x] 2.1 docs/tools.md names the held-process capacity, the spec delta validates against the change, and the tested reference wiring stands in scratch/ as the row's evidence.
  Measured 2026-12-18: Measured 2026-12-19: docs/tools.md names the capacity where a reader looks for the door - the cell's own reach is stateful, a process the cell spawns stands in a variable the REPL keeps between calls, and the standing text teaches the pattern. The spec delta validates: openspec validate the-cell-holds-its-own-processes --strict answers valid true (one first red: the MODIFIED requirement ran past 500 characters, rewritten as its own ADDED requirement). The tested reference wiring stands in scratch/repl-held-process-pattern.mjs and runs standalone: node answers cell1 cd and env, cell2 pwd and env read back, the background job alive, shell closed.
