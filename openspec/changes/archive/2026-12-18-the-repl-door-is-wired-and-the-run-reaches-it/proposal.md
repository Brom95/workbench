# Proposal

## Why

The archived change 2026-12-18-a-repl-door-the-codemode-block-names vendored the REPL core, stood the guards, the mode
in settings, the standing text and the docs - but the door itself was never wired. No tool named codemode is registered
by the workbench, and pi's built-in stands disabled under repl, so a session on repl today is handed no script door at
all: the settings name a mode with no door behind it. The reader's word of 2026-12-18: "Для режима repl нужно подготовить
минимально необходимый для работы набор инструкций, как это сейчас сделано с codemode" - and on the scope he chose door
plus instructions.

## What Changes

- The workbench owns the door: under mode repl it registers one tool named codemode that runs the script in the
  persistent REPL (the vendored runtime), and the session is shown that one door. Sessions on on or only keep the
  built-in door untouched.
- The runtime's lifecycle is wired to the session: spawned on the first call, state kept across turns, reset when the
  working directory or the environment changes or the memory bound is exceeded, each reset answered with a notice naming
  the reason, each call bounded by a timeout.
- The cell's tools.* calls reach the host through a tool bridge the workbench owns: a nested call runs through the agent's
  tool pipeline (ctx.executeTool), the discovery calls read the session's tool inventory.
- Filesystem mutations under the guarded roots pass through the workbench's guarded write door; a refusal leaves the file
  as it was.
- The minimal instruction set stands: the door's description, composed from the standing text's repl variant the way the
  codemode door's description is composed, names the call shape, the memory bound, the timeout and the split between the
  direct surface and the guarded doors.

## Capabilities

- **Modified capability: repl-door** - the door the session is handed becomes the workbench's own registered tool, and the
  wiring (registration, lifecycle, bridge, guard, description) is what this change stands. The mode, the settings, the
  guards' mechanism and the readings keep what the archived change settled.

## Impact

- units/workbench/index.ts: the door registration, the runtime lifecycle, the tool bridge. standing-prompt.js and kernel.js
  keep what the archived change wired (the standing text's repl variant, the event hooks).
- Tests: the door's registration under repl, the lifecycle resets, the bridge's nested call reaching the host, the guard's
  refusal under the door, the door description's shape.