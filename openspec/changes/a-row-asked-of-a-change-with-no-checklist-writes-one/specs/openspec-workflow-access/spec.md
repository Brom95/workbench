## ADDED Requirements

### Requirement: A row asked of a change with no checklist writes that checklist

The writing tool SHALL write a new checklist for a change the store holds when a row is asked of it and the change
holds no checklist or an empty one, and SHALL write the row into it in the same call. The group the row lands under
comes from the call - by number or by the title the call carries - or, when the call names none, from the row's own
title as the first group. The answer SHALL say that this call wrote the file.

#### Scenario: The first row of a change that has only a proposal

- **WHEN** a row carrying its files or its notes is asked of a change that holds a proposal and no tasks.md
- **THEN** the change holds a tasks.md carrying the group and that row as its first row
- **AND** the answer says the checklist was written by this call

#### Scenario: A checklist that holds nothing

- **WHEN** a row is asked of a change whose tasks.md is empty
- **THEN** the file gains the group and the row rather than the call being refused for holding no group

#### Scenario: The group the call names is the group written

- **WHEN** a row asked of a change with no checklist names its group by title
- **THEN** the checklist carries that heading and the row under it

### Requirement: A row asked of a place that holds no change is refused for the change

A row asked of a name the store holds no change under, or of a change directory holding nothing the project keeps as
a change, SHALL stay refused, and the refusal SHALL name the change that is missing - or what the directory does hold
- and the action that opens one. Nothing is written.

#### Scenario: A name the store holds no change under

- **WHEN** a row is asked of a name no change of the store stands under
- **THEN** nothing is written, and the refusal names the change as what is missing and the action that opens one

#### Scenario: A directory that holds nothing

- **WHEN** a row is asked of a change directory holding no metadata, no proposal, no note and no work record
- **THEN** nothing is written, and the refusal names what the directory holds rather than a checklist file nobody asked for
