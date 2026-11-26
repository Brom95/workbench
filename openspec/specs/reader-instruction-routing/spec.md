# reader-instruction-routing Specification

## Purpose

What a run does with a message the reader sends while it is working. The capability states where such a message lands - an open change, a rules file, or a new change proposal - and what the writing tool owes a project that holds no rules file yet.

## Requirements

### Requirement: A reader message lands in an open change, a rules file, or a new proposal

A message the reader sends while a run is working MUST become one of three things before the run goes on: a row or a note in an open change, a rule written into a rules file, or a new change proposal. The final message of that run states which one it became and where it stands.

#### Scenario: A message that changes what the application does

- **WHEN** the reader adds a demand while a change is being worked
- **THEN** the run puts it into that change as a row or a note before doing it
- **AND** the run's final message names the row or the note it became

#### Scenario: A message that is a standing rule

- **WHEN** the reader states how runs are to behave, in a project that holds no rules file yet
- **THEN** the run writes the sentence into a rules file and says which file
- **AND** the run's final message names the rule it wrote

### Requirement: The writing tool appends a rule to the file a run names

The OpenSpec writing tool MUST accept a rule-write action that appends one rule sentence to the rules file the call names, creating that file with a rules heading when it does not exist. It MUST refuse a call that names no file, MUST refuse a rule the file already carries, and MUST write nothing in either refusal.

#### Scenario: A project with no rules file

- **WHEN** a rule-write call names a rules file that does not exist
- **THEN** the file is created with the rule as its first entry
- **AND** the answer names the path and says the file was created

#### Scenario: The same rule asked twice

- **WHEN** a rule-write call carries a sentence the file already carries, allowing for a list marker and spacing
- **THEN** the call is refused
- **AND** the file holds one copy of the rule
