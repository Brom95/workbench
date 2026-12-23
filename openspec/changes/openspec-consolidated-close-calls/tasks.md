# Tasks

## 1. Close contract and red-first tests

- [x] 1.1 Add focused tests showing that a hand tick with a `Measured` note under the row is allowed and a tick without evidence is still refused; verify the new allowed case is red before the guard change
  Measured 2026-12-23: the red-first run failed on the evidenced hand tick before the guard change; after it, `bun test --timeout 30000 units/workbench/workbench.wiring.test.mjs -t 'a row ticked by hand meets the closer first'` passed.
- [x] 1.2 Implement post-edit evidence recognition in `openspec-core.js` and update `rowTickGuard` to allow only the evidenced manual close; verify the focused guard and core tests pass
  Measured 2026-12-23: `bun test --timeout 30000 units/workbench/workbench.wiring.test.mjs units/workbench/openspec-core.test.js` reported 213 pass, 0 fail.

## 2. Consolidated close vocabulary and procedure

- [x] 2.1 Update the close role, prompts, refusal text and close-related tests to name `openspec { action: "close" }` instead of `openspec_close`; verify focused wiring tests pass
  Measured 2026-12-23: `bun test --timeout 30000 units/workbench` reported 648 pass, 0 fail; the close prompts and refusal text name `openspec { action: "close" }`.
- [x] 2.2 Update `.agents/skills/openspec-apply-change/SKILL.md` so its manual checkbox step requires a `Measured` evidence note under the row; verify the skill text contains that requirement
  Measured 2026-12-23: reading `.agents/skills/openspec-apply-change/SKILL.md` found the required `Measured` evidence note at lines 116 and 195; the Markdown check was clean.

## 3. Test-file lint cleanup

- [x] 3.1 Convert the test file's flagged string concatenations with Biome, limited to `useTemplate`; verify the diff contains no warning-only rewrites
  Measured 2026-12-23: `biome lint --config-path=/home/brom/.pi/agent/npm/node_modules/pi-lens/config/biome/core.jsonc --write --unsafe --only=lint/style/useTemplate units/workbench/workbench.wiring.test.mjs` fixed 1 file; the follow-up lint reported 0 errors, with warning-only rules left untouched.
- [x] 3.2 Move the assignment inside the handler expression into statements; verify Biome reports zero errors for `workbench.wiring.test.mjs` and the focused wiring tests pass
  Measured 2026-12-23: the follow-up `biome lint --config-path=/home/brom/.pi/agent/npm/node_modules/pi-lens/config/biome/core.jsonc --max-diagnostics=200 units/workbench/workbench.wiring.test.mjs` reported 0 errors; `bun test --timeout 30000 units/workbench/workbench.wiring.test.mjs -t 'a row ticked by hand meets the closer first'` passed.

## 4. Verification

- [x] 4.1 Validate the change and run the focused workbench tests plus TypeScript checking; verify validation and checks pass and record the measured commands under the completed rows
  Measured 2026-12-23: `openspec validate openspec-consolidated-close-calls --strict` answered valid; `bun run typecheck` exited 0; `bun test --timeout 30000 units/workbench` reported 648 pass, 0 fail.
