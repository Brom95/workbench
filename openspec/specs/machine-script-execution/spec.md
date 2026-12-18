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

### Requirement: A shell step that found nothing hands the run the finding answer

The workbench SHALL, when a shell step ran and answered with nothing of its own while not succeeding, add one line
to that step's own answer naming the finding answer and the call a script writes for it. The line SHALL NOT restate
a pointer the same answer already carries, SHALL NOT refuse or undo the shell step it travels with, and SHALL NOT
follow a step that answered with a fact of its own.

#### Scenario: A search with no match sends the run to the finding answer

- **WHEN** a shell call over a file comes back with no output and an exit that is not zero
- **THEN** the answer the run reads carries one line naming the finding answer with the arguments a script writes
  for it, and the journal names the call it travelled with

#### Scenario: A step that succeeded quietly is left alone

- **WHEN** a shell call comes back with no output and an exit of zero
- **THEN** its answer is passed as it arrived, with no line added

#### Scenario: A pointer already named for the same call is not named twice

- **WHEN** a shell call that found nothing already carries the pointer to a ready-made tool for the same pattern
- **THEN** the answer carries one sentence, and that sentence names the finding answer when the pointer had no tool
  to name

### Requirement: A call refused for its argument shape is answered with the accepted shape

The machine SHALL answer a script call whose answer carries a tool call the machine refused for its arguments with
one line naming that tool's accepted argument names and its declared action words, read from the process's own
declaration. The line SHALL speak only where no tool work ran, and SHALL NOT restate what the answer already says.

#### Scenario: A call names an action the tool does not accept

- **WHEN** a script's answer carries a refusal naming the action words the tool accepts for the call the script wrote
- **THEN** the answer carries one added line naming that tool's accepted argument names and action words, and the
  run needs no second call to learn them

#### Scenario: A refusal quoted inside an answer that did work

- **WHEN** the answer belongs to a script that ran and faulted, or quotes a refusal inside a living answer
- **THEN** no line is added and the answer stands as it arrived

### Requirement: A tool name the process does not report is answered with the finding result

The machine SHALL answer a script call whose answer carries a tool name the process does not report with the finding
answer's own result for the name the run wrote - up to three tools that fit it, each with its arguments and its
description, or the plain statement that no tool fits and the work goes to `bash`, naming the tools that statement
weighed the request against. The added text SHALL NOT name a tool the finding answer did not name.

#### Scenario: A script reaches for a name that is not there

- **WHEN** a script's answer carries the text of a tool name the process does not report
- **THEN** the answer carries beside it the finding result for that name, naming up to three tools with their
  arguments and their descriptions or naming `bash`

#### Scenario: Nothing fits the name the run wrote

- **WHEN** the name the run wrote matches no tool the process reports
- **THEN** the added text says no tool fits and names `bash`, names the tools its finding answer weighed the name
  against, and guesses no near name

### Requirement: The call-shape part of the standing text is composed on a measured script-call mode

The workbench SHALL compose the part naming the shape of a tool call written from a script only while it holds a reading of the session's own tool mode - the mode the host reports and the decision this extension makes from it - and SHALL NOT compose that part when no such reading exists, naming in its own log the reading it went on.

#### Scenario: The host answers nothing about its tool mode

- **WHEN** the composition runs and the mode the host reports is empty
- **THEN** the composed text carries the two marked rules blocks and no part naming the shape of a call from a script, and the machine log names the empty reading the composition went on

#### Scenario: The session writes its calls from a script

- **WHEN** the composition runs on the mode this extension measured as script-only
- **THEN** the composed text carries one part naming that shape, beside the two marked rules blocks

### Requirement: The composed call-shape part names the shape and no tool list

The part composed for a script-call session SHALL name the script body, the shape one call takes, what a refused or malformed call and a call that never arrives do, and the bounds line; SHALL name the globals a script holds besides tool calls - the text and image outputs, the console block, the exit, the store/load pair - what a failed script leaves behind, and the memory bound; SHALL name no tool besides the file-reading call, the finding answer and the base calls.

#### Scenario: The composed part names a third tool

- **WHEN** the part composed for a script-call session carries a call span for a tool beyond the file-reading call, the finding answer and the base calls
- **THEN** the guard reading the composed text fails and names that tool

#### Scenario: The part leaves out a global or a bound

- **WHEN** the guard reads the composed part and finds no sentence naming the globals a script holds with the store/load pair, no sentence naming the output default and the cut a long output takes with the timeout as a hard deadline, no sentence naming what a failed script leaves behind, or no sentence naming the memory bound
- **THEN** the guard fails and names the sentence it could not find

#### Scenario: A script body the part does not name

- **WHEN** the guard reads the composed part and finds no sentence naming the script body as the body of an async call, or finds a sentence promising a file system, a network, a timer or a Node API inside the script
- **THEN** the guard fails and names the sentence it could not find or the promise it found

### Requirement: A shell step that ran the work a ready-made tool answers is named that tool

The workbench SHALL, when a shell step ran work a row of this repository's tool catalog names, add one sentence to
that step's own answer naming a tool this process reports for that work, with the arguments a script writes for it -
a tool this unit registers and a tool another extension registers alike. The sentence SHALL be composed from that
catalog row and the reported tool surface rather than from a tool chosen inside the guard, and SHALL NOT refuse, undo
or re-run the step it travels with.

#### Scenario: A shell step runs the interpreter another tool wraps

- **WHEN** a shell step runs `python3` over a script the run wrote, and this unit registers a tool for running python
- **THEN** the answer the run reads names that tool with the arguments a script writes for it, and the step's own
  output and exit stand as the step returned them

#### Scenario: A tool another extension registers is named the same way

- **WHEN** a shell step searches the text of files of a source kind while the process reports a code-pattern tool
  another extension registers
- **THEN** the sentence names that tool with the arguments its own declaration carries, in the same shape the
  sentence uses for a tool of this unit

#### Scenario: No reported tool answers the work the step did

- **WHEN** the process reports no tool for the work the step ran
- **THEN** the sentence names the finding answer, and no tool the session was not given

### Requirement: The writing calls of one script over one file are settled in the order the script writes them

A script that writes one file through more than one writing call SHALL have those calls settled in the order it
writes them: every call is checked against the file the calls before it left. A call whose anchor an earlier call
of that script consumed SHALL be refused whole, naming its anchor and the read that would have prevented it, and
the file SHALL stand as the earlier call left it.

#### Scenario: Two writing calls of one script reach one file together

- **WHEN** a script sends two writing calls over one file at the same moment and the second call's anchor stands inside the region the first call replaces
- **THEN** the second call is refused whole, its anchor is named, and the file stands as the first call left it

#### Scenario: The calls of one script arrive one after another

- **WHEN** a script writes one file through several writing calls in sequence
- **THEN** every call is checked against the file the calls before it left, and the order costs the script nothing
