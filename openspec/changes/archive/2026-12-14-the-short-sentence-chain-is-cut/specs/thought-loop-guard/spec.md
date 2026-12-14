## ADDED Requirements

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
