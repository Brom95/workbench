# openspec-subproject-roots delta

## REMOVED Requirements

### Requirement: A door call names the OpenSpec root it works in

Every OpenSpec tool of this extension SHALL take the OpenSpec root its call works in, given as a registered store id or as a directory path, and SHALL answer from that root rather than from the session's own directory.

#### Scenario: A call names a store

- **WHEN** a door call names a store this machine registers
- **THEN** the answer is read from the repository that store points at and names the root it came from

#### Scenario: An unknown store is refused with the ids that exist

- **WHEN** a call names a store the machine does not register
- **THEN** the call is refused and the answer lists the store ids it does know

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: The doors that write take the root argument the doors that read take

openspec_write, openspec_row_close, openspec_work and openspec_change SHALL take the same root argument
openspec_query takes - a registered store id, the name of a sub-project that holds an `openspec/`, or a repository
path - and SHALL run their command in that root rather than in the session's own directory. Every entry of a batch
question SHALL carry its own.

#### Scenario: A batch entry carries its own store

- **WHEN** one call asks several questions and each entry names a store
- **THEN** every answer comes from the root that entry named, and each answer names the root it came from

#### Scenario: A change opened or archived through a store name lands in that store's repository

- **WHEN** a call opens or archives a change and names a registered store instead of a directory
- **THEN** the change is created or moved under that store's `openspec/changes/`, the CLI command named in the
  answer carries the store, and the answer names the root it worked in

#### Scenario: A store one door cannot resolve is named, not guessed around

- **WHEN** a door is given a store id it cannot resolve
- **THEN** the refusal names that store and the ids the machine registers, and no command runs in a directory the
  call did not name

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

## ADDED Requirements

### Requirement: A tool call names the OpenSpec root it works in

Every OpenSpec tool of this extension SHALL take the OpenSpec root its call works in, given as a registered store id or as a directory path, and SHALL answer from that root rather than from the session's own directory.

#### Scenario: A call names a store

- **WHEN** a tool call names a store this machine registers
- **THEN** the answer is read from the repository that store points at and names the root it came from

#### Scenario: An unknown store is refused with the ids that exist

- **WHEN** a call names a store the machine does not register
- **THEN** the call is refused and the answer lists the store ids it does know

### Requirement: The tools that write take the root argument the tools that read take

openspec_write, openspec_close, openspec_work and openspec_change SHALL take the same root argument
openspec_read takes - a registered store id, the name of a sub-project that holds an `openspec/`, or a repository
path - and SHALL run their command in that root rather than in the session's own directory. Every entry of a batch
question SHALL carry its own.

#### Scenario: A batch entry carries its own store

- **WHEN** one call asks several questions and each entry names a store
- **THEN** every answer comes from the root that entry named, and each answer names the root it came from

#### Scenario: A change opened or archived through a store name lands in that store's repository

- **WHEN** a call opens or archives a change and names a registered store instead of a directory
- **THEN** the change is created or moved under that store's `openspec/changes/`, the CLI command named in the
  answer carries the store, and the answer names the root it worked in

#### Scenario: A store one tool cannot resolve is named, not guessed around

- **WHEN** a tool is given a store id it cannot resolve
- **THEN** the refusal names that store and the ids the machine registers, and no command runs in a directory the
  call did not name

## MODIFIED Requirements

### Requirement: A directory above several OpenSpec roots names the roots it holds

When the directory a call works in holds no OpenSpec root and a child of it does, the answer SHALL name those children as roots it can work in, each by the name of the directory that holds it, with the open-row count of each, and SHALL write nothing until a call names one.

#### Scenario: A session stands above two repositories

- **WHEN** a tool is called in a directory holding no openspec/ while two of its children do
- **THEN** the answer names both children, says how many rows stand open in each, and writes no file

#### Scenario: A named sub-project takes the write

- **WHEN** a writing call names one of those children
- **THEN** its artifact or its row lands under that repository's openspec/changes/, and the answer names the path

### Requirement: A change may open a capability its project does not hold

The writing tool SHALL write a specs delta of ADDED requirements for a capability the project holds no directory for, saying that the capability is new and that its directory under openspec/specs/ belongs to the archive. A delta carrying MODIFIED or REMOVED requirements for such a capability SHALL be refused, naming it and the capabilities the project does hold.

#### Scenario: A delta opens a capability

- **WHEN** a delta of ADDED requirements names a capability the project holds no directory for
- **THEN** the delta is written inside the change and the answer names the capability as new

#### Scenario: A change claims to alter a capability that is not there

- **WHEN** a delta carrying MODIFIED requirements names a capability the project holds no directory for
- **THEN** the call is refused, names that capability and the ones the project holds, and no file appears
