## ADDED Requirements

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