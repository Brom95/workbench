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

### Requirement: Self-analysis is opened at a run boundary

The workbench SHALL carry its analysis skill into a run at each of the two boundaries the machine sees on its
own - the session's settle boundary, and a change this session moved into the archive - and SHALL name the
boundary that opened it. A boundary is met once per session: a session that has been handed the carry is not
handed it again at a later settle. Where neither boundary stands in a run, no body of the skill is carried and the
skill stands offered only.

#### Scenario: A session finishes its work

- **WHEN** a session that made tool calls reaches its settle boundary
- **THEN** the body of the analysis skill stands in the context the run is greeted with at that boundary, the
  settle boundary is named beside it, and the characters it cost that run are counted

#### Scenario: A session archived a change

- **WHEN** a session moved a change into the archive
- **THEN** the body of the analysis skill stands in that session's context, named with the archive boundary and
  the change moved

#### Scenario: Neither boundary stands, or the boundary was met already

- **WHEN** a session neither settles after work nor archives anything, or it settles again after being carried
- **THEN** no body of the skill is carried, and the standing measure counts that saving beside what the session
  still paid for the offer

### Requirement: A reported number names the window it was measured over and the window beside it

Every count the machine reports about its own runs SHALL carry the window it was counted over, and SHALL either
carry a second window to compare against or state that no window beside it exists. A fix with no window measured
after it landed has no evidence, and the reading says so rather than leaving the claim standing on the count
alone.

#### Scenario: A fix has a window after it

- **WHEN** the reading is given a date to split its records at
- **THEN** it prints each family counted over both sides with the script-call totals each side was measured over,
  and states which side is higher per thousand script calls

#### Scenario: A fix has no window after it

- **WHEN** the reading has only the window in which the fix was written
- **THEN** it says the comparison does not exist yet and names the boundary at which it will

### Requirement: Each standing rule is answered with a trace or named untraceable

For each rule in the machine's live rules text, the analysis SHALL name the observable trace that would show the
rule was kept, run that trace over the window it reports, and state for each rule whether the trace held, broke,
or cannot exist. A rule whose trace cannot exist is named with the characters it costs the machine and with what
follows from it: a check, a gate at the step, or a proposal to drop the rule. Restating the rule in another
paragraph is none of the three.

#### Scenario: A rule's trace broke in the window

- **WHEN** the trace for a rule fires inside the window the analysis reports
- **THEN** the analysis names the rule, how many times its trace broke, and quotes the shape of one breaking
  answer from the records

#### Scenario: A rule has no trace to run

- **WHEN** no observable trace exists for a rule
- **THEN** the analysis names the rule with its character cost, states that it is untraceable, and chooses between
  a check, a gate at the step, and a proposal to drop it

#### Scenario: A trace exists and is unwired

- **WHEN** a trace the machine already produces - a failure family, a draft file the run wrote before an answer, a
  search record - answers for a rule no test names
- **THEN** the analysis reports the rule kept or broken by that trace and names where the trace comes from

### Requirement: What an analysis writes at a boundary

An analysis the machine opened at its own boundary SHALL write at most one proposal per finding - the mistake, the reading that counted it and its count - carrying no task rows, in the store whose code the mistake lives in, and SHALL name the shape it recommends rather than working it.

#### Scenario: A finding repeats across sessions

- **WHEN** the analysis reads the same reason in three or more sessions
- **THEN** it writes one proposal with no task rows in the store whose code the mistake lives in, names the shape it recommends, and states that the change with rows waits for the reader's word

#### Scenario: The boundary hands both a carry and an offer

- **WHEN** a session reaches the settle boundary the analysis skill is carried at
- **THEN** the message the boundary hands states that the skill was carried, what the session may write there, and what it leaves unwritten

### Requirement: What waits for the reader's named word

Opening a change with task rows, working such rows, writing rules text and archiving a change SHALL stay the reader's named word, whatever an analysis found.

#### Scenario: A finding is worked without the reader's word

- **WHEN** an analysis would open a change with task rows, edit the rules text, or archive a change on its own
- **THEN** it does not, and the finding stands as a proposal waiting for his named word
