# Tasks

## 1. The three background tools carry a catalog line and a tag: the run-start message groups them by the work they answer and names the shell work they take over.


- [x] 1.1 The three background tools carry a catalog line and a tag: the run-start message groups them by the work they answer and names the shell work they take over.
  Verify: Red first: the guard case in units/workbench/mode-notice-catalog.test.mjs is given the tool set this unit registers, and it fails naming the tail 'no tag covers' with bg_start, bg_status, bg_take; green after the group exists, with the case answering no tail line.
  Measured 2026-11-28: Red first, run 2026-11-28 against the commit the change starts from (c35158f) with `bun test units/workbench/mode-notice-catalog.test.mjs`: actual: [ "- no tag covers: bg_start { kind, script, command, name, timeout }, bg_status { no arguments }, bg_take { no arguments } - a check over the catalog fails for these names until a line says what they take over" ] expected: [] -> (fail) TestTheCatalogCoversEveryToolThisUnitRegisters [1.36ms], 15 pass 1 fail. Green after the group `work this run starts and does not wait for` was added to TOOL_CATALOG in units/workbench/index.ts (commit 1ef7e82): 16 pass 0 fail in that file.

## 2. The guard reads the registry, not a copied list

- [x] 2.1 The guard reads the tool names this unit registers, so a tool added here without a catalog line fails the check at the commit that added it.
  Verify: TestTheCatalogCoversEveryToolThisUnitRegisters in units/workbench/mode-notice-catalog.test.mjs composes the catalog over the names buildTools and the background wiring hand to the harness - no hand-copied list - and asserts no 'no tag covers' line; run red before the group exists (it names the three) and green after.
  Measured 2026-11-28: The case TestTheCatalogCoversEveryToolThisUnitRegisters in units/workbench/mode-notice-catalog.test.mjs composes the catalog over the names this unit hands to the harness - the tools buildTools returns plus the three from buildBackgroundTools(...).all - and asserts no 'no tag covers' line; no hand-copied list is read. Red at c35158f: (fail) TestTheCatalogCoversEveryToolThisUnitRegisters [1.36ms] with the tail line naming bg_start, bg_status and bg_take quoted in row 1.1's evidence. Green at 1ef7e82: 16 pass 0 fail in that file, 498 pass 0 fail over the checkout (`bun run test`), `bun run typecheck` clean.