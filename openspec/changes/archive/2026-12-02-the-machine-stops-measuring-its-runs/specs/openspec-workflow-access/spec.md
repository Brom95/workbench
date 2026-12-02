# openspec-workflow-access delta

## MODIFIED Requirements
### Requirement: Closing a row carries its evidence

The system SHALL close one named row only together with the evidence line that row's own Verify line asked for, SHALL write that evidence as the note under the row, and SHALL return the row as it was, the row as it became, and the counts after the change. A row without a Verify line SHALL NOT be closed silently. The evidence a row carries is a test result, a file read back after the write, or a document - never a figure a standing reading printed.

#### Scenario: Evidence given

- **WHEN** the agent closes a row and gives the test result, the read-back, or the document that satisfies its Verify line
- **THEN** the row is ticked, the evidence stands under it, and the answer carries the new open count

#### Scenario: No evidence given

- **WHEN** a close request arrives without evidence
- **THEN** nothing is written and the answer quotes the row's Verify line as the thing that is missing

#### Scenario: The row name is not there

- **WHEN** the named row does not exist in that file
- **THEN** nothing is written and the answer lists the nearest row names it did find
