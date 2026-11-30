# self-review Delta

## ADDED Requirements

### Requirement: What an analysis writes at a boundary

An analysis the machine opened at its own boundary SHALL write at most one proposal per finding - the mistake, the reading that counted it and its count - carrying no task rows, in the store whose code the mistake lives in, and SHALL name the shape it recommends rather than working it.

#### Scenario: A finding repeats across sessions

- **WHEN** the analysis reads the same reason in three or more sessions
- **THEN** it writes one proposal with no task rows in the store whose code the mistake lives in, names the shape it recommends, and states that the change with rows waits for the reader's word

#### Scenario: The boundary hands both a carry and an offer

- **WHEN** a session reaches the settle boundary the analysis skill is carried at
- **THEN** the message the boundary hands states that the skill was carried, what the session may write there, and what it leaves unwritten

### Requirement: What waits for the reader's named word

Opening a change with task rows, working such rows, writing rules text and archiving a change SHALL stay the reader's named word, whatever an analysis found.

#### Scenario: A finding is worked without the reader's word

- **WHEN** an analysis would open a change with task rows, edit the rules text, or archive a change on its own
- **THEN** it does not, and the finding stands as a proposal waiting for his named word

## REMOVED Requirements

### Requirement: What an analysis writes at a boundary, and what waits for the reader's word

**Reason**: written the same day as one paragraph holding three promises, and the strict spec reading warns about it; restated here as the two requirements added beside this delta, each stating one behaviour.
**Migration**: the scenarios this requirement carried stand in the two requirements named above. Nothing about what the extension does changes.
