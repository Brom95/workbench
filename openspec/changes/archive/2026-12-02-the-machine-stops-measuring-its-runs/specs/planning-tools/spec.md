# planning-tools delta

## REMOVED Requirements

### Requirement: A planning tool or a standing measure names a path that opens from its own repository

The tool text this unit shows and the pointers its standing measures print SHALL name paths inside the repository
that holds them - `measure/` for the readings, `units/workbench/` for the unit - and a guard SHALL fail when a
script under `measure/` names a path its own repository does not hold.

#### Scenario: A measure script names a path from the layout it moved out of

- **WHEN** a script under `measure/` carries a usage line or an import naming a path outside this repository
- **THEN** the guard names the file, the line, the path it found, and where that script actually stands

#### Scenario: A report points at a deeper reading by path

- **WHEN** a reading prints the path of another reading as the way to go deeper
- **THEN** the named path opens from the repository root the report was run in


### Requirement: The tool-text budget is measured over the tools of the repository that registers them

Each repository SHALL measure the composed tool text - the registered description with the naming text it carries,
plus every parameter description - of the tools it registers, state its own bound, and fail its own guard when a
tool or the total of them passes that bound. The figure of one repository is not the bound of the other.

#### Scenario: A tool's composed text passes this unit's bound

- **WHEN** a tool's composed text grows past the per-tool bound this repository states, or the tools together pass
  the total bound
- **THEN** the guard names the tool by name and by figure, or names the total and the bound it passed

#### Scenario: The tools of two repositories are measured twice, each in its own suite

- **WHEN** a run asks what one repository's surface costs
- **THEN** the answer counts that repository's tools only, and the other repository's tools are counted by that
  repository's own guard

## ADDED Requirements
### Requirement: A planning tool names a path that opens from its own repository

The tool text this unit shows SHALL name paths inside the repository that holds them - the unit stands under units/workbench/ - and a guard SHALL fail when a file the unit shows names a path its own repository does not hold.

#### Scenario: A tool text names a path from the layout it moved out of

- **WHEN** a tool description or a unit file carries a path outside the repository that holds it
- **THEN** the guard names the file, the line, the path it found, and where that file actually stands
