# openspec-subproject-roots Specification

## Purpose
Which OpenSpec root a call works in, and how one machine holding several repositories answers about them. It covers the root a call names, the roots a directory above several of them reports, and the change a project opens for a capability it does not yet hold.

## Requirements

### Requirement: A directory above several OpenSpec roots names the roots it holds

When the directory a call works in holds no OpenSpec root but a child of it does, the answer SHALL name those children as roots it can work in, each by the path of the directory holding it and the name a call passes as `store:`, with its open-row count, and write nothing until a call names one - unless the call names a change exactly one child holds, in which case it works in that root and names the resolved path. A change no child holds, or two that both hold it, leave the refusal standing.

#### Scenario: A session stands above two repositories

- **WHEN** a tool is called in a directory holding no openspec/ while two of its children do
- **THEN** the answer names both children by their paths and by the names a call passes, says how many rows stand open in each, and writes no file

#### Scenario: A named sub-project takes the write

- **WHEN** a writing call names one of those children
- **THEN** its artifact or its row lands under that repository's openspec/changes/, and the answer names the path

#### Scenario: The call names a change one child holds

- **WHEN** a tool is called above two repositories without naming a store, root or project, and names a change exactly one of the children holds
- **THEN** the call works in that child's root, its answer names the resolved path, and no refusal asks for the root by hand

#### Scenario: The change no child holds, or two hold

- **WHEN** a tool is called above two repositories without naming a root and names a change no child holds, or a change both children hold
- **THEN** the answer is the refusal that names both roots, and nothing is read or written

#### Scenario: A directory holds thousands of roots

- **WHEN** the directory a call works in holds three thousand OpenSpec sub-roots
- **THEN** the answer names at most twenty of them with their paths, in the sorted order the reading produces, says how many more stand there, names the call that lists them all, and its text stays under four thousand characters

### Requirement: The roots a session can write in are reported to it

The message handed to a session at the start of a run, and the stores question, SHALL report the OpenSpec roots reachable from the session's directory - the registry's and the sub-projects alike - each named by the full path of the directory that holds it beside the id a run passes as `store:`, each marked which kind it is, and SHALL state whether the session's own directory stands inside one of those roots or above all of them.

#### Scenario: The stores question is asked above several repositories

- **WHEN** the stores question is asked in a directory holding sub-projects that are OpenSpec roots
- **THEN** the answer lists the registered stores and the sub-projects, each marked registry or sub-project and each carrying the path of the directory that holds it

#### Scenario: A session starts in a directory littered with temporary roots

- **WHEN** a session starts in a directory holding thousands of OpenSpec sub-roots
- **THEN** the greeting it is handed names at most twenty roots with their paths and the count of the rest, in the sorted order the reading produces, and the request about to leave still fits the model's context window

#### Scenario: A session starts inside one of the roots it is handed

- **WHEN** the directory a session works in is itself an OpenSpec root and children of it hold others
- **THEN** the greeting names which of the roots it reports is the one its own directory stands in

### Requirement: A change may open a capability its project does not hold

The writing tool SHALL write a specs delta of ADDED requirements for a capability the project holds no directory for, saying that the capability is new and that its directory under openspec/specs/ belongs to the archive. A delta carrying MODIFIED or REMOVED requirements for such a capability SHALL be refused, naming it and the capabilities the project does hold.

#### Scenario: A delta opens a capability

- **WHEN** a delta of ADDED requirements names a capability the project holds no directory for
- **THEN** the delta is written inside the change and the answer names the capability as new

#### Scenario: A change claims to alter a capability that is not there

- **WHEN** a delta carrying MODIFIED requirements names a capability the project holds no directory for
- **THEN** the call is refused, names that capability and the ones the project holds, and no file appears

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

### Requirement: The boundaries that carry a run read the roots under the directory it works in

The boundary that decides whether a run goes on, the clearing of a rest at the start of a run, the notice that a rest stands, and the mark of a run that settled without naming a stop SHALL read the OpenSpec roots standing under the directory the session works in - that directory's own root, else its child roots - rather than answering that no root is here, and each SHALL name the root its decision read.

#### Scenario: A session above two child roots is carried on by the change it works

- **WHEN** a run settles in a directory holding no `openspec/` of its own while two of its children hold one, and one of those roots holds an open change with an open row
- **THEN** the boundary hands that row and names the root its decision read, in words that are not "no OpenSpec root to ask about"

#### Scenario: A directory holding no root under it still says so

- **WHEN** the directory a run works in holds no `openspec/` and none of its children holds one
- **THEN** the boundary asks for nothing and names the directory it looked in
