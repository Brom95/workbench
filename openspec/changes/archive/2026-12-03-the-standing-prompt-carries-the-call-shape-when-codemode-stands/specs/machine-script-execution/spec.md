## ADDED Requirements

### Requirement: The call-shape part of the standing text is composed on a measured script-call mode

The workbench SHALL compose the part naming the shape of a tool call written from a script only while it holds a reading of the session's own tool mode - the mode the host reports and the decision this extension makes from it - and SHALL NOT compose that part when no such reading exists, naming in its own log the reading it went on.

#### Scenario: The host answers nothing about its tool mode

- **WHEN** the composition runs and the mode the host reports is empty
- **THEN** the composed text carries the two marked rules blocks and no part naming the shape of a call from a script, and the machine log names the empty reading the composition went on

#### Scenario: The session writes its calls from a script

- **WHEN** the composition runs on the mode this extension measured as script-only
- **THEN** the composed text carries one part naming that shape, beside the two marked rules blocks

### Requirement: The composed call-shape part names the shape and no tool list

The part the standing text composes for a script-call session SHALL name the body a script is written in, the shape one tool call takes, what a refused or malformed call does to the script, what becomes of a call that never arrives, and the line a script states its own bounds in; it SHALL name no tool besides the file-reading call and the finding answer.

#### Scenario: The composed part names a third tool

- **WHEN** the part composed for a script-call session carries a tool name besides the file-reading call and the finding answer
- **THEN** the guard reading the composed text fails and names that tool

#### Scenario: A script body the part does not name

- **WHEN** the guard reads the composed part and finds no sentence naming the script body as the body of an async call, or finds a sentence promising a file system, a network, a timer or a Node API inside the script
- **THEN** the guard fails and names the sentence it could not find or the promise it found
