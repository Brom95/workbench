# self-review Delta

## ADDED Requirements

### Requirement: What an analysis writes at a boundary, and what waits for the reader's word

An analysis the machine opened at its own boundary SHALL write at most one proposal per finding - the mistake, the reading that counted it and its count - carrying no task rows, in the store whose code the mistake lives in, and SHALL name the shape it recommends rather than working it. Opening a change with task rows, working such rows, writing rules text and archiving a change stay the reader's named word. The boundary that carries the analysis names, in the same breath, what it wrote and what it left.

#### Scenario: A finding repeats across sessions

- **WHEN** the analysis reads the same reason in three or more sessions
- **THEN** it writes one proposal with no task rows in the store whose code the mistake lives in, names the shape it recommends, and states that the change with rows waits for the reader's word

#### Scenario: The boundary hands both a carry and an offer

- **WHEN** a session reaches the settle boundary the analysis skill is carried at
- **THEN** the message the boundary hands states that the skill was carried, what the session wrote, and what it did not write

#### Scenario: A finding is worked without the reader's word

- **WHEN** an analysis would open a change with task rows, edit the rules text, or archive a change on its own
- **THEN** it does not, and the finding stands as a proposal waiting for his named word
