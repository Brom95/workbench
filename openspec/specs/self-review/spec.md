# self-review Specification

## Purpose

Keeps the reading of this machine's own runs in the machine rather than in one conversation. The failures a script run made are grouped by family, a mistake a finished change already guards is named as guarded, and a mistake that repeats with no guard over it is stated as the change it deserves. Writing that change, working it and archiving it stay the reader's act: the reading opens nothing and edits nothing.

## Requirements

### Requirement: The machine's own repeated mistakes are read without being asked for

The workbench SHALL read the machine's own session records and group the failures a script run made by family,
counting only what a tool answered, and SHALL need no project directory, no running bridge and no live session to do
it.

#### Scenario: The reading runs on a machine with no project open

- **WHEN** the reading is run with only the session records and the store roots named
- **THEN** it prints the records read, each family with its count, and the script calls the counts are measured
  against

#### Scenario: A run talks about a mistake instead of making one

- **WHEN** a session record carries an assistant message quoting a failure the reading groups
- **THEN** that message is not counted as a failure, and the family's count comes from tool answers alone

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
