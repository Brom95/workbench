## MODIFIED Requirements

### Requirement: The machine's own repeated mistakes are read without being asked for

The workbench SHALL read the machine's own session records and group the failures a script run made by family, counting only what a tool answered, and SHALL need no project directory, no running bridge and no live session to do it. Each family SHALL be counted by patterns matching the shape its name claims, an answer is counted in the first family whose shape it carries, and a plain reading of an absent path is not a family a proposal is owed for.

#### Scenario: The reading runs on a machine with no project open

- **WHEN** the reading is run with only the session records and the store roots named
- **THEN** it prints the records read, each family with its count, and the script calls the counts are measured
  against

#### Scenario: A run talks about a mistake instead of making one

- **WHEN** a session record carries an assistant message quoting a failure the reading groups
- **THEN** that message is not counted as a failure, and the family's count comes from tool answers alone

#### Scenario: A tool answer reports a path that is not there

- **WHEN** a tool answer says only that a path could not be found - `No such file or directory`, `ENOENT`, `cannot
  access` - and carries no shape of a measurement that did not execute
- **THEN** the answer is counted as a plain reading of an absent path, no family is counted for it, and no proposal is
  offered for it

#### Scenario: An instrument could not load or a test command found nothing to run

- **WHEN** a tool answer carries one of the shapes the family names: a module the instrument could not load, a run
  stopped while it executed by a path that is not there, a test command that found nothing to run
- **THEN** it is counted in the family named for a measure that could not run

#### Scenario: An answer carries the shape of two families

- **WHEN** a tool answer matches the quoting family and the family named for a measure that could not run
- **THEN** it is counted once, in the first of the two, and the second family's count does not carry it

#### Scenario: A family's claim is checked where it was counted

- **WHEN** the reading is asked for one family by name
- **THEN** it prints the tool answers that family matched, up to three of them, so the claim about what the family
  counts is read from the reading itself