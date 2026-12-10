# thought-loop-guard Specification

## Purpose

The workbench's watch over the model's own generation for the failure where the model re-emits the same thought instead of converging. It says what counts as a loop in the generated text, what the cut and the restart do, and the budget that bounds the guard itself.

## Requirements

### Requirement: A repeated thought inside one generation is detected

The guard SHALL watch the assistant message while it streams - its text and thinking content - and SHALL detect a loop when the trailing text repeats one unit contiguously, exact, past the unit bound its settings name. The repetition of tool calls stands outside the guard's watch.

#### Scenario: The same paragraph re-emitted

- **WHEN** the assistant message streams a trailing block that repeats the same characters contiguously, at least two copies of a unit past the bound
- **THEN** the guard answers that the generation looped

#### Scenario: Varied prose does not fire

- **WHEN** the assistant message streams text that carries new material throughout - prose, code, lists - with no contiguous exact repetition of a unit
- **THEN** the guard answers nothing and the generation runs on

#### Scenario: A repeated tool call is not the guard's

- **WHEN** the model issues the same tool call with the same arguments again
- **THEN** the guard does not act, because its watch stands over the generated text only

### Requirement: A detected loop cuts the generation

The guard SHALL cut the generation at the moment of detection, so the repeated text does not run to its end, and SHALL NOT wait for the message to finish or rewrite its text mid-stream.

#### Scenario: The cut lands mid-stream

- **WHEN** the guard detects a loop while the assistant message is still streaming
- **THEN** the generation is cut before the message completes, and the run ends as aborted

### Requirement: The cut generation restarts with words saying the model looped

After a cut, the guard SHALL send the model words saying its generation was cut because the model repeated the same thought, SHALL name what to do instead, and SHALL start the run again so the work continues.

#### Scenario: The restart names the loop

- **WHEN** a generation was cut by the guard and its restart budget stands
- **THEN** the model receives words saying it looped, the run starts again, and the model carries the work on in a new way

### Requirement: The guard's restarts are bounded per user turn

The guard SHALL bound the cuts and restarts it makes for one user turn. When the budget is spent and the model loops again, it SHALL stop cutting and restarting and SHALL tell the reader, leaving the run to the reader's word.

#### Scenario: The budget spent

- **WHEN** the model loops again in the same user turn after the guard's restarts are spent
- **THEN** the guard cuts nothing and restarts nothing, and the reader is told that the model looped again
