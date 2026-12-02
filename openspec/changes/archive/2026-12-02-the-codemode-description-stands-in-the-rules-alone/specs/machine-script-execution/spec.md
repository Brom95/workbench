## ADDED Requirements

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