# Tasks

## 1. The mechanism comes out

- [x] 1.1 The child and the runtime lose the guarded write mechanism, the door hands no guarded roots, and the two guard tests come out with it - the suite answers 0 fail.
  Measured 2026-12-18: Measured 2026-12-19: the child and the runtime carry no guarded mechanism - node-repl-child.mjs lost the guarded roots, the virtual fs modules, the guard request global, the pendingGuardCalls span state, handleGuardReply and the guard_reply dispatch (node --check answers clean); node-repl.ts lost the guardedRoots and guard options, the guard_call message, the guarded env entry and _dispatchGuardCall; index.ts hands the runtime no guarded roots. The two guard tests stand removed (repl-guards.test.mjs, the-repl-door-routes-guarded-writes.test.mjs - the checkout lists 0 matching files). Live reading after the removal (scratch/repl-live-after-guard-removal.mjs, node --experimental-strip-types): a fresh runtime spawns, an async fs/promises write lands (disk: ok) and a sync write to the agent home passes with no guard answering - the mechanism is out and the child runs as upstream does. Gates: bun test --timeout 30000 --path-ignore-patterns 'scratch/**' answers 755 pass 0 fail over 122 files; npx tsc -p tsconfig.json exits 0.

## 2. The text agrees

- [x] 2.1 The standing text's repl variant and the door's description lose the guarded split, and the two text tests change with the text - the suite answers 0 fail.
  Measured 2026-12-18: Measured 2026-12-19: the standing text's repl variant lost the direct-versus-guarded paragraph (standing-prompt.js: REPL_DOOR_LINES ends with the timeout paragraph, and the comment above the variant no longer names the split); the door's own description is filled from the same reading, so it carries no guarded surface either. The two text tests changed with the text: the-repl-door-description-names-the-bounds.test.mjs and standing-prompt-carries-call-shape.test.mjs now assert the description names the bound, the timeout and the call shape and carry no sentence matching /guard/i. Green: bun test over both files answers 1 pass and 13 pass 0 fail; the whole suite answers 755 pass 0 fail over 122 files; npx tsc exits 0.

## 3. The docs and the record agree

- [x] 3.1 docs/tools.md and docs/rules.md lose the guarded-mutation sentence, and the spec delta validates against the change.
  Measured 2026-12-18: Measured 2026-12-19: docs/tools.md names the repl door with its memory bound and per-cell timeout and carries no guarded-mutation sentence (grep over docs and README finds no guard mention in either door paragraph); docs/rules.md names the repl description as the call shape, the memory bound with its reset notice and the per-cell timeout, with no guarded split. The spec delta validates: openspec validate the-repl-guard-comes-out --strict answers valid true with no issues (the REMOVED requirement matches the repl-door spec's own requirement name, and the ADDED door-description requirement stands beside it). Suite hygiene: bun test --timeout 30000 --path-ignore-patterns 'scratch/**' answers 755 pass 0 fail over 122 files; npx tsc -p tsconfig.json exits 0.
