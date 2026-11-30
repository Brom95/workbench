# Proposal

## Why

On a machine that loads the installed package, the measure tool cannot run any measure. The tool builds its measure directory from the copy the harness loaded (units/workbench/index.ts: `measureDir: join(WORKBENCH_SOURCE_ROOT, "measure")`), and the installer ships no measure directory into that package: its shipped list is the manifest, seven unit source files and the skills. Measured in this session at 2026-11-30T07:34Z, on the installed machine: `run_measure { measure: "reminder-before-after", flags: ["--since","2026-11-30"] }` answered `run_measure: reminder-before-after exited 1. error: Module not found "~/.pi/agent/packages/pi-workbench/measure/reminder-before-after.mjs"` - a program's failure standing in place of the tool's own answer, with no measure directory named. The reading the run needed had to be taken through the shell instead (`bun run measure/reminder-before-after.mjs --since 2026-11-30`), which is exactly the work the tool exists to spare.

## What Changes

- The installer ships into the package it writes every runnable measure script it keeps - today 21 `measure/*.mjs` files that are not tests, 193450 bytes - together with the files those scripts start from the same directory (today `measure/wrapper-call-scan.py`, 15902 bytes), and the install record names each with the source path it came from.
- Measure test files (17 `measure/*.test.mjs`) are not shipped: the installed package holds no test a run could read as the checkout's own.
- The measure tool answers its own refusal when the measure it was asked for does not stand where it looked, naming the directory it looked in, instead of handing the request to a program and reporting that program's failure.
- Every answer the measure tool gives names the measure directory it ran from, so a reading taken from the installed copy is not mistaken for one taken in the checkout.

## Capabilities

### New Capabilities

None. The work belongs to the capability the project already holds, `agent-tool-review`, which covers how the installed copy of an extension is checked against the repository that builds it and how a tool the repository adds to a session states itself.

### Modified Capabilities

- `agent-tool-review`: two requirements are added - the installed package carries the measures its own measure tool runs, and the measure tool names the ground it read (the directory it ran from, in every answer, and in its refusal when the measure is not there).

## Impact

- `install-extension.sh`: the shipped-file list gains the measure scripts and the files they start; its check, its retire pass and its install record read the same list, so they cover the new files without further change.
- `units/workbench/measure-tools.js`: the refusal path and the ground named in each answer.
- Tests: `installer.test.mjs` gains the case that the installed package holds the measures and none of their test files; a new test beside `units/workbench/measure-tools.js` pins the refusal and the named ground.
- Installed copies gain about 209 KB (193450 + 15902 bytes, 22 files). No measure is renamed and no measure's own reading changes.
- `run_measure` becomes usable on a machine that loads the installed package - which is every pi process of this machine.
