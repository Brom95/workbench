# openspec-subproject-roots Specification

## Purpose
TBD - created by archiving change an-extension-writes-its-own-openspec-change. Update Purpose after archive.

## Requirements

### Requirement: A door call names the OpenSpec root it works in

Every OpenSpec tool of this extension SHALL take the OpenSpec root its call works in, given as a registered store id or as a directory path, and SHALL answer from that root rather than from the session's own directory.

#### Scenario: A call names a store

- **WHEN** a door call names a store this machine registers
- **THEN** the answer is read from the repository that store points at and names the root it came from

#### Scenario: An unknown store is refused with the ids that exist

- **WHEN** a call names a store the machine does not register
- **THEN** the call is refused and the answer lists the store ids it does know

### Requirement: A directory above several OpenSpec roots names the roots it holds

When the directory a call works in holds no OpenSpec root and a child of it does, the answer SHALL name those children as roots it can work in, each by the name of the directory that holds it, with the open-row count of each, and SHALL write nothing until a call names one.

#### Scenario: A session stands above two repositories

- **WHEN** a door is called in a directory holding no openspec/ while two of its children do
- **THEN** the answer names both children, says how many rows stand open in each, and writes no file

#### Scenario: A named sub-project takes the write

- **WHEN** a writing call names one of those children
- **THEN** its artifact or its row lands under that repository's openspec/changes/, and the answer names the path

### Requirement: The doors that write take the root argument the doors that read take

openspec_write, openspec_row_close and openspec_work SHALL take the same root argument openspec_query and openspec_change take, and every entry of a batch question SHALL carry its own.

#### Scenario: A batch entry carries its own store

- **WHEN** one call asks several questions and each entry names a store
- **THEN** every answer comes from the root that entry named, and each answer names the root it came from

### Requirement: The roots a session can write in are reported to it

The message handed to a session at the start of a run, and the stores question, SHALL report the OpenSpec roots reachable from the session's directory - the registry's and the sub-projects alike - each marked which kind it is.

#### Scenario: The stores question is asked above several repositories

- **WHEN** the stores question is asked in a directory holding sub-projects that are OpenSpec roots
- **THEN** the answer lists the registered stores and the sub-projects, each marked registry or sub-project

### Requirement: A change may open a capability its project does not hold

The writing door SHALL write a specs delta of ADDED requirements for a capability the project holds no directory for, saying that the capability is new and that its directory under openspec/specs/ belongs to the archive. A delta carrying MODIFIED or REMOVED requirements for such a capability SHALL be refused, naming it and the capabilities the project does hold.

#### Scenario: A delta opens a capability

- **WHEN** a delta of ADDED requirements names a capability the project holds no directory for
- **THEN** the delta is written inside the change and the answer names the capability as new

#### Scenario: A change claims to alter a capability that is not there

- **WHEN** a delta carrying MODIFIED requirements names a capability the project holds no directory for
- **THEN** the call is refused, names that capability and the ones the project holds, and no file appears
