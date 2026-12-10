## ADDED Requirements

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
