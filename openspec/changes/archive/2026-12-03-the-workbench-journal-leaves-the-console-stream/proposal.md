# Proposal

## Why

The workbench writes its journal into the process error stream - `log: (line) => { console.error(line); }` in `defaultDeps` (units/workbench/index.ts:284, 85 `deps.log` call sites) - and pi in fullscreen takes stdout over and redirects `process.stdout.write` into raw stderr (`@earendil-works/pi-coding-agent` dist/core/output-guard.js, `takeOverStdout`). In the console client the TUI's own drawing and the workbench's journal lines therefore ride one stream, so journal lines land on the screen where the footer is being drawn. Measured on this machine 2026-12-03 over 12 sessions of one project: 294 reminder injections and 57 stamped reader messages (27,729 characters) plus one mode-notice line and one briefing line per process, against 4,623,035 characters of tool output - the journal is what the operator sees, not what the run reads.

The stream cannot simply be abandoned: the pibot bridge depends on it by design - internal/agent/pi/client.go:184-193 states "an extension in this repository speaks through console.error", feeds every line to the daemon log as it arrives and keeps the last 4 KiB for the message that reports the process gone. So the change is about where the journal stands, not about writing less.

## What Changes

- The workbench journal stops being written into the process error stream. Each `deps.log` line is appended to one journal file under the agent home, flushed as it is written, and the file is named in the journal line's own home (design.md).
- **BREAKING** for the bridge: the workbench's lines no longer arrive on the child's stderr, so the daemon log loses them as a side effect of the stream. The pibot side keeps the stderr tail for the exit report and reads the journal file instead - that work belongs to the `pibot` store and is named here, not worked here.
- No tool is added, no refusal is added, and nothing an operator can do becomes narrower. pi offers extensions no log channel (docs/extensions.md carries `ctx.ui.notify` and `ctx.ui.setStatus` only, and `hasUI` is true in both TUI and RPC modes, so it cannot tell a console client from a bridge), which is why the file is the workbench's own step rather than a pi feature.

## Capabilities

### New Capabilities
- `workbench-journal`: what the workbench writes as its journal, where the journal stands, and that it never rides the stream a client draws with.

### Modified Capabilities
None.

## Impact

- units/workbench/index.ts - `defaultDeps` and the `Deps.log` contract.
- units/workbench/journal.js - new module holding the file sink and the line shape.
- units/workbench/journal-stands-in-a-file.test.mjs - new test, written red first.
- pibot (other store, later): internal/agent/pi/client.go `stderrSink`, internal/agent/pi/journal_switch.go, and the capability `machine-journal-reading`.
- The installed copy at ~/.pi/agent/packages/pi-workbench is refreshed by install-extension.sh, and the reader's live rules texts are untouched.
