# thought-loop-guard Specification

## Purpose

The workbench's watch over the model's own generation for the failure where the model re-emits the same thought instead of converging. It says what counts as a loop in the generated text, what the stall scan over the configured phrase list watches beside it, what the cut and the restart do, and the budget that bounds the guard itself.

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

### Requirement: A circling of one thought across light paraphrase is detected

The guard SHALL detect a circling in the tail of the generated thought when a run of sentences at or over the run length each repeats the content the tail already carries, the run reaching the last sentence and the unique share of the tail's content tokens standing at or under its bound. The sentence's content tokens stand at or over the similarity bound against the union of the window before it. The scan stands on the degeneration signal of arXiv:1904.09751.

#### Scenario: The tail circles one thought

- **WHEN** the tail carries a run of sentences at or over the run length whose content tokens stand at or over the similarity bound against the window before them, the run reaching the last sentence, and the unique share stands at or under its bound
- **THEN** the guard answers that the generation circles

#### Scenario: Working prose carrying new material answers nothing

- **WHEN** the tail carries prose in which each sentence brings new material - paths, numbers, findings - so the run of repeating sentences does not reach the run length
- **THEN** the guard answers nothing and the generation runs on

### Requirement: A detected loop cuts the generation

The guard SHALL cut the generation at the moment of detection for the tail, the signature and the filler detections, so the repeated text does not run to its end, and SHALL NOT wait for the message to finish or rewrite its text mid-stream. The chain detection cuts nothing at detection: its verdict stands at the settle on the shape of the run.

#### Scenario: The cut lands mid-stream

- **WHEN** the guard detects a tail, signature or filler loop while the assistant message is still streaming
- **THEN** the generation is cut before the message completes, and the run ends as aborted

#### Scenario: A chain detection cuts nothing

- **WHEN** the guard detects a chain while the assistant message is still streaming
- **THEN** the generation is not cut, the suspect stands armed, and the verdict stands at the settle

### Requirement: The cut generation restarts with words saying the model looped

After a cut, the guard SHALL send the model words saying its generation was cut because the model repeated the same thought, SHALL demand an answer to the reader rather than naming a row of work, SHALL turn the session's thinking off so the restart generates the answer, and SHALL start the run again so the answer is produced. The demand stands for every kind of verdict: tail, filler, signature, and the chain stall at the settle.

#### Scenario: The restart names the loop

- **WHEN** a generation was cut by the guard and its restart budget stands
- **THEN** the model receives words saying it looped, the words demand an answer to the reader, the session's thinking is turned off, the run starts again, and the answer is generated without the thinking that looped

#### Scenario: The stall verdict restarts with words saying the run stood still

- **WHEN** a run settled with a chain suspect and no tool call and its restart budget stands
- **THEN** the model receives words saying the run ended with a chain of short sentences and no tool call, the words demand an answer to the reader, the session's thinking is turned off, and the run starts again

#### Scenario: The thinking level is turned back on after the answer

- **WHEN** the run that follows the cut or the stall settles
- **THEN** the session's thinking level is turned back on to the level it stood at before the cut or the stall

### Requirement: The guard's restarts are bounded per user turn

The guard SHALL bound the cuts, restarts and stall verdicts it makes for one user turn. When the budget is spent and the model loops again, it SHALL cut once for a detection that cuts, tell the model once to answer the reader or leave the loop, and tell the reader that the budget is spent and the run stands. A stall verdict after the telling cuts nothing and leaves the run to the reader's word.

#### Scenario: The budget spent

- **WHEN** the model loops again in the same user turn after the guard's restarts are spent
- **THEN** the generation is cut once for a detection that cuts, the model is told once to answer the reader or leave the loop, and the reader is told that the budget is spent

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

### Requirement: A chain of short low-entropy sentences in one generation is detected

The guard SHALL watch the assistant message while it streams - its text and thinking content - and SHALL detect a chain when the recent tail of the block carries at least the chain length the settings name of short sentences with their unique share at or under the repetition ratio the settings name. The detection arms a chain suspect and cuts nothing at detection: the verdict stands at the settle on the shape of the run.

#### Scenario: The chain forms in the recent tail

- **WHEN** the assistant message streams a recent tail carrying a chain of short sentences, at least the chain length the settings name, with their unique share at or under the repetition ratio the settings name
- **THEN** the guard arms the chain suspect, the journal names the arming, and the generation runs on uncut

#### Scenario: A run carrying a tool call clears the suspect

- **WHEN** a run armed a chain suspect and issued a tool call before it settled
- **THEN** the suspect stands cleared, the journal names the clearing, and the generation stands

#### Scenario: A run without a tool call stands the stall verdict

- **WHEN** a run armed a chain suspect and settled having issued no tool call
- **THEN** the guard answers the stall: the restart words travel the restart path with the budget standing over it, the thinking is turned off for the restart run, and the level is turned back on at that run's settle

#### Scenario: Varied prose does not fire

- **WHEN** a long thinking block carries varied sentences, each carrying new material, with no chain of short sentences at the repetition ratio
- **THEN** the guard answers nothing about a chain, and the generation runs on

#### Scenario: A configured chain length of zero stands the scan down

- **WHEN** the settings name a chain length of zero
- **THEN** the chain scan stands down, the tail scan and the stall scan keep their watch alone, and no chain suspect is armed
