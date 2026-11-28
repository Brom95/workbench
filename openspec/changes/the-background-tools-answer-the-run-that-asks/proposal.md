# The background asks answer the run that asks them, and a background script calls tools the way a script writes them

> Opened 2026-11-28 on the reader's word 'take the CLI-profiles change into work and test the new background tools on
it'. The testing found two faults in the tools themselves, measured in that same run.

## Why

The queue runs the work: four tasks were started in this session and every one of them ran and delivered its output
at the turn boundary. The asks themselves answer nothing. Measured 2026-11-28 in this session:

- `bg_start`, `bg_status` and `bg_take`, called from a codemode script, each answered the empty string - `bg_status`
  twice (with an argument object and without one), `bg_start` for a command that then ran and delivered its output.
- A probe over the three tool objects (`bun /tmp/probe-bg-shape.mjs`) printed `keys=["text","details"]
  hasContent=false` for each of them, while the same unit's `textResult("sample", {a:1})` printed
  `content=[{"type":"text","text":"sample"}]`. The three hand back a shape the harness has no text in, so the
  caller - the run that started the work, asked what is running, or reached for a finished result - reads nothing.
- A background script probing the tools the queue hands it (task `script-tool-shapes`, 2026-11-28) printed:
  `bash shape={"code":0,"stdout":"inner-probe\n","stderr":"",...}` - not the `{output, exit_code}` the session's own
  shell tool answers with; `write positional threw: Cannot read properties of undefined (reading 'slice')` and the
  same throw for an argument object; `read object="undefined"` where the positional read answered a 21-character
  string. A script written the way every other script of this project is written gets undefined out of the shell
  call and cannot write a file at all.

The consequence the reader can feel: a run cannot start background work and keep working, because it never learns
the task id, the bound it hit, or what finished - it only sees the delivery message, and only when the work ends.

## What Changes

- The three asks answer through `textResult`, the envelope every other tool of this unit answers in, so the id, the
  state, the bound, the memory figures and a refusal's reason reach the run that asked.
- The tools the queue hands a background script - the shell command, the file read, the file write - take the
  argument names a script writes and answer in the shapes the session's own tools answer in; `write` works.
- The three tools' descriptions say what a script's own call answers, so a run is not surprised by an empty answer.

### New Capabilities

None.

### Modified Capabilities

`background-work` - the requirement 'A run can start work that outlives the call that started it', copied whole, with
its scenario about the immediate answer and its scenario about the tools a background script reaches sharpened to
name the shape the answer and each call arrive in.

## Impact

`pi-workbench/units/workbench/background-work.js` (the three tool answers), `pi-workbench/units/workbench/index.ts`
(the tools the queue hands a script), `pi-workbench/units/workbench/background-work.test.mjs`. The extension the
running session loaded changes, so the run that lands it commits its work, writes its record, and restarts the
service and ends its own process.