## ADDED Requirements

### Requirement: An analysis offer names its aim and the skill it points at

The session analysis offer the workbench kernel composes SHALL state what an analysis is for - that the harness it stands in works faster and fails less - and SHALL name the skill that carries how an analysis is run, so that a run reads the method instead of recalling it during the analysis.

#### Scenario: the aim travels with the offer
- **WHEN** the offer is composed for an archive
- **THEN** it states that the analysis is aimed at a harness that works faster and fails less

#### Scenario: the method is named, not assumed
- **WHEN** the offer is composed for an archive
- **THEN** it names the skill the run reads before analysing

### Requirement: A skill carries how a session analysis is aimed

The workbench SHALL ship a skill stating how a session analysis is run and what it is aimed at. The skill SHALL state its aim in its first lines - that what an analysis finds makes the harness work faster and fail less - SHALL name what the analysis reads from the session's own record, and SHALL name the shapes an outcome takes. The skill SHALL NOT be a report on a run's conduct, and the machine's rules file SHALL gain no copy of it.

#### Scenario: the aim is the first thing the skill states
- **WHEN** a run reads the skill before an analysis
- **THEN** its first lines name the aim of a harness that works faster and fails less, and what to read in the session's own record to measure it

#### Scenario: a finding that is not worth a change ends in nothing
- **WHEN** the analysis finds no friction it could remove
- **THEN** it says so, and no rule, extension or measurement is opened for the sake of the analysis itself

#### Scenario: the method stays out of the standing prompt
- **WHEN** this change is archived
- **THEN** the machine's rules file holds no analysis rule, and the rules-length guard stands where it stood before