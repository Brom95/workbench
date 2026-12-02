# planning-tools Specification

## Purpose

The tools a run uses over its own planning, and what they owe the repository that installs them. It covers where a tool text or a standing measure may point, the bound a repository states for its own tool text and the guard that names a tool or a total passing it, the settings and the cached record the unit reads under its own names, and the claim of a change name by the same act that fills it.

## Requirements

### Requirement: The unit reads its own settings and says when a machine still carries the old name

The workbench unit SHALL read its settings under its own prefix, keep its cached record under its own cache
directory, move a record left behind at the old path rather than keeping a second copy of the same fact, name every
setting it reads in this repository's own instruction file, and report a setting the machine carries only under the
old name instead of reading past it in silence.

#### Scenario: Only the old name is set

- **WHEN** a machine sets the old name for a setting this unit reads, and not the new one
- **THEN** the running process names the name it found, the name it reads, and where the pair is written down

#### Scenario: The record stands at the old path

- **WHEN** the cached record stands at the old path and nothing stands at the new one
- **THEN** the record moves with its contents, the move names both paths, and the old path keeps no copy

#### Scenario: A test injects its own paths

- **WHEN** a guard runs the unit with an injected state file
- **THEN** the move it triggers touches only the directory that injection named, never the machine's cache

### Requirement: A change name is claimed by the act that opens it

The tool over a new change MUST claim the name in the same act that fills it: it asks the OpenSpec command to create the named change and reads that command's own refusal of a name already held. It MUST NOT look for the name and then create it, and it MUST NOT create the change directory itself. The answer for a taken name names the change, names the path where the name is held, and says nothing was created.

#### Scenario: A name already held

- **WHEN** the tool is asked to open a change whose change directory already stands
- **THEN** the tool attempted exactly one claim, through the OpenSpec command
- **AND** the answer says the name already exists and names the path it is held at
- **AND** the answer reports that nothing was created
- **AND** the directory that stood keeps what it held

#### Scenario: A name nobody holds

- **WHEN** the tool is asked to open a clean kebab-case name
- **THEN** the OpenSpec command is what creates it, in one call
- **AND** the answer reports the change created

### Requirement: A planning tool names a path that opens from its own repository

The tool text this unit shows SHALL name paths inside the repository that holds them - the unit stands under units/workbench/ - and a guard SHALL fail when a file the unit shows names a path its own repository does not hold.

#### Scenario: A tool text names a path from the layout it moved out of

- **WHEN** a tool description or a unit file carries a path outside the repository that holds it
- **THEN** the guard names the file, the line, the path it found, and where that file actually stands
