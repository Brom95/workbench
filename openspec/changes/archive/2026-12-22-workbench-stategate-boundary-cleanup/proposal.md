# Proposal

## Why

The workbench manifest still names two stategate files that no longer exist, and its entry point retains an unused pythonInterpreter seam. The machine-script-execution spec also describes the machine as if workbench supplied python, although pi-stategate owns that tool. This leaves the package and the requirements blurred after the script door moved.

## What Changes

- Remove the absent declaration-carrier.js and cell-options.js entries from the workbench package files.
- Remove the unused pythonInterpreter/defaultPythonInterpreter seam without moving or duplicating the python implementation.
- Clarify machine-script-execution ownership: workbench keeps shell bounds, writing checks, finding integration and the combined-install scenario; pi-stategate owns python registration and its execution contract.
- Add a manifest guard so a published file list cannot name a missing checkout file again.

## Capabilities

### New Capabilities
- none.

### Modified Capabilities
- `machine-script-execution`: the first requirement names pi-stategate as the python owner and workbench as the non-registering integration side.

## Impact

- pi-workbench: package.json, units/workbench/index.ts, installer.test.mjs and the machine-script-execution spec delta.
- pi-stategate implementation and its python contract remain unchanged.
