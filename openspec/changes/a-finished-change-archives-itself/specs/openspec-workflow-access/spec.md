## MODIFIED Requirements

### Requirement: A change is opened and archived through the tool

The tool SHALL open a change directory when asked, SHALL refuse a name that is not one kebab-case word and a name that
already exists, and SHALL archive a change only when the caller repeats that change's exact name. An archive asked
without the repeat SHALL be refused and SHALL name the count of open rows; nothing is written either way until the
repeat arrives. A run that has closed every row of its change is a caller that may ask for the archive itself.

#### Scenario: A name that is not a name

- **WHEN** the caller asks to open a change with a name containing a space, an uppercase letter, or a path separator
- **THEN** the tool refuses and no directory is created

#### Scenario: A change opens on a clean name

- **WHEN** the caller asks to open a change whose name is one kebab-case word and is not taken
- **THEN** the tool makes the call and returns the path the CLI reported

#### Scenario: Archive is asked without the repeat

- **WHEN** the caller asks to archive a change without repeating its exact name
- **THEN** the tool refuses, names how many rows are still open, and nothing is written or moved

#### Scenario: Archive is confirmed by the name

- **WHEN** the caller repeats the change's exact name alongside the request
- **THEN** the tool makes the single call and returns the CLI's answer about what it moved and what it synced

#### Scenario: A run archives the work it finished

- **WHEN** a run has closed every row of a change with its evidence and asks for the archive with the name repeated
- **THEN** the tool makes the call, and the run reports what the archive moved and what it synced