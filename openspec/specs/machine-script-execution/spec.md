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

### Requirement: A script call that never started is answered with the shape that broke

The machine SHALL answer a script call that never parsed with one line beside the parser's own text, naming the
shape that broke and the cheaper way to hand the same text over. The line is added at the result boundary and
speaks only where no work ran: a script that ran and faulted, a call that answered, and a parser message quoted
inside a living answer are left exactly as they arrived.

#### Scenario: A script that never parsed is answered with the shape and the cheaper form

- **WHEN** a script call comes back carrying the wrapper's own failure prefix and a parser's complaint
- **THEN** the answer carries the parser's text and one line added by the workbench naming the shape that broke the script and the way to hand the text over that cannot break it
- **AND** the journal names the call it advised

#### Scenario: A script that ran, faulted, or answered is left alone

- **WHEN** a script call comes back having run - a runtime fault, a refused argument, or an answer - or a parser message travels inside an answer that ran
- **THEN** the answer is passed as it arrived, with no line added

### Requirement: A writing call is checked whole before any part of it is applied

The system SHALL check every replacement a writing call carries against the target file before any of them is
applied: an anchor that is absent, appears more than once, or overlaps another replacement in the same call refuses
the whole call. The refusal SHALL name the anchor that failed and the read that would have prevented it, and SHALL
leave the file unchanged.

#### Scenario: One bad anchor does not change the file

- **WHEN** a writing call carries replacements whose anchors are all present and unique except one that matches twice
- **THEN** the file stands exactly as it was, and the answer names the anchor that matched twice

#### Scenario: A call whose anchors are sound is applied whole

- **WHEN** every anchor in a writing call is present once and no two replacements touch the same text
- **THEN** all of them are applied in that call and the file reflects all of them

### Requirement: The bound a step carries is named where the step is planned

The text a run is handed at its start SHALL name the stop time the machine gives a step that names none, read from
the machine's own setting, and SHALL say what a step that reached that stop time answers as and what the run does
with such a step. No stop time is invented in the text that the machine does not already apply.

#### Scenario: The bound is quoted from the setting

- **WHEN** the text handed to a run is read against the machine's setting for the stop time of a step
- **THEN** the same number stands in both, and the text says a step the stop time cut answers as a cut step

#### Scenario: A long step is sent away rather than held

- **WHEN** the text names a step known to outlive the bound
- **THEN** it names the background run as the shape for that step rather than a larger bound
