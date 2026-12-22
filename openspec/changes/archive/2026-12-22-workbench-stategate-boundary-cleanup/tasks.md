# Tasks

## 1. Manifest guard

- [x] 1.1 Add an installer test that every package.json files entry exists in the checkout; run it red against the current manifest and verify the failure names declaration-carrier.js and cell-options.js.
  Measured 2026-12-22: Red: bun test installer.test.mjs -t "the package manifest names only files" failed 1 test and named units/workbench/declaration-carrier.js and units/workbench/cell-options.js.
- [x] 1.2 Remove the two absent entries from package.json and run the focused installer test green.
  Measured 2026-12-22: Green: bun test installer.test.mjs -t "the package manifest names only files"; focused_manifest_exit=0 after removing the two absent entries.

## 2. Dead python seam

- [x] 2.1 Remove pythonInterpreter from Deps/defaultDeps and delete defaultPythonInterpreter from units/workbench/index.ts; verify no workbench source reference remains and run the TypeScript check.
  Measured 2026-12-22: Removed all three workbench pythonInterpreter/defaultPythonInterpreter blocks; grep over units/workbench found no references and bun run typecheck exited 0.

## 3. Specification and integration

- [x] 3.1 Validate the change and sync the machine-script-execution delta into the main spec; verify strict validation passes and the synced requirement names pi-stategate as the python owner.
  Measured 2026-12-22: Synced the delta into openspec/specs/machine-script-execution/spec.md; grep shows the workbench non-registration requirement, openspec validate "workbench-stategate-boundary-cleanup" --strict exited 0, and openspec validate --specs passed 25/25.
- [x] 3.2 Run the workbench installer tests, full test suite and typecheck; verify all pass and pi-stategate has no new changes.
  Measured 2026-12-22: bun test installer.test.mjs exited 0; background bg19 full suite finished 660 pass, 0 fail across 103 files in 16.42s and was taken with bg_take; final bun run typecheck exited 0. git status in pi-stategate shows only its pre-existing changes; this change wrote no stategate file.

## Workflow follow-up

- Archive the change after the reader reviews the completed verification.
