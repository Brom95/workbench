## REMOVED Requirements

### Requirement: The kernel offers the analysis after a change is archived

The workbench kernel SHALL put a session analysis offer into the session that archived a change, naming the archived session's own use of its tools and of the rules it worked under as what the analysis reads, and the kinds of change an analysis may propose, and SHALL NOT start the analysis without the reader's word. The offer SHALL NOT name the archived change's checklist or work record as what the analysis reads.

Reason: the reader's word of 2026-11-30 - nothing is offered to the agent automatically at a boundary; an automatic appeal to him stands only as a question. The offer handed the run work at the boundary ("open work here, not something to be asked for"), and in the run this change was opened in it produced three change proposals no one asked for.

## ADDED Requirements

### Requirement: A boundary hands the run no work it was not asked for

The workbench kernel SHALL NOT hand a settling session an entry that offers an analysis or names reading and proposing as work owed at a boundary, and SHALL send nothing to the reader on its own. The answer of a call that archives a change names where that change moved and carries no sentence about an analysis, and the archive stands recorded in the machine's own log.

#### Scenario: an archive leaves no offer

- **WHEN** a change is archived during a run and the run reaches its settle boundary
- **THEN** the session is handed no entry of the analysis-offer kind, and no text at that boundary names reading the run's own tool use or writing proposals as work it owes

#### Scenario: the archive answer says where the change moved and nothing else

- **WHEN** a call archives a change whose rows are all closed
- **THEN** its answer names the change and the archive directory it moved into, and carries no sentence about an analysis and no mark that an analysis was offered

#### Scenario: the fact of the archive stays readable

- **WHEN** an archive happened in a run that was handed no offer
- **THEN** the machine's own log names the archived change and that the analysis starts on the reader's word

#### Scenario: nothing leaves to the reader by itself

- **WHEN** any boundary the kernel marks stands in a run
- **THEN** no message reaches the reader from the kernel, and the only route a message to him takes is a call the run makes itself
