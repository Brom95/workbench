# Design

## Where the journal stands

One file per day under the agent home the machine already owns: `<agentHome>/journal/workbench-<YYYY-MM-DD>.log`,
the agent home being the same one `agentHomeOf` resolves for the two rules texts (PI_CODING_AGENT_DIR, default
~/.pi/agent). The agent home was chosen over XDG_DATA_HOME because that home is already where a reader of this
machine looks: `RULES.md`, `MACHINE_RULES.md`, `sessions/`, `settings.json` all stand there, and the pibot side
reads the machine through `pibot-state.json` in the same directory. A line is appended the moment it is produced,
with the act's own name and the identifiers that act carries, prefixed by the UTC moment.

## What the explore read

- pi gives extensions no log channel. `docs/extensions.md` carries `ctx.ui.notify` and `ctx.ui.setStatus` for
  one-way UI text, and `hasUI` (line 1177) answers true in TUI *and* RPC modes - it cannot tell a console client
  from a bridge, so a "be quiet in the console" switch cannot be built on it.
- The console client draws on stderr. `dist/core/output-guard.js` `takeOverStdout` rebinds `process.stdout.write`
  to the raw stderr writer, which is why a `console.error` line lands inside the drawn area rather than beside it.
- The bridge treats the stream as its journal on purpose: `internal/agent/pi/client.go:184-193` - every line to the
  daemon log as it arrives, last 4 KiB kept for the message that reports the process gone, and the comment names
  what came before: a buffer nothing read, so the extension's one-line messages were discarded.
- The rules reminder already reaches the run twice without the tool-result channel: the closing `rules_check`
  section of the composed prompt (182 characters, measured as the last section of a run's system message) and the
  targeted step reminder (`stepReminderOf`, index.ts:2303 and 2395-2399).

## Options the explore left

- **Journal to a file under the agent home** - taken. It works in every client, survives a process that never
  exits, and turns the journal into something greppable by tool call id.
- **Stay on stderr and be quiet when pi is drawing a TUI** - rejected. It rests on pi's internal
  `isStdoutTakenOver` and on this build of pi 1.8.0; a stranger's install cannot reproduce it, and it would make
  the journal depend on which client happened to be open.
- **Send journal text through `ctx.ui.notify`** - rejected. A notify is a message to the reader, and the bridge
  already turns every notify into a report block (`internal/agent/pi/showonly.go`, `case "notify"`): this would
  multiply the noise the reader is complaining about.
- **Filter on the bridge side instead** - rejected. The console client has no filter to hold, so the noise stays
  exactly where the reader sees it.

## What this change does not do

The bridge's own reading of the machine is left to its store. `pibot` keeps the stderr tail for the exit report
(pi's own loader complaints still travel there) and gains the journal file as the source of the workbench's lines;
that is a change in the `pibot` store, named here and not worked here.
