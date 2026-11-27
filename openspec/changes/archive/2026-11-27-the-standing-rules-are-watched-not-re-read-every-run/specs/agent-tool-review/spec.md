## MODIFIED Requirements

### Requirement: The rules a run is greeted with are read from the home the installed extension owns

The extension SHALL read the machine-wide rules text from a file under the state home the installed extension owns,
SHALL re-read that file whenever it has changed since the text was last read, and SHALL NOT keep the rules as
constants in its source or carry into a run a rule older than the last change to that text.

#### Scenario: A rule written since the last run reaches this run

- **WHEN** a rule is written into the state rules text and a new run starts
- **THEN** the text handed to that run carries the rule, and nothing about the extension's source changed

#### Scenario: Nothing was written between two compositions

- **WHEN** the rules text is composed twice and the state file was not written between them
- **THEN** the file is read once, the second composition carries the same text, and the answer still names the file
  it came from and the number of characters it brought

### Requirement: The cost of the rules text is stated where it is paid

The answer that composes the rules SHALL name the file each rules text came from and the number of characters it
brought from it, and a bound moved SHALL name the figure it was moved for. The answer SHALL also name, for a run
that is actually going, the characters its own record holds for the standing rules section beside the characters the
live rules file composes now - and SHALL say which record the figures were read from, because a run's record holds
the sections that were written into it and not the whole prompt the model was sent.

#### Scenario: The cost of the rules text is measured

- **WHEN** the composed rules are measured
- **THEN** the answer gives the figure per rules file with the path it came from, and a bound is moved by naming
  the figure it was moved for

#### Scenario: The standing rules text is measured against the run that pays for it

- **WHEN** the standing rules text is measured for a run that is actually going
- **THEN** the answer gives the characters of the standing section held in that run's own record, the characters the
  live rules file composes now, and the path of the record the figures were read from

## ADDED Requirements

### Requirement: A change to the rules text is noticed while a session runs

The extension SHALL watch the home of the live rules text for the life of a session - opened when that session
starts and closed when it ends - and a factory run that starts no session SHALL open no watch. When the rules text
changes while a run is in flight, the session SHALL be told once which numbered rules changed, and SHALL be told
nothing when the text did not change.

#### Scenario: A rule is written while the agent is working

- **WHEN** a rule is written into the live rules text while a run is in flight
- **THEN** the change is noticed without waiting for the next run, and the session receives one message naming the
  numbered rules that changed

#### Scenario: The session ends

- **WHEN** a session shuts down
- **THEN** the watch over the rules text is closed with it, and no watch is left standing between sessions

#### Scenario: Nothing changed

- **WHEN** a run finishes and the rules text was not written during it
- **THEN** no message about the rules arrives in that session