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
  `bg_wait` (take the finished ones).

`deliverAs: "followUp"` (line 1646, delivered only when the agent has no more tool calls) stays as the fallback for a
notice that must not land mid-task. Rejected: notifications alone - a run mid-task would have no way to take a result
it needs at that moment, and it would start polling, which is the pattern this change exists to replace.
## 4. The bound is a slot count with a pressure ceiling, and the numbers are said

Measured on this machine 2026-11-28: 16 cores, `/proc/pressure/cpu` answering `some avg10=0.09` and
`/proc/pressure/memory` answering `some avg10=0.00`, kernel 7.0.0, and 8.1 GiB of the 62 GiB available. Memory, not
CPU, is what is tight here. The queue holds at most four scripts running at once, and a new task is refused while
memory pressure or available memory is past a stated floor - the refusal names the figures it read. Load average is
not used as the bound: pressure measures time actually lost, load counts a queue. Rejected: an unbounded queue, and
a bound read from the machine's registry of stores or any other file outside the session.

## 5. Two ways to run a queued script, and a measurement picks one

The honest unknown: can an extension keep a call to another tool alive after its own tool call has returned?
`ctx.executeTool(name, args, { signal, onUpdate })` is documented for a tool that orchestrates other tools
(docs/extensions.md line 2792), and the harness marks tools `callable` from other tools (line 2760), but nothing
here says what happens to such a call when the tool that started it answers early. Row 1 measures it and writes the
answer down. If a detached call survives, the queue runs it directly. If it does not, the extension ships the
fallback: a driver tool the idle run is told to call, which pumps the queue with `Promise.allSettled` over
`ctx.executeTool` and returns the finished outputs in one answer. Rejected: spawning a second pi process for the
background work - a second session carries its own cost, its own guards and no share of this session's state.

## 6. A session that ends kills what it started

`session_shutdown` kills every child the queue still holds, once and idempotently, and the answer a later run gets
says the task was ended by the session rather than inventing a result. Rejected: leaving a child running - it would
outlive the session that made it and nobody would be told.
