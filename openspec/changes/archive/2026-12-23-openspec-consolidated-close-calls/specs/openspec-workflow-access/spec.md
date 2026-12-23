# Spec Delta

## MODIFIED Requirements

### Requirement: Closing a row carries its evidence

The system SHALL close one named row only with an evidence line naming what was measured and SHALL write it as a note under the row. The close SHALL use `openspec { action: "close" }` when available; otherwise a manual edit SHALL tick the row and add a `Measured` note under it in the same edit. A row SHALL NOT be closed silently.

#### Scenario: Evidence given

- **WHEN** the agent closes a row and gives the measured output that carries the closing
- **THEN** the row is ticked, the evidence stands under it, and the answer carries the new open count

#### Scenario: Manual close with evidence

- **WHEN** the consolidated close call is unavailable and a run ticks an open row while adding a `Measured` note under it in the same edit
- **THEN** the row closes with the evidence under it

#### Scenario: No evidence given

- **WHEN** a close request arrives without evidence
- **THEN** nothing is written and the answer names the row and the evidence it lacks, with the call to send

#### Scenario: The row name is not there

- **WHEN** the named row does not exist in that file
- **THEN** nothing is written and the answer lists the nearest row names it did find
