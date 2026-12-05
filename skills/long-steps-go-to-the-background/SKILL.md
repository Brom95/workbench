---
name: long-steps-go-to-the-background
disable-model-invocation: true
description: A step that needs more time than one turn answers goes into a background run of the session's own, and the run keeps working while it goes. Use when a gate, a measure over many records, a build, or a test suite that takes minutes stands in front of the work.
---

# A long task goes into a background run, and the run keeps working while it goes

## When this skill applies

A step in front of the run needs more time than one turn answers - a gate, a measure over many records, a build,
a test suite that takes minutes - or a step already ran past the machine's bound, which is what carries this body.

## What following it consists of

The run starts the step with `bg_start`, goes on with the other work it has, weighs how the task stands with
`bg_status`, and takes its result with `bg_take` when it lands. It does not sit polling - `bg_status` is asked
when the answer is needed, not in a loop - and it does not split the step into turns it waits for. A step kept in the foreground carries the time it expects and a bound to stop at; a step that could
outlive that bound is background work, not a wait in front of the reader.

## The size of a run's own context is not a limit on the work

A run of this machine is not stopped by the size of its own context. The row in hand is worked to its measurement,
and the record of the run - what was read, what was measured, what the reader said - travels through a compaction
into the next stretch of the same work. A step is put in the background because of the time it needs, not because
the work is assumed to be short.

## Where this skill ends

When the step's result has been taken with `bg_take` and used, or when the step is no longer needed - in which
case `bg_stop` cancels it, and it is not left running. A long step that finished in the foreground while other work waited is a failure of
this skill, not a success with poor timing.
