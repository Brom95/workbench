# Spec Delta

## MODIFIED Requirements

### Requirement: A stage is worked only after the stage before it carries the reader's approval

A change's work record SHALL carry the reader's approval of its explore stage, and that one approval SHALL be what lets the change be opened, its artifacts be written, its rows be offered and closed, its goal be armed, and its archive be taken. No change nor any artifact of it SHALL exist before his word. No stage after the explore SHALL ask him for a second word, and a refusal SHALL name explore as the stage whose word is missing and the call that carries his word.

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

#### Scenario: A row closed on a change whose record holds no approval

- **WHEN** a run closes a row of a change whose work record holds no approval of its explore stage
- **THEN** the close is refused, nothing is written, no goal is armed, and the refusal names explore and the call that carries his word

#### Scenario: An archive asked of a change whose record holds no approval

- **WHEN** a run asks to archive a change whose work record holds no approval of its explore stage
- **THEN** the archive is refused, nothing is moved, and the refusal names explore and the call that carries his word

### Requirement: The machine arms the goal of the work it takes

When the workbench hands a change's next piece of work to a run and that change's record holds no goal, it SHALL write the goal active under its own hand with the moment to the second, and only where the record carries the reader's approval of its explore stage. A goal a record gains from a write that closes or unblocks a row SHALL name the hand that moved it; no such write arms a goal on a change without that approval. A rest the run left in the record is never overwritten by this arming.

#### Scenario: The row a run is handed meets a record holding no goal

- **WHEN** a run asks for the next row of a change whose work record holds no goal
- **THEN** the record holds the goal active with the machine's hand named and the moment to the second, and the answer quotes both

#### Scenario: A closing write names the hand that armed the goal

- **WHEN** a row closes on a record that held no goal until that closing
- **THEN** the goal the closing leaves names the hand that wrote it, and no answer of the work tool says a hand this record does not name

#### Scenario: The arming leaves a rest where the run left it

- **WHEN** the machine hands work for a change whose record holds a rest with its reason
- **THEN** the rest stands with its reason and the hand that set it, and the hand of work writes no goal

#### Scenario: A closing write meets a record holding no approval

- **WHEN** a row closes on a change whose work record holds no approval of its explore stage
- **THEN** no goal is armed, and the close is refused naming the stage whose word is missing

## ADDED Requirements

### Requirement: The boundary stops at a change whose confirmation has not landed

When the settle boundary meets a change whose work record holds no approval of its explore stage, it SHALL end the pushing: no row of that change is handed, no goal is armed on it, and the end names the change and the stage whose word is missing.

#### Scenario: A run settles on a change whose confirmation has not landed

- **WHEN** a run settles on a change whose work record holds no approval of its explore stage
- **THEN** the pushing ends, the line names the change and the missing confirmation, and no goal is armed and no row is handed

#### Scenario: The same change after his confirmation lands

- **WHEN** the boundary meets the same change after his approval of its explore stage is recorded
- **THEN** the pushing carries the run on and names the next thing the change owes