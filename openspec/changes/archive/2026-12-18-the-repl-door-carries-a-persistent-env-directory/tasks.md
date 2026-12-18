# Tasks

## 1. The provider and the door

- [x] 1.1 defaultDeps() answers the env directory under the agent home, and a reading test holds it
  Measured 2026-12-18: units/workbench/index.ts defaultDeps carries the provider (agentHomeOf shared with agentHome); the new test default-deps-name-the-repl-env-directory.test.mjs passes: 1 pass 0 fail (bun test, 2026-12-18).
- [x] 1.2 The door hands the runtime the directory on every call - the reset test's provider now matches production
  Measured 2026-12-18: the-repl-door-hands-the-runtime-the-env-directory.test.mjs passes: 1 pass 0 fail (bun test, 2026-12-18) - the door spawns the runtime with envDir <home>/repl-env and re-reads it when the home moves.

## 2. The standing text

- [x] 2.1 The repl variant names the env directory in one sentence; the built-in variant stays byte-identical, and the text test holds both
  Measured 2026-12-18: standing-prompt.js REPL_DOOR_LINES gained the one $REPL_ENV sentence; the-repl-door-description-names-the-bounds.test.mjs passes 2 pass 0 fail (bun test, 2026-12-18) - the repl variant names it, the built-in variant carries no such sentence.

## 3. The measurement

- [x] 3.1 The live probe installs a package under the directory, imports it across two runtime instances, and removes what it installed
  Measured 2026-12-18: scratch/repl-env-live-probe.mjs (bun, 2026-12-18): npm install ok; first runtime imports left-pad bare (pad: 7, REPL_ENV names the directory); fresh runtime after close imports it again (pad: 7); cleanup removes the directory.
- [x] 3.2 The suite and tsc answer clean with the change in
  Measured 2026-12-18: bun test full suite: 760 pass 0 fail across 124 files; tsc -p tsconfig.json clean (both 2026-12-18).