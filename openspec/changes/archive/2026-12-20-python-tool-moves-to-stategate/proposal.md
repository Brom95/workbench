# Proposal

## Why

The reader chose that python belong to pi-stategate. The workbench still registers its own one-shot python tool and its catalog and notices describe it as a workbench tool; after the move the machine must keep one python tool, and the workbench must not advertise a tool it no longer registers.

## What Changes

- **BREAKING** remove the workbench's own `pythonTool` registration and its python-tool tests; the python tool now lives in pi-stategate.
- Update the tool catalog, finding answer and shell-step advice so they name python only when the process actually reports it. A shell step that runs python still gets advice, but no longer claims a workbench python tool.
- Keep the non-blocking rule: shell calls and their results are not refused or undone; advice travels beside the result.
- Mirror the companion stategate-script-door delta for the new python tool and repl reminders in this root's copy of that capability.

## Capabilities

### New Capabilities

- None; the behavior belongs to existing capabilities.

### Modified Capabilities

- `machine-script-execution`: python call ownership and the shell-step python advice; existing requirement blocks and scenarios are copied whole and new scenarios are added.
- `tool-surface-discovery`: the catalog and finding answer no longer assume a workbench python tool; the existing requirement is copied whole and a reported-python scenario is added.
- `stategate-script-door`: ADDED requirements mirroring the companion delta for the python tool and repl reminders; existing requirements stay whole.

## Impact

- `units/workbench/index.ts`, `python-tool.test.mjs`, catalog and finding-answer tests, README.md, CHANGELOG.md and the OpenSpec specs named above.
