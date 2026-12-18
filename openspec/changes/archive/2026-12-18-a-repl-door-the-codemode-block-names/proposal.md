# Proposal

## Why

Pi's built-in codemode door is stateless per call: every script re-pays context for intermediate data and temporary
functions, and the model works through pre-packaged tool shapes instead of the language itself. Upstream repl-mode
(MIT, FibonaAI/repl-mode) measures a persistent REPL door cutting cost 7-19% on Terminal-Bench without losing score.
The reader wants this mode carried by the workbench itself - named in the workbench's own settings block and working
in every app the workbench installs into - rather than as a separate extension the workbench adapts around
(reader's word of 2026-12-18: "Нужно сделать поддержку настройки repl в настройках и интегрировать его в целом во
все приложения. Возможно в блок codemode в mode добавить repl").

## What Changes

- `codemode.mode` in settings.json accepts the value `repl` beside `on` and `only`: a session in `repl` mode gets
  a persistent REPL door the workbench owns instead of pi's stateless codemode door. The value is opt-in; sessions
  left on `on` or `only` are untouched.
- The REPL runs in an isolated child process: Node.js runtime, state preserved across turns, top-level await, a
  memory bound that resets the REPL when it is exceeded, and a per-cell timeout.
- pi's built-in codemode stands disabled in `repl` mode: the installer ensures `-builtin:codemode` in the agent
  home's extensions while the mode is `repl`, and removes it again when the mode leaves `repl`. Pi resolves an
  unknown mode to its default (measured in dist/extensions/codemode/index.js: `mode === "only" ? "only" : default`),
  so the built-in cannot be left standing beside the new door under one name.
- The workbench's mode detection, init check, mode notice and the standing text's door description learn the new
  value; the codemode event hooks - journal, the parse-failure line, the bound notice - keep working under the new
  door, which answers under the same tool name `codemode`.
- Guards hold under the REPL: writes to the repository pass through the workbench's guarded doors, and the door
  description says what the REPL reaches directly and what routes through a guarded call.
- The tool that runs the REPL is one door the session is already shown: no second script surface is declared.

## Capabilities

- **New capability: `repl-door`** - the persistent REPL execution surface: its lifecycle (spawn, reset on cwd or
  environment change, reset on the memory bound), what the REPL reaches directly and what routes through a guarded
  call, the settings that name the mode, and the door description the standing text carries for it.
- **Modified capabilities:** none at spec level. `machine-script-execution` keeps its requirements for sessions on
  `on` and `only`; the `repl` door is a new surface beside it, not a change to those requirements.

## Impact

- `units/workbench/`: kernel.js (codemode event hooks under the new door), index.ts (mode detection, init check,
  mode notice), standing-prompt.js (the door description variant), install-settings.mjs (the extensions entry while
  the mode is `repl`), journal.js.
- New unit files carrying the REPL runtime. Whether the runtime is the upstream core vendored with attribution or
  a minimal door of the workbench's own is the design decision this change settles.
- `docs/tools.md`, `docs/rules.md` and the rules texts the standing prompt compiles.
- Tests: the workbench's unit tests gain rows for the repl mode; the init check test learns the new value.
