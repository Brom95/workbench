## MODIFIED Requirements

### Requirement: A rule that moved while a session runs is handed to that session as its own text

The workbench SHALL hand a session already running the rule that moved in the words the rule now stands in, and SHALL NOT tell that session to read the rules file to find out what changed. The standing-rules part of the request the session is about to send keeps carrying the whole live text, as it does today. When that live text moves, the workbench keeps the text it was carrying in a dated copy of its own and names where the copy stands.

#### Scenario: A wording change reaches the run as text

- **WHEN** the wording of one standing rule moves while a session is working
- **THEN** the session is given that rule's entry as it now stands, naming its number, and is not told to read the rules file

#### Scenario: Nothing moved, nothing is said

- **WHEN** a session runs while the rules file is untouched
- **THEN** the session is told nothing about the rules

#### Scenario: Several rules moved before one run settles

- **WHEN** three standing rules move before the run settles
- **THEN** the session is given the three entries once each, in the order their numbers stand

#### Scenario: The text the machine was carrying is kept when the text moves

- **WHEN** the live rules text is replaced - by shorter text, by different text, or by nothing at all - while a session
  watches it
- **THEN** the text the machine was carrying stands in a dated copy the machine names, readable and restorable without
  a transcript of any run

#### Scenario: A rules text a run did not expect is stated, not repaired

- **WHEN** the live rules text holds something a run did not expect and the machine cannot say who wrote it
- **THEN** the run states the move and names the copies of both texts it holds, and writes no rules text of its own back
  into the file: putting an older text back is the reader's word
#### Scenario: The notice names a writer only when it knows one

- **WHEN** the machine states a rules-text move and cannot say which of its own paths wrote the new text
- **THEN** the notice says that it cannot, and names no writer

## ADDED Requirements

### Requirement: The live rules text is measured by its size and its rule count

The workbench SHALL answer the live rules text as a measurement - its characters, the rules it counts, and the difference from the previous reading the machine wrote - so that a rules text which shrank is sighted as a number rather than noticed when a reading begins quoting fewer rules.

#### Scenario: A reading names the figures it measured

- **WHEN** a run asks for the reading of the live rules text
- **THEN** the answer states the characters it read, the rules it counted, and the figures of the previous reading it
  compares against

#### Scenario: A shrink is named as a shrink

- **WHEN** the live rules text holds fewer rules or fewer characters than the previous reading counted
- **THEN** the answer names the difference and the moment of the reading it fell from
