# machine-script-execution Specification

## Purpose
Runs a script of the machine through a call shaped like the shell call, so the quoting, the escaping layer and the temporary file a here-document costs are not paid again by every run that wants python. It covers the shape of the answer - source in, stdout, stderr and an exit code back, the interpreter named rather than guessed, a timeout bounding the process, an oversized answer kept whole in a file the answer names - and what the call refuses when the machine has no interpreter.

## Requirements

### Requirement: A script of the machine is run by a tool shaped like the shell tool

The machine MUST offer one call that runs python the way its shell call runs a command: the source travels as the
call's own value, the answer carries stdout, stderr and the exit code, the interpreter that ran is named, one process
serves one call, a timeout bounds it, and an answer over the stated bound is kept whole in a file the answer names.
The call MUST name the interpreter it looked for when the machine has none, rather than guessing at one.

#### Scenario: A run wants python

- **WHEN** a run has python source to run and no shell work to do around it
- **THEN** one call takes the source as its own value and answers stdout, stderr and the exit code with the
  interpreter and its version named, and no here-document, quoting layer or temporary file is involved

#### Scenario: The machine has no interpreter

- **WHEN** the machine answers no version for the interpreter names the call knows
- **THEN** the call refuses, naming the names it asked, and no process is started and no guess is made
