# repl-door Specification

## Purpose

The repl mode of the codemode block and the door it hands a session: one tool named `codemode` running the script
in a persistent REPL, with the state and the bounds that door stands on. The requirements below stand the mode in
the settings, the isolated child the REPL keeps its state in, the door's description the standing text carries,
and the workbench readings that report the session's mode from it.

## Requirements

### Requirement: The workbench's readings recognize the repl mode

The mode detection and the journal hooks SHALL read `repl` and report the session's mode from it, and the journal
record and the bound notice SHALL keep working for calls under the door, which answers under the tool name
`codemode`. The mode notice, the parse-failure advice and the init check's verdict on the codemode block stand in
pi-stategate.

#### Scenario: The init check reads a repl session

- **WHEN** the init check runs on a session whose settings name `repl`
- **THEN** the check reports the workbench's own stand-up and names no verdict on the codemode settings block

#### Scenario: A script under the new door never parses

- **WHEN** a call under the repl door comes back carrying the failure shape and a parser's complaint
- **THEN** the journal names the call it records, and the advice line the answer carries stands in pi-stategate

#### Scenario: A call under the door is recorded by the journal

- **WHEN** a cell makes a tool call under the door and the step runs into the machine's bound
- **THEN** the journal names the call and the answer the run reads says the step was stopped by the bound
