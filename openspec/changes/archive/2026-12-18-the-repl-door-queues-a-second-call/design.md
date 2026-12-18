# Design

## The queue

One FIFO chain in the runtime: execute() validates and assigns the cell id as it stands, then chains the cell's
start onto the runtime's queue tail; the tail swallows both answers so one failed cell never breaks the chain. The
busy branch - the refusal at node-repl.ts - leaves with the queue: with the chain in place it stands unreachable,
and a removed behaviour takes its branch with it.

## What the queue does not change

- **The timeout's reach.** The timeout clock is armed inside the cell's start, as it stands: a queued call is cut
  for its own execution and never for the wait before it. The wait itself is bounded by the running cell's own
  timeout, which interrupts it and lets the queue move.
- **The reset paths.** A memory reset or an abort kills the child through the active cell's finish; the queue's
  next start reads the closed or missing child through _ensureChild and stands a fresh REPL, the notice naming the
  reset as it names it today.
- **close().** The arrival reading (this.closed rejects) stands; a call already queued when the runtime closes
  meets the closed reading in _ensureChild when its start comes up and answers the closed-runtime error.

## The one sentence

The repl variant of the door description names the queueing where the session's serial nature is already taught -
beside "the REPL stands between the calls of the session" - in one sentence: the calls of one turn run one after
the other in the same REPL and the second sees what the first left. The built-in variant carries no such sentence:
the built-in door's calls are stateless and never meet a running cell.

## The measurement

The test drives two execute() calls through the real child without awaiting between them - the shape the model
reaches for. The first defines a value, the second reads it: the second's answer carrying the first's value is
both the ordering and the shared state in one measurement, and the absence of the refusal and of isError on either
answer is the removal.