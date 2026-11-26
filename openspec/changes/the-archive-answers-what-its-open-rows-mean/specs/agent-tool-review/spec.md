# agent-tool-review delta

## MODIFIED Requirements

### Requirement: A check that reads the project's own work files survives the work finishing

A check that reads the project's own work files - a task checklist, a work record - SHALL ask about the shape of those
files, not about the state of the work in them, and SHALL NOT fail because the work it reads has finished. Where
nothing is left open, the check SHALL read the finished artifact whole, or say the work is finished and pass. A change
that carries a written proposal and no rows at all SHALL be read as a queued item and named as such, not as a failure.

#### Scenario: A check that reads the project's own work files survives the work finishing - as a failure

- **WHEN** the check meets a change directory that carries neither a proposal nor a checklist
- **THEN** the check names that directory as a failure, while a change that carries a proposal and no rows is named as
  a queued item and its exit does not call it a failure

#### Scenario: the last row closed today

- **WHEN** such a check runs on the day its own change reached every row closed
- **THEN** it answers from the finished checklist's rows, or states that the work is finished and passes
- **AND** no test fails for want of open work

#### Scenario: a wrong path is not mistaken for finished work

- **WHEN** the check finds no work file at all where it looks
- **THEN** it fails, naming the directory it read
- **AND** finished work and a wrong path are told apart

#### Scenario: A queued item is read as queued

- **WHEN** the check meets a change directory holding a proposal and no task rows
- **THEN** the answer names that change as a backlog item and its exit does not call it a failure
- **AND** a directory holding neither a proposal nor a checklist is still named as a failure

## ADDED Requirements

### Requirement: Archived work that stopped on purpose is told from unfinished work

The check over a project's own work files SHALL tell archived work that the project stopped on purpose apart from
unfinished work: for an archived change whose rows are not all closed it SHALL read what that change says about its
own open rows and answer with the state, the statement it read and the hand that stopped the work. An archived change
that leaves rows open and says nothing SHALL still be named as a failure.

#### Scenario: a cancelled direction is history, not damage

- **WHEN** an archived change leaves rows open and carries a statement naming what stopped them, whose hand stopped them and the commit that records it
- **THEN** the answer names that change as work stopped on purpose, quotes the statement it read, and its exit does not count it as a failure

#### Scenario: a withdrawn name is read as the name it is

- **WHEN** an archived change's directory name carries the withdrawal the machine marks, without a statement file
- **THEN** the answer names it as withdrawn and says it read the name

#### Scenario: silence about an open row is still damage

- **WHEN** an archived change leaves rows open, holds no statement and carries no withdrawal in its name
- **THEN** the answer names it as a failure and says what it looked for before it gave that verdict
