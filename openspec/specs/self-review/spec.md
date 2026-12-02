# self-review Specification

## Purpose

Keeps the reading of this machine's own runs in the machine rather than in one conversation. The failures a script run made are grouped by family, a mistake a finished change already guards is named as guarded, and a mistake that repeats with no guard over it is stated as the change it deserves. Writing that change, working it and archiving it stay the reader's act: the reading opens nothing and edits nothing.

## Requirements

### Requirement: A mistake a change already guards is named as guarded

The reading SHALL treat a family as covered only by finished work - a change that was archived, or one whose every
task row is closed - whose requirement text carries the guard, and SHALL name the change and the file it read.

#### Scenario: A change still being worked names the mistake

- **WHEN** a family appears in a proposal, or in the delta of a change whose rows are not all closed
- **THEN** the family is still owed a change, and the proposal is not told as coverage

#### Scenario: An archived change carries the guard

- **WHEN** the reading finds the family's guard words in the spec delta of an archived change
- **THEN** the answer names that change and the file it read, so the claim can be checked by hand

### Requirement: A repeated mistake becomes a proposal and nothing else

A family seen more than once and covered by nothing SHALL be stated as one proposal carrying the mistake, the reading
that counted it and its count; the reading SHALL write no code, edit no rules text, close no row, archive nothing and
put no task rows in the proposal it states.

#### Scenario: A family repeats and nothing covers it

- **WHEN** the reading has seen a family more than once with no covering change
- **THEN** the answer states the proposal that family deserves, with the count and the reading that produced it, and
  opens no change of its own

#### Scenario: A family is seen once

- **WHEN** the reading has seen a family a single time
- **THEN** no proposal is stated for it, and the family is reported with its count as a one-off

### Requirement: What waits for the reader's named word

Opening a change with task rows, working such rows, writing rules text and archiving a change SHALL stay the reader's named word, whatever an analysis found.

#### Scenario: A finding is worked without the reader's word

- **WHEN** an analysis would open a change with task rows, edit the rules text, or archive a change on its own
- **THEN** it does not, and the finding stands as a proposal waiting for his named word

### Requirement: The machine's own records are read inside an analysis the reader opened

The workbench SHALL read its own session records and group the failures a script run made by family only inside an analysis the reader opened, or where a checklist row's Verify line names the reading. The reading SHALL need no project directory, no running bridge and no live session, and SHALL run unchanged once it is asked for.

#### Scenario: A permitted analysis reads the records

- **WHEN** the reader opens an analysis of a finished run and that analysis names the records reading
- **THEN** the reading prints the records read, each family with its count, and the script-call totals the counts are measured against

#### Scenario: Nothing was opened and nothing is read

- **WHEN** a session settles after work and no analysis was opened over it
- **THEN** no reading of the session records runs, and no family count is printed or stored at that boundary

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
