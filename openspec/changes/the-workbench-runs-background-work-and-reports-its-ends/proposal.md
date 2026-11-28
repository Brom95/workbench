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

## What Changes

- The workbench ships an extension that owns a queue of background tasks: start one, ask what is running, and take a
  finished result - none of it blocking the run that started it.
- A finished task arrives to the agent by itself, as a message that starts a run when the agent is idle, so the run
  never has to poll for it.
- Concurrency is bounded by what the machine is carrying, with the bound stated where a task is accepted or refused.
- The instruction the agent reads names the philosophy: a call does not have to be waited for; the run can work on
  something else and be told when the result is there.

## Capabilities

- **New Capabilities**: `background-work` - starting work that outlives the call that started it, being told when it
  ends, and the bound the machine holds while several things run.
- **Modified Capabilities**: `agent-instruction-voice` (the standing text the agent is handed has to say a run need
  not wait for every call) - decided at propose time, after the requirement is read whole with `openspec show`.

## Impact

- New unit under `pi-workbench/units/`, its own tests beside it, the manifest's tool list, and the installer's file
  record.
- The extension starts its queue at `session_start` and closes it at `session_shutdown`; a session that ends leaves
  no orphan process.
- The withdrawn `pi-background-tasks` is not reinstated: this is the workbench's own unit, so it is reviewed under
  the workbench's tool rules and guarded by tests in this store.
