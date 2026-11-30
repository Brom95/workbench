## ADDED Requirements

### Requirement: A writing call is checked whole before any part of it is applied

The system SHALL check every replacement a writing call carries against the target file before any of them is
applied: an anchor that is absent, appears more than once, or overlaps another replacement in the same call refuses
the whole call. The refusal SHALL name the anchor that failed and the read that would have prevented it, and SHALL
leave the file unchanged.

#### Scenario: One bad anchor does not change the file

- **WHEN** a writing call carries replacements whose anchors are all present and unique except one that matches twice
- **THEN** the file stands exactly as it was, and the answer names the anchor that matched twice

#### Scenario: A call whose anchors are sound is applied whole

- **WHEN** every anchor in a writing call is present once and no two replacements touch the same text
- **THEN** all of them are applied in that call and the file reflects all of them

### Requirement: The bound a step carries is named where the step is planned

The text a run is handed at its start SHALL name the stop time the machine gives a step that names none, read from
the machine's own setting, and SHALL say what a step that reached that stop time answers as and what the run does
with such a step. No stop time is invented in the text that the machine does not already apply.

#### Scenario: The bound is quoted from the setting


- **WHEN** the text handed to a run is read against the machine's setting for the stop time of a step
- **THEN** the same number stands in both, and the text says a step the stop time cut answers as a cut step

#### Scenario: A long step is sent away rather than held

- **WHEN** the text names a step known to outlive the bound
- **THEN** it names the background run as the shape for that step rather than a larger bound
