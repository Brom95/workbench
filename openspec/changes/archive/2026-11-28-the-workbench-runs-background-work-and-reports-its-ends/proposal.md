# Background work the agent starts and is told about when it ends

> Queued 2026-11-28 on the reader's list of standing ideas. Explored the same day; no row is written yet.

## Why

A run spends its wall time waiting: today it issues a tool call and sits until that call answers, and a second
piece of work that could have gone on meanwhile cannot start, because nothing carries a finished task back to the
run. The reader named this as a philosophy of work, not a convenience: use the machine's time and resources, run
several things at once within what the machine can carry, and let the run be told when something it started has
ended.

## What the explore read

- `docs/codemode.md` line 3: "a script can run calls in parallel and filter large results before the model sees
  them"; line 48: `Promise.allSettled()` keeps the results of the calls that succeed. Measured in this session's
  own runs: batches of seven parallel tool calls completed inside one script. So the "start several, wait for all
  or for the first" half already exists **inside one script**.
- The same file, line 18: "Calls still running when the script ends are cancelled, and unawaited promises are
  discarded." A codemode script cannot carry work past its own end - the background half cannot live in the script.
- `docs/extensions.md` line 254 and 256: an extension must not start background resources from its factory; it
  starts them at `session_start` and closes them in an idempotent `session_shutdown`. Line 1369 shows
  `ctx.sendUserMessage(...)`; line 619 shows `pi.sendMessage(..., { triggerTurn: true })` starting a run while the
  agent is idle - which is the delivery channel a finished task needs. Line 336: `agent_settled` is the final-idle
  signal, not `agent_end`.
- Precedent, measured in the pibot archive: `2026-11-06-withdrawn-background-work-visibility` records that
  `npm:pi-background-tasks` existed with the tools `bg_run`, `bg_status`, `bg_tasks`, and was withdrawn that
  morning on the reader's word ("Background tasks теперь вообще не актуально"), its rows archived open and unticked
  after 0 mentions of those tools in the daemon's journal. This change re-raises that work on his new word, and its
  design starts from what that change already shaped rather than from a blank sheet.
- `pidusage` sits in the machine's installed dependency tree (`~/.pi/agent/npm/node_modules/pidusage`), so per-task
  CPU and memory accounting needs no new dependency.
- Outside fact, searched 2026-11-28 with the harness web search ("GNU Parallel sem --load limit concurrency load
  average background jobs"): the returned pages name `xargs -P` and GNU Parallel as the standard ways to bound the
  number of concurrent jobs; the search did not reach the GNU Parallel manual or a load-threshold statement, so the
  bound's exact reading (a slot count, a load-average ceiling, or both) is left to design.md rather than claimed here.

### The explore read continued on 2026-11-28, after the reader asked what about this extension and named the
full pipeline - research first, with clarifying questions

- Two decisions came from him through the dialog: **a background task is one whole codemode script** (a batch of
  calls, not a single command), and **delivery is both ways** - a finished script reaches an idle run by itself, and
  a busy run can ask for what is ready.
- The harness already runs sibling tool calls in parallel (measured in `docs/extensions.md` line 2305: "Tool calls
  from one assistant message run in parallel", with the ordering warnings at lines 979 and 1044). What is missing is
  work that outlives the message that started it.
- `docs/extensions.md` line 2792: "A tool can run other tools with `ctx.executeTool(name, args, { signal, onUpdate
  })`", and line 2760: a tool's `exposure` decides whether other tools may call it. Whether such a call survives the
  tool that started it answering early is not written in any local file - row 1.1 measures it.
- Measured on this machine 2026-11-28: `uname -r` 7.0.0-38-generic, `nproc` 16, `/proc/pressure/cpu` answering
  `some avg10=0.09 avg60=0.09 avg300=0.02`, `/proc/pressure/memory` answering `some avg10=0.00`, and `free -h`
  answering 8.1 GiB available of 62 GiB with 54 GiB in use. The pressure files exist here, and memory is what is
  tight.
- Searched 2026-11-28 (the harness web search, engine results quoted, nothing invented): upstream agents run this
  pattern as a flag on the shell tool - `run_in_background: true` with an output file the agent reads later, and
  `task_output` reading it by byte offset (code.minimax.io MCode notes 04; omniscio.com guide to Claude Code
  background tasks: list, watch, kill, and a time limit). The same search surfaced the defect class to avoid: a
  background task whose completion notice still says "running" after it finished or was killed
  (anthropics/claude-code issue 14049). A second search named the bound to use instead of load average: Pressure
  Stall Information, `/proc/pressure` with `some`/`full` and `avg10/60/300`, in the kernel since 4.20.

## What Changes

- The workbench ships an extension that owns a queue of background tasks: start one, ask what is running, and take a
  finished result - none of it blocking the run that started it.
- A finished task arrives to the agent by itself, as a message that starts a run when the agent is idle, so the run
  never has to poll for it.
- Concurrency is bounded by what the machine is carrying, with the bound stated where a task is accepted or refused.
- The declaration of each new tool says the same thing to the run that reads it: a started task answers with an id,
  not with its result, and the result comes to the run or waits to be taken.

## Capabilities

- **New Capabilities**: `background-work` - starting work that outlives the call that started it, being told when it
  ends, and the bound the machine holds while several things run.
- **Modified Capabilities**: none. `agent-instruction-voice` was named here at propose time and the shipped change
  does not modify it: what tells a run it need not wait for every call is the description and snippet of each new
  tool, which reach the agent through the tool surface `tool-surface-discovery` guards, and no requirement of
  `agent-instruction-voice` was copied whole and changed.

## Impact

- New unit under `pi-workbench/units/`, its own tests beside it, the manifest's tool list, and the installer's file
  record.
- The extension starts its queue at `session_start` and closes it at `session_shutdown`; a session that ends leaves
  no orphan process.
- The withdrawn `pi-background-tasks` is not reinstated: this is the workbench's own unit, so it is reviewed under
  the workbench's tool rules and guarded by tests in this store.
