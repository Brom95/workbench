## MODIFIED Requirements

### Requirement: A skill carries how a session analysis is aimed

The workbench SHALL ship a skill stating how a session analysis is run and what it is aimed at. The skill SHALL state its aim in its first lines - that what an analysis finds makes the harness work faster and fail less - SHALL name what the analysis reads from the session's own record, SHALL name the shapes an outcome takes, and SHALL state how a finding is reported: by what stops happening in the harness once it is worked.

#### Scenario: the aim is the first thing the skill states
- **WHEN** a run reads the skill before an analysis
- **THEN** its first lines name the aim of a harness that works faster and fails less, and what to read in the session's own record to measure it

#### Scenario: a finding is reported by what it changes
- **WHEN** the analysis reports a finding to the reader
- **THEN** the finding is named by what stops happening in the harness once it is worked, and the reading it came from is named beside it

#### Scenario: what was not proposed is said
- **WHEN** the analysis looks at a mechanism and decides against changing it
- **THEN** the report says that mechanism was considered and left alone, and why

#### Scenario: a finding that is not worth a change ends in nothing
- **WHEN** the analysis finds no friction it could remove
- **THEN** it says so, and no rule, extension or measurement is opened for the sake of the analysis itself

#### Scenario: the skill is not a conduct report
- **WHEN** the skill describes the rules a run worked under
- **THEN** it reads them as the setting the run acted in, not as a summary of whether it obeyed

#### Scenario: the method stays out of the standing prompt
- **WHEN** this change is archived
- **THEN** the machine's rules file holds no analysis rule, and the rules-length guard stands where it stood before