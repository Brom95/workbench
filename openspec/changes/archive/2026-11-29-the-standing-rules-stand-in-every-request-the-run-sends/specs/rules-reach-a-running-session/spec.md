## ADDED Requirements

### Requirement: The standing rules stand in every request the run sends

The workbench SHALL hold the rules text it has read in memory, refresh that held reading when the rules file changes, and put the held text into the system text of every request the run sends - replacing the rules section when the request carries one and adding it where the request carries none. The extension SHALL NOT rely on a request arriving with the rules already in it.

#### Scenario: A request carrying no rules section gets one

- **WHEN** a request the run sends carries a system text without the rules section
- **THEN** the held rules text is added to it and the journal line names the text as added

#### Scenario: A request carrying the section is rewritten with the held text

- **WHEN** a request carries the rules section
- **THEN** only that section changes, the rest of the system text stands as it was, and the line names the text as replaced

#### Scenario: A change refreshes what is held rather than the request path

- **WHEN** the rules file moves while a run is in flight
- **THEN** the held reading is the moved text, and the next request carries it without a second reading of the file

## REMOVED Requirements

### Requirement: The language of a message the reader was sent is measured

Reason: the archive of the-rules-a-run-writes-land-in-the-one-live-file carried this requirement into this capability as well as into run-behaviour-measure, where the reading it describes lives. The guard over this repository's specs fails a title standing in two capabilities, so the misplaced copy comes out.
