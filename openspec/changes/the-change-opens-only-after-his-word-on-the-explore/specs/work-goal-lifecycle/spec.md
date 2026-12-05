## MODIFIED Requirements

### Requirement: A stage is worked only after the stage before it carries the reader's approval

A change's work record SHALL carry the reader's approval of its explore stage, and that one approval SHALL be what lets the change be opened, its artifacts be written, its rows be offered and its archive be taken. No change nor any artifact of it SHALL exist before his word. No stage after the explore SHALL ask him for a second word, and a refusal SHALL name explore as the stage whose word is missing and the call that carries his word.

#### Scenario: Artifacts asked for with no approved explore

- **WHEN** a run asks to write a change's artifacts while its explore holds no approval
- **THEN** the write is refused, nothing is written, and the refusal names explore as the stage whose word is missing

#### Scenario: A row asked for with no approved propose

- **WHEN** a run asks for the next row of a change whose explore carries his approval while its propose holds none
- **THEN** the row is offered with its files and its notes, and the answer names no approval it is waiting on

#### Scenario: His word lands and the stage moves

- **WHEN** his approval of a stage is recorded through the call that carries it
- **THEN** the record holds that approval with his hand and the moment, and the next stage becomes workable

#### Scenario: A stage his word no longer clears is refused

- **WHEN** a run records an approval naming stage "propose"
- **THEN** the write is refused, nothing is written, and the refusal names explore as the stage his word clears

#### Scenario: A change asked to open with no word on the explore

- **WHEN** a run asks to open a change while no approval of the explore findings stands
- **THEN** the tool refuses, no change directory is created, and the refusal names explore and the call that carries his word
