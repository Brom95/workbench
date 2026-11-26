# Design

## Decision 1. The door stands in the workbench unit, not in a unit of its own

The proposal's Impact said "a new extension unit of its own". What a unit of its own costs here was measured before
writing it: a second activate() path in the same package, a second registration surface in
`units/workbench/workbench.wiring.test.mjs` and `surface-declared-units.test.mjs`, a second copy of
`unit-support-core.js`, and a second door-text budget to keep, for one tool. The workbench unit is described as the
doors that answer without a bridge of a particular project, which is exactly what this door is, and it already holds
the mode rule that makes a door deferred in a codemode-only session, the catalog the notice prints, and the runner
that starts a program of the machine. The door is registered there, and this decision records the difference from the
proposal rather than hiding it.

## Decision 2. The code travels as its own argument, so there is no quoting layer to get wrong

`runProgram([interpreter, "-c", code], timeoutMs)` hands the source to the interpreter as one argv entry: no shell
parses it, so the escape damage the mode rule 6 exists to prevent cannot happen on this route. Rejected: a temp file
per call (a file to clean up, and a second failure mode) and stdin (the machine's `runProgram` takes no input).

## Decision 3. The answer is the shell door's answer, with the interpreter named

stdout, stderr, the exit code, a timeout that defaults to 30s and is capped at 300s, and an oversized answer written
to a file the answer names. The door names the interpreter it ran - measured on this machine: `/usr/bin/python3`,
Python 3.12.3 - and when no interpreter is on PATH it refuses, naming what it looked for, rather than guessing at a
`python`.

## Decision 4. Where the rule lives

Machine rule 7 puts knowledge of how a run behaves in the project's AGENTS.md or in the rules the workbench composes.
A rule about how python reaches this machine applies to every session on the machine, including ones working in
another repository, so it goes into the workbench's standing machine rules block, where `standingMachineRules()`
composes it into every run, and its test reads the composed text.

## Decision 5. What the two python files in the tree become

`measure/steer-boundary-wait.py` and `measure/wrapper-call-scan.py` stay where they are: they are measures a person
runs, not callers the door has to absorb. The proposal named them under `tools/agent-measure/`, which this checkout
no longer holds - measured: `find` over the tree answers those two files under `pi-workbench/measure/` and nothing at
that path. What changes is how a run reaches python from now on, which is what the rule in Decision 4 says.
