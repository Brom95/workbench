## MODIFIED Requirements

### Requirement: The kernel offers the analysis after a change is archived

The workbench kernel SHALL put a session analysis offer into the session that archived a change, naming the archived session's own use of its tools and of the rules it worked under as what the analysis reads, and the kinds of change an analysis may propose, and SHALL NOT start the analysis without the reader's word. The offer SHALL NOT name the archived change's checklist or work record as what the analysis reads.

#### Scenario: an archive leaves an offer behind
- **WHEN** a change with every task row closed is archived during a run
- **THEN** the session carries an offer naming the run's tool use and the rules it worked under as what the analysis reads, and the kinds of change it may propose: an extension, a change to an extension, a rule, a change to a rule, or nothing

#### Scenario: the change's own paperwork is not the subject
- **WHEN** the offer is composed for an archive
- **THEN** it names the archive's change and where it moved, and it says that the analysis does not read that change's checklist or work record

#### Scenario: declining costs nothing
- **WHEN** the reader does not ask for the analysis
- **THEN** no analysis runs, and the next archive offers again
