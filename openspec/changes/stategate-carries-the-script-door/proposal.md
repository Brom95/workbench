# Proposal

## Why

The workbench extension carries two distinct jobs in one package: the standing machine (rules, skill routing, the OpenSpec pipeline, journal, guards, background work, discovery) and the script-door machinery (the vendored persistent REPL, the `codemode` tool it registers under repl mode, the declaration carrier, the run-start mode notice, the script-call advices). The reader asked on 2026-12-19 that the door machinery live in its own extension, named **pi-stategate**, so each package can evolve and be tested alone, and so both keep working together and apart.

## What Changes

- **BREAKING** New package `@brom95/pi-stategate` (checkout `pibot_project/pi-stategate`, its own OpenSpec root) owns the script door and everything bound to it:
  - the vendored REPL runtime - everything under `units/workbench/repl/` (node-repl and its child, persistent-env, the python and bash runners, the tool bridge, the tools proxy, the vendored pi-codemode) - and the cell options line (`cell-options.js`);
  - the `codemode` door tool registered under repl mode (`replDoorTool`), its put-up path (`putUpTheDoor`, `declareReplDoor`) and the repl door notice;
  - the declaration carrier (`declaration-carrier.js`, the `prompt_surface` tool): the loadout decision hides every declaration but the door, so it stands with the door;
  - the run-start mode handling: `codemodeModeNotice`, `modeNoticeText`, the model-side finding-call withdrawal, and the door put into the declared set under repl;
  - the script-call advices: the written-call correction, the script parse, refusal and missing-tool-name advices, and the `tools.<name>` pointer;
  - the installer coordination between the `codemode.mode` setting and the built-in door (`-builtin:codemode`);
  - the routing the door's teaching gains: stateful work - a shell step that keeps its working directory, its
    environment or its state between calls - goes to a cell of the runtime that holds it, and a one-off step that
    the machine bounds and records goes to the machine's shell tool. The reader asked on 2026-12-19 why a run
    keeps prefixing `cd` on every shell call: the bash runtime holds one shell across cells, while the teaching
    routes every shell step to the tool and says nothing of the stateful case.
- **BREAKING** The workbench drops these paths: no door registers from the workbench, no carrier hides declarations from it, and its installer no longer touches the codemode settings or the built-in-door entry.
- The workbench keeps the standing machine whole: rules, skills, the OpenSpec pipeline, journal, background work, discovery (`find_tool`), the tool catalog and the guards over its own tools. The mode reading it still needs - the exposure of its deferred tools and the call-shape part of the standing text - stands through the byte-identical `unit-support-core.js` copies the repo already installs into each extension unit.
- Together, the two packages leave the machine behaving as it does today. Apart, each stands whole: the workbench without stategate is the standing machine over whatever door the harness itself provides, and stategate without the workbench is the door, its runtime, its carrier, its mode notice and its advices.

## Capabilities

### New Capabilities
- `stategate-script-door`: the script door as its own extension - the door under repl, its runtime and state, the carrier, the mode notice and the script-call advices - and its standing with and without the workbench installed.

### Modified Capabilities
- `repl-door`: the door requirements move to the stategate package; the workbench keeps only the readings that recognize the repl mode, and the rest is removed here and restated under the new capability and in stategate's own root.
- `machine-script-execution`: the advices that answer a script call (the shape that broke, the refused argument shape, the missing tool name, the call written as text) move with the door; the requirements about the machine's own steps (the bound, the call-whole check, the finding routes) stay.
- `tool-surface-discovery`: the requirements about the door's declaration (the door carries the calls the standing text names, the finding call withdrawn under the script-only mode) follow the door; the finding answer itself stays in the workbench.

## Impact

- `pi-workbench`: `units/workbench/index.ts` (the door paths out), `repl/`, `cell-options.js`, `declaration-carrier.js`, `standing-prompt.js` and `kernel.js` (the repl variant readings), `install-extension.sh`, roughly thirty test files that guard the door behaviour, `docs/`, `README.md`, `CHANGELOG.md`.
- New `pi-stategate` checkout: package manifest, extension entry, installer, the moved modules and their tests, copies of the shared core (`unit-support-core.js` pattern), and its own OpenSpec root seeded with the moved requirements.
- Agent home: the `codemode` settings block and the machine rules text keep standing; the maintenance of the door-bound pieces moves to the stategate installer.
