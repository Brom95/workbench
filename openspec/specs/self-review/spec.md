# self-review Specification

## Purpose

Keeps the reading of this machine's own runs in the machine rather than in one conversation. The failures a script run made are grouped by family, a mistake a finished change already guards is named as guarded, and a mistake that repeats with no guard over it is stated as the change it deserves. Writing that change, working it and archiving it stay the reader's act: the reading opens nothing and edits nothing.

## Requirements

### Requirement: The machine's own repeated mistakes are read without being asked for

The workbench SHALL read the machine's own session records and group the failures a script run made by family, counting only what a tool answered, and SHALL need no project directory, no running bridge and no live session to do it. Each family SHALL be counted by patterns matching the shape its name claims, an answer is counted in the first family whose shape it carries, and a plain reading of an absent path is not a family a proposal is owed for.

#### Scenario: The reading runs on a machine with no project open

- **WHEN** the reading is run with only the session records and the store roots named
- **THEN** it prints the records read, each family with its count, and the script calls the counts are measured
  against

#### Scenario: A run talks about a mistake instead of making one

- **WHEN** a session record carries an assistant message quoting a failure the reading groups
- **THEN** that message is not counted as a failure, and the family's count comes from tool answers alone

#### Scenario: A tool answer reports a path that is not there

- **WHEN** a tool answer says only that a path could not be found - `No such file or directory`, `ENOENT`, `cannot
  access` - and carries no shape of a measurement that did not execute
- **THEN** the answer is counted as a plain reading of an absent path, no family is counted for it, and no proposal is
  offered for it

#### Scenario: An instrument could not load or a test command found nothing to run

- **WHEN** a tool answer carries one of the shapes the family names: a module the instrument could not load, a run
  stopped while it executed by a path that is not there, a test command that found nothing to run
- **THEN** it is counted in the family named for a measure that could not run

#### Scenario: An answer carries the shape of two families

- **WHEN** a tool answer matches the quoting family and the family named for a measure that could not run
- **THEN** it is counted once, in the first of the two, and the second family's count does not carry it

#### Scenario: A family's claim is checked where it was counted

- **WHEN** the reading is asked for one family by name
- **THEN** it prints the tool answers that family matched, up to three of them, so the claim about what the family
  counts is read from the reading itself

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

### Requirement: The reading states behaviour as well as failures

The reading of the machine's own runs SHALL state what the runs did with their tools - the share of shell work, the
calls repeated with the same arguments, the answers that came back not ok, and the wall time a question to the reader
cost - beside the failure families it already groups, and SHALL name the source it read.

#### Scenario: A family and a behaviour figure come from one reading

- **WHEN** the reading is run over the machine's records
- **THEN** the answer carries the failure families with their counts and the behaviour figures, both naming the
  records they were measured over

#### Scenario: A claim about tool use is checked by re-running the reading

- **WHEN** a change cites a figure about how a tool is used
- **THEN** the figure is re-printed by the reading from this repository, and a difference between the cited figure and
  the printed one is treated as a defect of the measure or of the claim
