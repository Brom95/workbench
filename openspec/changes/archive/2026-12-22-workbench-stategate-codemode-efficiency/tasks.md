# Tasks

## 1. Complete declarations in the inventory and finding answer

- [x] 1.1 Extend the workbench session inventory and foreign-tool finding entries with `parameters`, preserving existing description, argument and action-word fields; verify the focused finding and foreign-tool tests pass.
  Measured 2026-12-22: Measured 2026-12-22: bun test --timeout 30000 units/workbench/finding-answer-parameters.test.mjs units/workbench/finding-answer-names-one-tool.test.mjs units/workbench/catalog-names-its-tools.test.mjs units/workbench/foreign-tool-rules-offer.test.mjs answered 25 pass, 0 fail; finding answers carry parameters and preserve description, args and actionValues.
- [x] 1.2 Extend the stategate session inventory and REPL discovery entries with complete declarations; verify the focused discovery tests pass in `pi-stategate`.
  Measured 2026-12-22: Measured 2026-12-22: focused stategate discovery and REPL tests answered 16 pass, 0 fail; searchTools, describeTool and api carry args, actionValues, description and parameters, including schemas without a separate args array.

## 2. Reuse the REPL catalog without sharing cell state

- [x] 2.1 Implement the declaration-fingerprint catalog cache in the REPL bridge; verify that identical declarations reuse a catalog id and a changed declaration produces a new id.
  Measured 2026-12-22: Measured 2026-12-22: units/stategate/repl/catalog-cache.test.mjs answered 4 pass, 0 fail; identical declarations reuse catalogId and changes to description, args, actionValues or parameters produce a new id.
- [x] 2.2 Keep the runtime synchronization decision and per-cell call/cancellation state isolated; verify the persistent REPL tests cover unchanged and changed catalogs.
  Measured 2026-12-22: Measured 2026-12-22: units/stategate/repl/catalog-sync.test.mjs answered 1 pass, 0 fail against a live persistent child; unchanged cells send no catalog, changed cells send the full declaration, and call/cancellation state stays per cell.

## 3. Parallelize independent OpenSpec batch reads

- [x] 3.1 Implement bounded parallel execution and exact-duplicate reuse for `openspec_read`; verify batch tests cover answer order, refusals, duplicate questions, resolved roots and actual `cliRuns` counts.
  Measured 2026-12-22: Measured 2026-12-22: bun test --timeout 30000 units/workbench/workbench.wiring.test.mjs answered 128 pass, 0 fail, covering ordered answers, exact duplicates, the three-worker bound, refusals and actual cliRuns counts.

## 4. Remove repeated small checks

- [x] 4.1 Cache Python interpreter resolution by `PATH` and platform without caching failed lookups; verify repeated resolution and `PATH` invalidation tests pass.
  Measured 2026-12-22: Measured 2026-12-22: units/stategate/python-interpreter-cache.test.mjs answered 1 pass, 0 fail; successful lookup is reused, PATH changes invalidate it and failed lookups are retried.
- [x] 4.2 Read the installed OpenSpec version once per install-state answer; verify the focused test observes one version read.
  Measured 2026-12-22: Measured 2026-12-22: the install-state case in units/workbench/workbench.wiring.test.mjs passed within 128 pass, 0 fail; installedVersion was called exactly once and details matched the text.
- [x] 4.3 Leave an already-correct teaching payload untouched; verify the payload tests cover both unchanged and changed teaching text.
  Measured 2026-12-22: Measured 2026-12-22: units/stategate/the-teaching-block-lands-in-the-request.test.mjs answered 7 pass, 0 fail; unchanged and stale teaching payloads both pass.

## 5. Integration verification

- [x] 5.1 Run the focused and full test commands in both `pi-workbench` and `pi-stategate`; verify both commands complete successfully.
  Measured 2026-12-22: Measured 2026-12-22: bun run test answered 665 pass, 0 fail across 104 files in pi-workbench and 141 pass, 0 fail across 40 files in pi-stategate; bun run typecheck exited 0 in both repositories.
- [x] 5.2 Validate `workbench-stategate-codemode-efficiency` strictly and inspect both delta specs; verify `openspec validate workbench-stategate-codemode-efficiency --strict` passes.
  Measured 2026-12-22: Measured 2026-12-22: openspec validate workbench-stategate-codemode-efficiency --strict answered valid, exit 0; both delta specs were inspected and cover complete declarations and unchanged/changed REPL catalog synchronization.

## Workflow follow-up

- Mirror the `stategate-script-door` delta into the stategate spec root when archiving this single workbench change.
- Archive only after every tracked row is closed with its measured evidence.
