# rules-reach-a-running-session Specification

## Purpose

This capability is about a session that is already running when the standing rules move. It says the moved rule is
handed to that session in its own words, and that the path it travels is followed into the request the run actually
sends.

## Requirements

### Requirement: A rule that moved while a session runs is handed to that session as its own text

The workbench SHALL hand a session already running the rule that moved in the words the rule now stands in,
and SHALL NOT tell that session to read the rules file to find out what changed. The standing-rules part of
the request the session is about to send keeps carrying the whole live text, as it does today.

#### Scenario: A wording change reaches the run as text

- **WHEN** the wording of one standing rule moves while a session is working
- **THEN** the session is given that rule's entry as it now stands, naming its number, and is not told to read the rules file

#### Scenario: Nothing moved, nothing is said

- **WHEN** a session runs while the rules file is untouched
- **THEN** the session is told nothing about the rules

#### Scenario: Several rules moved before one run settles

- **WHEN** three standing rules move before the run settles
- **THEN** the session is given the three entries once each, in the order their numbers stand

### Requirement: The path a moved rule travels is measured in the request the run actually sends

The workbench SHALL keep a standing reading that answers whether a rule moved while a run is in flight reaches
the instructions the provider is sent, and that reading SHALL separate the instruction part of a request from the
conversation body rather than searching the whole request.

#### Scenario: A moved rule is followed through a live run

- **WHEN** the reading runs one live session whose rules file moves at a turn boundary
- **THEN** the reading says, for each request the session sends, whether the moved text stands in the instruction part, and what the session named as its standing rules

#### Scenario: The reading touches no live rules text

- **WHEN** the reading runs
- **THEN** the rules file it moves stands in a scratch agent home, and the machine's own rules file is left byte for byte as it was

### Requirement: The agent home holds one rules text and a second one is named

The workbench SHALL read the machine's rules from the one live rules text it greets a session with, and SHALL fail its suite while another file at the top level of the agent home presents itself as a rules text, naming that file and the live path. Retiring such a file into a subdirectory of the agent home clears the guard.

#### Scenario: A second rules text is sighted
- **WHEN** the agent home holds the live rules text and another file named as a rules text beside it
- **THEN** the suite is red, naming the second file and the live path it was written instead of

#### Scenario: A retired copy stops counting
- **WHEN** that file stands under a subdirectory of the agent home
- **THEN** the guard is green and names the live text as the only rules text

#### Scenario: Ordinary files are not rules texts
- **WHEN** the agent home holds markdown files that are not named as rules texts
- **THEN** the guard says nothing about them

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
