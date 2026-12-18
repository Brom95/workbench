# machine-script-execution

## MODIFIED Requirements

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
