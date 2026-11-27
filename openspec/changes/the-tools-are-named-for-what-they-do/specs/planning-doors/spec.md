# planning-doors delta

## REMOVED Requirements

### Requirement: A planning door or a standing measure names a path that opens from its own repository

The door text this unit shows and the pointers its standing measures print SHALL name paths inside the repository
that holds them - `measure/` for the readings, `units/workbench/` for the unit - and a guard SHALL fail when a
script under `measure/` names a path its own repository does not hold.

#### Scenario: A measure script names a path from the layout it moved out of

- **WHEN** a script under `measure/` carries a usage line or an import naming a path outside this repository
- **THEN** the guard names the file, the line, the path it found, and where that script actually stands

#### Scenario: A report points at a deeper reading by path

- **WHEN** a reading prints the path of another reading as the way to go deeper
- **THEN** the named path opens from the repository root the report was run in

Reason: the capability is renamed to planning-tools. Every requirement of it stands there under the same wording, with the retired word replaced.

### Requirement: The door-text budget is measured over the doors of the repository that registers them

Each repository SHALL measure the composed door text - the registered description with the naming text it carries,
plus every parameter description - of the doors it registers, state its own bound, and fail its own guard when a
door or the total of them passes that bound. The figure of one repository is not the bound of the other.

#### Scenario: A door's composed text passes this unit's bound

- **WHEN** a door's composed text grows past the per-door bound this repository states, or the doors together pass
  the total bound
- **THEN** the guard names the door by name and by figure, or names the total and the bound it passed

#### Scenario: The doors of two repositories are measured twice, each in its own suite

- **WHEN** a run asks what one repository's surface costs
- **THEN** the answer counts that repository's doors only, and the other repository's doors are counted by that
  repository's own guard

Reason: the capability is renamed to planning-tools. Every requirement of it stands there under the same wording, with the retired word replaced.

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

Reason: the capability is renamed to planning-tools. Every requirement of it stands there under the same wording, with the retired word replaced.

### Requirement: A change name is claimed by the act that opens it

The door over a new change MUST claim the name in the same act that fills it: it asks the OpenSpec command to create the named change and reads that command's own refusal of a name already held. It MUST NOT look for the name and then create it, and it MUST NOT create the change directory itself. The answer for a taken name names the change, names the path where the name is held, and says nothing was created.

#### Scenario: A name already held

- **WHEN** the door is asked to open a change whose change directory already stands
- **THEN** the door attempted exactly one claim, through the OpenSpec command
- **AND** the answer says the name already exists and names the path it is held at
- **AND** the answer reports that nothing was created
- **AND** the directory that stood keeps what it held

#### Scenario: A name nobody holds

- **WHEN** the door is asked to open a clean kebab-case name
- **THEN** the OpenSpec command is what creates it, in one call
- **AND** the answer reports the change created

Reason: the capability is renamed to planning-tools. Every requirement of it stands there under the same wording, with the retired word replaced.
