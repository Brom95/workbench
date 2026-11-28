# Design

Six decisions, each naming what it rejected. Two of them wait on a measurement the first row takes.

## 1. A background task is a codemode script or a single command

The reader's tap of 2026-11-28 named the batch shape - a whole codemode script, a piece of work made of several tool
calls - and the same day he added the other half: «Отдельные команды тоже можно запускать». So the queue holds two
kinds. A **script task** runs through the harness's own codemode tool and reaches the same tools with the same
guards (decision 5). A **command task** runs as a child process this session started, and its output is kept where
the task says so a run can read it later - the shape upstream agents use with a background flag and an output file.
Rejected: a shell-only background - it cannot carry a batch of calls, which is what a run of this machine actually
issues. Rejected too: backgrounding individual *tool* calls - the harness already runs sibling tool calls in
parallel (docs/extensions.md line 2305), so that half exists.
## 2. The queue lives in the extension, not in the script

`docs/codemode.md` line 18: "Calls still running when the script ends are cancelled, and unawaited promises are
discarded", and the sandbox has no file system, no network and no timers. So no script can hold a queue.
`docs/extensions.md` lines 254 and 256: an extension starts its background resources at `session_start` and closes
them in an idempotent `session_shutdown` - which is where the queue, its slot accounting and its child processes
live.

## 3. Delivery reaches the agent whether it is working or idle, and it can also be asked for

The reader's word of 2026-11-28: «хорошо бы давать уведомление даже работающему агенту». Three ways, and the harness
names each of them:

- **A run in flight** is met at its turn boundary: `pi.sendMessage(message, { deliverAs: "steer" })` queues the
  message while streaming and delivers it after the current assistant turn's tool calls, before the next model call
  (docs/extensions.md line 1645) - the notice lands inside the run without cutting a call that is already going.
- **A run that is idle** is started by the message: `triggerTurn: true` (line 619), armed at `agent_settled` - line
  336 names it the final-idle signal and warns that `agent_end` is not one.
- **A run that wants the results now** asks: `bg_status` (what is running, with the bound and the figures read) and
  `bg_take` (take the finished ones); `bg_start` is the ask that started the task in the first place.

`deliverAs: "followUp"` (line 1646, delivered only when the agent has no more tool calls) stays as the fallback for a
notice that must not land mid-task. Rejected: notifications alone - a run mid-task would have no way to take a result
it needs at that moment, and it would start polling, which is the pattern this change exists to replace.
## 4. The bound is a slot count with a pressure ceiling, and the numbers are said

Measured on this machine 2026-11-28: 16 cores, `/proc/pressure/cpu` answering `some avg10=0.09` and
`/proc/pressure/memory` answering `some avg10=0.00`, kernel 7.0.0, and 8.1 GiB of the 62 GiB available. Memory, not
CPU, is what is tight here. The queue holds at most three tasks running at once (BACKGROUND_LIMIT in
units/workbench/index.ts), and a new task is refused while memory pressure is past a stated floor - the refusal
names the figures it read. Load average is not used as the bound: pressure measures time actually lost, load counts
a queue. Rejected: an unbounded queue, and a bound read from the machine's registry of stores or any other file
outside the session.

The floor was set by measuring, twice. The first draft stood at 0.8, and the probe
(units/workbench/probe-background-runners.mjs) then refused every task it was given:

> bg_start: refused: the machine is under the floor it stands on - memory pressure 0.8823 read at
> 2026-11-28T08:30:40.358Z over the floor of 0.8, available memory 7888326656 bytes

`/proc/meminfo` on this machine with nothing of mine running answers pressure 0.888 - 7481962496 available of
67011211264 total bytes - so a floor of 0.8 refuses a machine at rest. The shipped floor is 0.95
(BACKGROUND_PRESSURE_FLOOR in units/workbench/index.ts), measured against that reading rather than guessed.

## 5. The queue runs in the extension's own process, measured 2026-11-28

Row 1.1 measured it (`units/workbench/probe-background-call-survival.mjs`, run with bun, plus a probe run through the
session's own codemode tool). Three answers, all printed:

- **A call started inside a codemode script dies with that script.** The script answered at 0ms without awaiting
  a nested `bash` call that would have written a file 4s later; the file was never written (`ls: cannot access
  '/tmp/bg-probe/nested.outcome': No such file or directory`). The harness says the same thing in
  docs/codemode.md line 18 - `Calls still running when the script ends are cancelled`. So a queued script is
  *not* run through the session's codemode tool, and a queue cannot be pumped from inside a script.
- **A child process outlives its starter and its starter's process.** With the child un-referenced the parent
  answered at 2ms and exited; the child's file arrived (`supervisor: outcome file exists, content:
  child-wrote-this`). Left referenced, the same: answered at 1ms, outcome present. This is what a background
  command rests on.
- **A started piece of work in the extension's own process completes while that process lives**: the in-process
  line answered at 0ms and its started call reported at 1503ms. The extension's process outlives a run
  (docs/extensions.md line 2502: `session.shutdown` is not a process exit), so the queue itself is allowed to
  hold running work.

The shape that ships: the queue lives in the extension's own process. A **command** task is a child process
the queue starts and whose output file the task names. A **script** task is run by the queue in that process
too - the script body runs under bun with the tool implementations the queue owns (the workbench's own
`openspec_*` calls and a small set of process and file calls), which is what its `tools.<name>` calls reach.
The driver tool named in the earlier draft is kept only as the pump for a script whose work must reach a tool
the queue does not own: it runs those calls at the `agent_settled` boundary and reports them back, so no
queued call is ever left inside a codemode script. Rejected: a queued script handed to the session's codemode
tool (measured cancelled above); spawning a second pi session for the background work - a second session
carries its own cost, its own guards and no share of this session's state.
## 6. A session that ends kills what it started

`session_shutdown` kills every child the queue still holds, once and idempotently, and the answer a later run gets
says the task was ended by the session rather than inventing a result. Rejected: leaving a child running - it would
outlive the session that made it and nobody would be told.
