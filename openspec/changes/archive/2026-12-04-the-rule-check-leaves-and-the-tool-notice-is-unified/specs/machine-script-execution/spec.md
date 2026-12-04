## ADDED Requirements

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
