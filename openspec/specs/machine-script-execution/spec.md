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

### Requirement: A shell step that names no stop time is given the machine's bound

The workbench SHALL put a stop time into a shell call that carries none - the value held in `WORKBENCH_SHELL_BOUND_SECONDS`, 120 seconds when the setting is absent - and SHALL leave a call that names its own stop time as it was. The bound applies to a shell step made directly and to one made from inside a script the run handed to the code tool.

#### Scenario: a forgotten bound is not an open wait
- **WHEN** a shell call arrives with no stop time
- **THEN** the call carries the machine's bound before it runs, and the journal names the call and the value put in

#### Scenario: a planned long step keeps its own plan
- **WHEN** a shell call names a stop time longer than the bound
- **THEN** the call keeps the value it named, and no bound is written over it

#### Scenario: a cut step says it was cut
- **WHEN** a bounded call reaches its bound
- **THEN** the answer the run receives says the step was stopped by the bound, and the journal carries the same fact

#### Scenario: the bound is one named setting
- **WHEN** the machine wants a different bound
- **THEN** `WORKBENCH_SHELL_BOUND_SECONDS` changes it for every shell step, and no second knob exists
