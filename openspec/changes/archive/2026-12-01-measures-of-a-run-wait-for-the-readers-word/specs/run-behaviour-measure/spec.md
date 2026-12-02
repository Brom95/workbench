## REMOVED Requirements

### Requirement: The reconciliation meets the run at its boundaries
**Reason**: The reader's word of 2026-12-01 cancels the counting and measuring of runs as work, and this requirement is that counting handed to a run at a boundary the machine marks on its own.
**Migration**: "The rules reading is answered when it is asked for", added by this change, keeps the answer about the run's rules and moves the moment it is given.

## ADDED Requirements

### Requirement: The rules reading is answered when it is asked for

The workbench SHALL answer the reading over a run's rules only where someone asked for it: inside an analysis of that run the reader opened, or where a checklist row's Verify line names the reading. It SHALL NOT hand that reading, its verdicts or its window counts to a session at a boundary the machine marks on its own.

#### Scenario: A settled run is asked for nothing

- **WHEN** a session settles after working rows and no analysis was opened over it
- **THEN** the session is handed no verdicts, no window counts and no ask to name an outcome for a rule

#### Scenario: An opened analysis asks and the answer arrives

- **WHEN** the reader opens an analysis of a finished run and that analysis names the rules reading
- **THEN** the answer names each rule by number with its verdict and the trace quoted, and states no rule the reader did not write

#### Scenario: A row's criterion names the reading

- **WHEN** a checklist row's Verify line names a standing reading as the measurement that closes it
- **THEN** that reading runs for the row without a further ask, and its numbers arrive as the row's evidence
