## REMOVED Requirements

### Requirement: The machine's own repeated mistakes are read without being asked for
**Reason**: Reading the machine's records unprompted is the counting the reader cancelled on 2026-12-01; what the reading counts stays worth keeping.
**Migration**: "The machine's own records are read inside an analysis the reader opened" and "The failure families are counted from tool answers alone", both added by this change, carry what is counted and move when the counting runs.

### Requirement: Self-analysis is opened at a run boundary
**Reason**: Carrying the body of the analysis skill into a session is the machine opening an analysis of a run it was never asked to analyse.
**Migration**: "No boundary carries or offers the analysis skill", added by this change, states what the two boundaries hand instead; the standing requirement "A boundary hands the run no work it was not asked for" (`openspec/specs/agent-tool-review/spec.md:1389`, added on the reader's word of 2026-11-30) already forbids an offer at a boundary, and this change leaves it standing.

### Requirement: What an analysis writes at a boundary
**Reason**: The requirement describes an analysis the machine opened at its own boundary; after this change no analysis stands opened by the machine.
**Migration**: "What an opened analysis writes", added by this change, keeps one proposal per finding with no task rows and names what a boundary leaves unwritten.

## ADDED Requirements

### Requirement: The machine's own records are read inside an analysis the reader opened

The workbench SHALL read its own session records and group the failures a script run made by family only inside an analysis the reader opened, or where a checklist row's Verify line names the reading. The reading SHALL need no project directory, no running bridge and no live session, and SHALL run unchanged once it is asked for.

#### Scenario: A permitted analysis reads the records

- **WHEN** the reader opens an analysis of a finished run and that analysis names the records reading
- **THEN** the reading prints the records read, each family with its count, and the script-call totals the counts are measured against

#### Scenario: Nothing was opened and nothing is read

- **WHEN** a session settles after work and no analysis was opened over it
- **THEN** no reading of the session records runs, and no family count is printed or stored at that boundary

### Requirement: The failure families are counted from tool answers alone

The reading SHALL count an answer in the first family whose pattern shape it carries, SHALL NOT count a message that only quotes a failure, and SHALL treat a tool answer reporting an absent path as a plain reading rather than a family a proposal is owed for.

#### Scenario: A run talks about a mistake instead of making one

- **WHEN** a session record carries an assistant message quoting a failure the reading groups
- **THEN** that message is not counted as a failure, and the family's count comes from tool answers alone

#### Scenario: A tool answer reports a path that is not there

- **WHEN** a tool answer says only that a path could not be found - `No such file or directory`, `ENOENT`, `cannot access` - and carries no shape of a measurement that did not execute
- **THEN** the answer is counted as a plain reading of an absent path, no family is counted for it, and no proposal is offered for it

#### Scenario: An answer carries the shape of two families

- **WHEN** a tool answer matches the quoting family and the family named for a measure that could not run
- **THEN** it is counted once, in the first of the two, and the second family's count does not carry it

#### Scenario: A family's claim is checked where it was counted

- **WHEN** the reading is asked for one family by name
- **THEN** it prints the tool answers that family matched, up to three of them, so the claim about what the family counts is read from the reading itself

### Requirement: No boundary carries or offers the analysis skill

The workbench SHALL carry no body of its analysis skill into a session at the settle boundary or at the archive of a change this session moved, and SHALL offer the analysis to no run at either boundary. The skill reaches a run by name alone: the machine rules text the installer writes names the skill that stands for a finished run, and the body of the skill is read inside an analysis the reader opened.

#### Scenario: A session finishes its work

- **WHEN** a session that made tool calls reaches its settle boundary
- **THEN** no body of the analysis skill enters that session's context, and no entry at that boundary offers an analysis

#### Scenario: A session archived a change

- **WHEN** a session moved a change into the archive
- **THEN** the answer of the call names the directory the change moved into and carries no analysis sentence, the archive stands in the machine's own log, and nothing at the boundary offers an analysis

#### Scenario: The reader names the analysis

- **WHEN** the reader opens an analysis of a finished run
- **THEN** the body of the skill stands in that analysis, and the measures it names run inside the same permission

### Requirement: What an opened analysis writes

An analysis the reader opened SHALL write at most one proposal per finding - the mistake, the reading that counted it and its count - carrying no task rows, in the store whose code the mistake lives in, and SHALL name the shape it recommends rather than working it. A boundary the machine marks on its own SHALL write no finding and no proposal.

#### Scenario: A finding repeats across sessions

- **WHEN** the analysis reads the same reason in three or more sessions
- **THEN** it writes one proposal with no task rows in the store whose code the mistake lives in, names the shape it recommends, and states that the change with rows waits for the reader's word

#### Scenario: A settle the reader did not open anything at

- **WHEN** a session reaches its settle boundary and the reader never opened an analysis of it
- **THEN** no finding, proposal or count is written there, and the machine's own log names that the analysis starts on the reader's word
