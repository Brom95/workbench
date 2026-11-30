## ADDED Requirements

### Requirement: The close of a row names a reading the change does not hold and closes the row anyway

openspec_close SHALL tick a row whose evidence satisfies its Verify line, whatever else the change holds, and when
the change's own writing names no reading taken from beyond its checkout its answer SHALL carry a sentence naming
that gap, the files it read for one, and the calls that would pay it.

#### Scenario: A row closes and the missing reading is named

- **WHEN** a row of a change that names no reading beyond its checkout is closed with evidence that satisfies its Verify line
- **THEN** the row stands ticked, its evidence stands written, and the answer names the missing reading, the files read for it, and the calls that would pay it

#### Scenario: A change that paid the reading says nothing about it

- **WHEN** a row of a change whose record names a reading beyond the checkout is closed
- **THEN** the answer carries no line about a missing reading

#### Scenario: A tick without evidence is still refused

- **WHEN** a row is closed with empty evidence, or evidence that does not meet its Verify line
- **THEN** the close is refused, the row stays open, and the refusal quotes that Verify line as it does today
