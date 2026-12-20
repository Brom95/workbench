# machine-script-execution Delta

## MODIFIED Requirements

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

#### Scenario: pi-stategate supplies the python tool

- **WHEN** pi-stategate and pi-workbench are installed together
- **THEN** the reported python tool is registered by pi-stategate, the workbench registers no second python tool, and the tool keeps the source, result and timeout contract above

### Requirement: A shell step that ran the work a ready-made tool answers is named that tool

The workbench SHALL, when a shell step ran work a row of this repository's tool catalog names, add one sentence to
that step's own answer naming a tool this process reports for that work, with the arguments a script writes for it -
a tool this unit registers and a tool another extension registers alike. The sentence SHALL be composed from that
catalog row and the reported tool surface rather than from a tool chosen inside the guard, and SHALL NOT refuse, undo
or re-run the step it travels with.

#### Scenario: A shell step runs the interpreter another tool wraps

- **WHEN** a shell step runs `python3` over a script the run wrote, and the process reports a tool for running python
- **THEN** the answer the run reads names that reported tool with the arguments a script writes for it, and the step's own
  output and exit stand as the step returned them

#### Scenario: A tool another extension registers is named the same way

- **WHEN** a shell step searches the text of files of a source kind while the process reports a code-pattern tool
  another extension registers
- **THEN** the sentence names that tool with the arguments its own declaration carries, in the same shape the
  sentence uses for a tool of this unit

#### Scenario: No reported tool answers the work the step did

- **WHEN** the process reports no tool for the work the step ran
- **THEN** the sentence names the finding answer, and no tool the session was not given

#### Scenario: A shell step runs python3 while pi-stategate reports the python tool

- **WHEN** a shell step runs `python3` and the process reports pi-stategate's python tool
- **THEN** the answer names that reported python tool with its `code` and `timeout` arguments, and the step's output and exit stand

#### Scenario: A shell step runs python3 with no python tool reported

- **WHEN** a shell step runs `python3` and the process reports no python tool
- **THEN** the answer names the finding answer, and the step's output and exit stand as they returned
