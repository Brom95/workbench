---
name: openspec-row-evidence
disable-model-invocation: true
description: What a task row is and what the evidence that closes it must contain - red first where the outcome is
  known, measurement rather than drill, and the deletion read back as gone when the row removes a thing. Use when
  a row of a change is written, worked or closed.
license: MIT
---

# What a row and the evidence that closes it owe

## When this skill applies

A row of a change is being written, worked, or closed with its evidence.

## What following it consists of

- **The test goes red first where the outcome is already known, and the evidence names that red.** Red-first
  belongs to two cases: the run is searching for or fixing a bug, or the design is settled - its architecture
  and the signatures it means to write are decided. There the test is written, run, read failing for the reason
  the row's own test expects, and worked until it turns green. Where a shape is still being designed, the run
  builds the thing properly and writes its tests with it, and the row says why the code came first. A test
  written after the code agrees with whatever the code happens to do: it cannot say what it would have caught.
  The note under a closed row quotes the failure the test printed first - the assertion that did not hold, the
  compile error, the missing symbol - before it quotes the count that closed the row. Where the row's
  measurement is not a test (a count from a file, a log line the machine already printed, a document), the
  row's evidence names that and the note quotes the number instead.
- **A row that removes a thing is closed by the deletion measured.** The guard that pinned the removed thing
  goes with it, the suite answers 0 fail, and the file or the composed text is read back as gone. No test is
  written to assert that a file, a line or a pointer is no longer there: a test states a behaviour the machine
  must keep, and an absence is closed by the measurement taken in the shell.
- A row is one labelled line: its number and its own sentence, nothing attached under it while it is open.
  What closes it is the evidence written under it - something measured after the work: a test file and the case
  inside it, a command and the number it printed, a commit, a line quoted from a log. "Works", "is tested",
  "handled" are not evidence; a tick with nothing written under it is a row that is not closed. How the line is
  written so that it fails rather than merely points is `openspec-artifact-writing`'s rule, not this file's.
- Bounds a test must outrun arrive as arguments; the layer under the test is faked. A test never waits on a
  wall clock, and where a project names its own seams, those seams are the test's.
- Evidence never routes the measurement through the reader's hands. "Press the stop control mid-run and quote
  the journal", "switch the setting twice and watch a run" are drills, not evidence: they prove a claim once,
  to one person, on one morning, and nothing keeps it true afterwards. If a stand-in transport and a clock the
  test moves can produce the fact, the row is a test - take the press through the callback the control arrives
  as, not by writing the setting behind the bridge's back, so the row still proves the control. The rows that
  stay with the machine are the ones only the installed machine answers: which commit the running binary
  carries, what its journal said. Reading what the machine already printed is measurement.
- The agent does not drive the installed daemon to prove a row. The reader's standing word: instead of live
  runs, well-written unit tests - and if something turns out wrong on the machine, he opens a change with the
  bug himself. So a live run is never a step of a plan, and a row whose only proof would be one is written as a
  test instead. Driving the daemon to produce a journal line is a live run; it is his road, not the agent's.
- The evidence under a closed row is the measurement in the words you would quote in the report: the test named
  and its result, the command and its number, the commit. A tick with a vague evidence is a row that is not
  closed.
- An investigation of an existing failure (a log, a process, a session file) is a step before the edit, not the
  thing that closes a row.

## Where this skill ends

It ends when the row is ticked with `openspec_close` and the evidence under it names what was measured. The
count of open rows belongs to `openspec_work` and `openspec_read`, not to this file.
