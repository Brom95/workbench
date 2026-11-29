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
