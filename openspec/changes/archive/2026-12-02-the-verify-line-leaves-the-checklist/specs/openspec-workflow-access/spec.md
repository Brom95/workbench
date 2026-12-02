# openspec-workflow-access delta

## REMOVED Requirements

### Requirement: A row's criterion reaches the agent in full

The query tool SHALL read a row's Verify line as the whole criterion the file holds: the label line and every line indented deeper beneath it, joined into one sentence. It SHALL print that sentence whole wherever it quotes a criterion, and SHALL NOT fold a measured note or a neighbouring row into it.

#### Scenario: a criterion that wraps over three lines

- **WHEN** a row's Verify sentence is written on a label line and two lines indented deeper
- **THEN** the answer carries all three as one sentence, joined with single spaces
- **AND** the words that sit only on the last line are present in the answer

#### Scenario: a closed row's evidence is not part of the criterion

- **WHEN** a closed row carries a measured note under its Verify line
- **THEN** the Verify the answer quotes ends where the criterion ends
- **AND** the note is not joined into it

#### Scenario: the closer refuses a tick without evidence

- **WHEN** a call asks to close a row and carries no evidence
- **THEN** the refusal quotes that row's Verify line whole
- **AND** the sentence it quotes is the one the file holds, not its first clause

#### Scenario: a criterion written on one line

- **WHEN** a row's Verify fits the line its label sits on
- **THEN** the Verify is that line, unchanged

## MODIFIED Requirements

### Requirement: Closing a row carries its evidence

The system SHALL close one named row only together with an evidence line naming what was measured - a test result, a file read back after the write, or a document with its address - SHALL write that evidence as the note under the row, and SHALL return the row as it was, the row as it became, and the counts after the change. A row SHALL NOT be closed silently, and nothing a row was closed by is kept out of the file.

#### Scenario: Evidence given

- **WHEN** the agent closes a row and gives the measured output that carries the closing
- **THEN** the row is ticked, the evidence stands under it, and the answer carries the new open count

#### Scenario: No evidence given

- **WHEN** a close request arrives without evidence
- **THEN** nothing is written and the answer names the row and the evidence it lacks, with the call to send

#### Scenario: The row name is not there

- **WHEN** the named row does not exist in that file
- **THEN** nothing is written and the answer lists the nearest row names it did find

### Requirement: One call returns what is linked to a change

The system SHALL answer, for a named change, in one call: its identity (root, schema, change name), the state of its artifacts in the CLI's own words, its open rows as the file holds them, the spec capabilities its delta touches, the result of validating the change, and its row counts. Each part SHALL name the command or the file it came from, so that a report can quote one part and say where that number stands.

#### Scenario: Picking up a change after a restart

- **WHEN** the agent resumes work on a change it has not read in this process
- **THEN** one call gives the open rows, the artifact states and the delta's capabilities

#### Scenario: A part has no answer

- **WHEN** the change has no delta directory, or the CLI refuses to validate it
- **THEN** that part says what it is (no delta, or the CLI's own refusal), and the other parts are answered anyway

#### Scenario: The counts ride with the parts

- **WHEN** an agent reads a linked answer in order to write its report
- **THEN** the row counts come with it, stamped with the file they were counted from, and no second question is needed
