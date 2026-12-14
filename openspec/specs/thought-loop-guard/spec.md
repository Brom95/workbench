# thought-loop-guard Specification

## Purpose

The workbench's watch over the model's own generation for the failure where the model re-emits the same thought instead of converging. It says what counts as a loop in the generated text, what the stall scan over the configured phrase list watches beside it, what the model's own declarations of a stall cut beside them, what the cut and the restart do, and the budget that bounds the guard itself.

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

After a cut, the guard SHALL send the model words saying its generation was cut because the model repeated the same thought, SHALL demand an answer or an exit from the loop - the model gives an answer to the reader, or it leaves the loop by a named act: a different approach, a named blocker, or a finished answer - and SHALL start the run again so the work continues. The demand stands for every kind of detection: tail, filler and declaration.

#### Scenario: The restart names the loop

- **WHEN** a generation was cut by the guard and its restart budget stands
- **THEN** the model receives words saying it looped, the words demand an answer to the reader or an exit from the loop, the run starts again, and the model carries the work on with an answer or with an exit

#### Scenario: The declaration restart demands the act that ends it

- **WHEN** a cut stands on the model's own declaration and its restart budget stands
- **THEN** the words say the declaration is not the work, demand the act that ends it - an answer or an exit - and the run starts again

### Requirement: The guard's restarts are bounded per user turn

The guard SHALL bound the cuts and restarts it makes for one user turn. When the budget is spent and the model loops again, it SHALL cut the generation once, SHALL tell the model once that it must answer the reader or leave the loop, and SHALL tell the reader that the budget is spent and the run stands. A loop after that telling cuts nothing and leaves the run to the reader's word.

#### Scenario: The budget spent

- **WHEN** the model loops again in the same user turn after the guard's restarts are spent
- **THEN** the generation is cut once, the model is told once to answer the reader or leave the loop, and the reader is told that the budget is spent

#### Scenario: A loop after the telling runs to the reader

- **WHEN** the model loops again after the guard's budget-spent telling
- **THEN** the guard cuts nothing and restarts nothing, and the run is left to the reader's word

### Requirement: The stall scan stands over the phrase list the reader configures

The guard SHALL watch the assistant message for a stall of repeated openers: it SHALL count, within one block, the occurrences of each phrase its settings name in the configured list, and SHALL answer that the generation stalled when one phrase reaches the allowed count the settings name for one block. Counting stands case-insensitive and over exact phrases; the scan SHALL NOT carry a phrase family of its own, and a configured empty list stands the scan down.

#### Scenario: A configured phrase reaches the allowed count

- **WHEN** one block of the assistant message carries a phrase the configured list names, at the allowed count the settings name for one block
- **THEN** the guard answers that the generation stalled, and the cut and the restart stand as they stand for any detected loop

#### Scenario: Narration that carries no configured phrase does not fire

- **WHEN** a long thinking block carries varied openers of the "let me" shape, none of them named by the configured list
- **THEN** the guard answers nothing about a stall, and the generation runs on

#### Scenario: The configured list stands empty

- **WHEN** the settings name an empty phrase list
- **THEN** the stall scan stands down, the tail scan keeps its watch alone, and no stall cut is made

### Requirement: A stall the model declares is cut at its first appearance

The guard SHALL watch the assistant message for a stall of the model's own declarations: it SHALL cut the generation when the model declares that it is stuck or that it is looping, at the first appearance of a declaration the settings name in the configured declaration list, before any repetition of the declaration has formed. The declaration scan SHALL NOT wait for a repeated count, and a configured empty declaration list stands the scan down.

#### Scenario: The model declares it is stuck

- **WHEN** the assistant message streams a thought that declares the model itself is stuck or looping, carrying a phrase the configured declaration list names
- **THEN** the guard cuts the generation at the appearance of that declaration, without waiting for the declaration to repeat

#### Scenario: Varied prose without a declaration does not fire

- **WHEN** a long thinking block carries varied prose with no declaration of a stall
- **THEN** the guard answers nothing about a declaration, and the generation runs on

#### Scenario: The configured declaration list stands empty

- **WHEN** the settings name an empty declaration list
- **THEN** the declaration scan stands down, the stall scan and the tail scan keep their watch alone, and no declaration cut is made

### Requirement: The generation is cut when the thought declares a stall

The guard SHALL watch the assistant message for the model's own declaration that it is stuck or looped: it SHALL count the configured declaration phrases within one block, case-insensitive and over exact phrases, and SHALL answer that the generation declared a stall at the first appearance of one phrase. No allowed count stands for this scan, and a configured empty list stands it down.

#### Scenario: A declared stall cuts at the first appearance

- **WHEN** one block of the assistant message carries one phrase the configured declaration list names
- **THEN** the guard answers that the generation declared a stall, the generation is cut, and the restart words name the declaration and say the declaration is not the work

#### Scenario: Varied narration that carries no declared phrase does not fire

- **WHEN** a long thinking block carries narration that names no phrase of the configured declaration list
- **THEN** the guard answers nothing about a declaration, and the generation runs on

#### Scenario: The configured list stands empty

- **WHEN** the settings name an empty declaration list
- **THEN** the declaration scan stands down, the tail scan and the filler scan keep their watch, and no declaration cut is made

### Requirement: A chain of short low-entropy sentences in one generation is detected

The guard SHALL watch the assistant message while it streams - its text and thinking content - and SHALL detect a loop when the recent tail of the block carries a chain of short sentences at low repetition: at least the chain length the settings name, with the unique share of those sentences at or under the repetition ratio the settings name. The repetition of tool calls stands outside the guard's watch, as it stands for every scan of this guard.

#### Scenario: The chain forms in the recent tail

- **WHEN** the assistant message streams a recent tail carrying a chain of short sentences, at least the chain length the settings name, with their unique share at or under the repetition ratio the settings name
- **THEN** the guard answers that the generation looped, and the cut and the restart stand as they stand for any detected loop

#### Scenario: Varied prose does not fire

- **WHEN** a long thinking block carries varied sentences, each carrying new material, with no chain of short sentences at the repetition ratio
- **THEN** the guard answers nothing about a chain, and the generation runs on

#### Scenario: A configured chain length of zero stands the scan down

- **WHEN** the settings name a chain length of zero
- **THEN** the chain scan stands down, the tail scan, the stall scan and the declaration scan keep their watch alone, and no chain cut is made
