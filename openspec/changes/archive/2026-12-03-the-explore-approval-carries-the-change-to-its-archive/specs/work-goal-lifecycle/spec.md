## MODIFIED Requirements

### Requirement: A stage is worked only after the stage before it carries the reader's approval

A change's work record SHALL carry the reader's approval of its explore stage, and that one approval SHALL be what lets the change's artifacts be written, its rows be offered and its archive be taken. No stage after the explore SHALL ask him for a second word, and a refusal SHALL name explore as the stage whose word is missing and the call that carries his word.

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

## REMOVED Requirements

### Requirement: The reader's approval of the propose stage arms the change's goal

**Reason**: his word on the propose stage is no longer asked for, so the arming it carried has no act to arrive in. His word on the explore stage is the one approval a change holds.

**Migration**: the same duty stands in this delta under ADDED, as "The reader's approval of the explore stage arms the change's goal", with its three scenarios.

## ADDED Requirements

### Requirement: The reader's approval of the explore stage arms the change's goal

When his approval of a change's explore stage is recorded, the work tool SHALL arm that change's goal as active, SHALL name his hand as the hand that armed it and the moment to the second, and SHALL NOT arm a goal on another change of the project in the same act.

#### Scenario: Approval recorded, goal armed

- **WHEN** his approval of the explore stage is recorded for a change
- **THEN** the record holds the goal active with his hand named and the stamp to the second, and the answer quotes both

#### Scenario: No approval, no armed goal

- **WHEN** a change's artifacts are written while no approval of its explore stands
- **THEN** no goal is armed, and the answer names the approval it waits on

#### Scenario: One project, one armed goal

- **WHEN** an approval would arm a goal while another change of the same project holds an armed goal
- **THEN** the write is refused, naming both changes and the state each holds
