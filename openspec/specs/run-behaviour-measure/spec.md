# run-behaviour-measure Specification

## Purpose

The workbench measures its own runs instead of guessing about them: which tools a session called, how those answers came back, how often the same call was repeated, and what the standing rules cost on every request. The figures are what a decision about a rule or a tool is made from, so that a cut is proposed against what a run actually did rather than against what it was expected to do.

## Requirements

### Requirement: The machine measures what its runs do with tools

The workbench SHALL measure its own session records for behaviour - which tools a run called, how the answers
came back, how often the same call was repeated, and what the standing rules cost per request - SHALL print it
grouped by the month the records were written, and SHALL answer as a tool of the session as well as from a script.

#### Scenario: A run asks what its tools actually cost

- **WHEN** the measure is called with the action `tools`
- **THEN** it names each tool with its call count, its count of answers marked as errors, and its median and 90th
  percentile duration, for the month asked for

#### Scenario: A measurement written outside the repository is not needed

- **WHEN** a run needs the figures behind a claim about how its tools are used
- **THEN** it calls the measure, and the same figures are re-runnable from this repository rather than from a script
  written during the run

#### Scenario: Figures from two eras are not blended

- **WHEN** the records span months in which the tool surface had different names
- **THEN** each month is reported on its own, and no field mixes them into one number

### Requirement: The language of a message the reader was sent is measured

The workbench SHALL keep a reading over this machine's own sessions that takes the final messages a run sent the reader and names each message carrying a word written in another language's script than the sentence it stands in, message by message, with the word quoted.

#### Scenario: A stray word in another script is named

- **WHEN** a sent message carries a Han word inside a Cyrillic sentence, or a Latin stem carrying Cyrillic endings
- **THEN** the reading names the message and the word it carried

#### Scenario: The reading counts what it read

- **WHEN** the reading runs over this machine's sessions
- **THEN** it prints how many sent messages it read and how many carried such a word

### Requirement: The sweep names the tracked files nothing in the repository names

The workbench SHALL hold a sweep that reads the files a repository tracks and answers, per file, whether any other tracked file names it, saying for each candidate what kind of file it is and why no name was found. The sweep SHALL print its limits beside its candidates and SHALL NOT delete or change any file it reports.

#### Scenario: A candidate is reported with its kind and its reason

- **WHEN** a tracked file is named by no other tracked file
- **THEN** the answer names the file, its byte size, the kind the sweep inferred, and the reason no name was found

#### Scenario: A file found by its test at run time is not reported

- **WHEN** a test discovers a fixture by path rather than by naming the fixture file
- **THEN** the fixture is not listed as a candidate, and the answer says it was kept because the runner finds it

#### Scenario: The sweep touches nothing

- **WHEN** the sweep runs over a checkout
- **THEN** every tracked file stands with the same bytes it had before the run

### Requirement: The sweep reaches the directory above the stores

The sweep SHALL cover the directory that holds the stores as well as a store's own checkout, so a file belonging to no tool of any store is named where it stands.

#### Scenario: A stray file above the stores is named

- **WHEN** a file stands in the directory above the stores and no tracked file of any store names it
- **THEN** the answer names it with its size and its contents' shape, and says which stores were read

### Requirement: The machine counts the ways its calls come back failing

The workbench SHALL hold a measure that counts, per session and per window, the tool calls that returned
as failures and sorts them by class - the script that did not parse, the script that ran and faulted, the
argument the tool refused, the call cancelled or timed out, the edit that changed nothing - and SHALL name
the longest foreground call beside the total time waited.

#### Scenario: A failure class is a number, not a complaint

- **WHEN** calls in the window returned as failures
- **THEN** the answer names each class with how many calls it holds and how many calls were made at all

#### Scenario: A foreground step that outlived its bound is visible

- **WHEN** the window holds a call longer than the rest of the window's calls
- **THEN** the answer names that call with its time beside the total time the window waited

### Requirement: The rules a run worked under are answered against what the run did

A standing reading SHALL answer, for the rules the machine's rules text carries and over a window it names,
whether each rule held, broke, or has no trace that could show it, and SHALL quote the trace it ran rather than
restate the rule. A rule SHALL be matched to a trace by the shape of the action it governs from a fixed vocabulary
of what a run does, and a rule no trace can reach SHALL be named untraceable with the characters it costs.

#### Scenario: The reading states no rule of its own

- **WHEN** the reading answers the rules the machine carries
- **THEN** it quotes the reader's own rules text and names no rule the reader did not write, and no requirement of
  this capability states what a rule should say

#### Scenario: A rule whose trace shows a breach

- **WHEN** the reading covers a window in which the trace for a rule carries failures
- **THEN** the rule is answered broken, with its count, the reading that counted it and the trace named

#### Scenario: A rule no trace can reach

- **WHEN** the action shape a rule governs has no trace the machine produces
- **THEN** the rule is named untraceable beside the characters it costs, and one of three outcomes is named for it:
  a check a test can run, a gate at the step where the action happens, or a proposal to drop the rule

#### Scenario: A window that carried nothing the rule governs

- **WHEN** the trace a rule was matched to produced no event in the window the reading covered
- **THEN** the rule is named not measured, beside the shape it reached, and not as kept

### Requirement: The reconciliation meets the run at its boundaries

The answer about the rules SHALL reach the run at the boundaries the machine already fires - the end of a run and
the archive of a change - SHALL answer the trace of the run standing at that boundary rather than a window it did
not take part in, SHALL name the outcomes a run may take for a rule that broke and the window counts the standing
reading produced for it, and SHALL restate no rule's own text.

#### Scenario: A run closes a broken rule

- **WHEN** the reconciliation names a rule that broke in the window
- **THEN** the run answers which outcome it took - a check, a gate at the step, or a proposal to drop the rule - and
  the answer carries the count the repair is meant to move

#### Scenario: The reading is handed at a boundary the machine marks, not asked for afterwards

- **WHEN** a session settles at a boundary this machine marks - it worked a planning document, or it moved a change
  into the archive - and the reading over the trace of its own run names a rule that broke
- **THEN** the session is handed the reading over that trace - each rule named by number with its verdict and the
  trace quoted - beside the ask that it name the outcome it took, one further turn is asked for to answer it, and
  the ask is spent once per session

#### Scenario: A settle that marks no boundary is still read, and is asked for nothing

- **WHEN** a session settles having worked no planning document and archived no change, and its own trace broke a
  rule
- **THEN** the counts and the verdicts are written where the machine's own journal can be read afterwards, the line
  says that nothing was handed and which boundary was missing, and no further turn is asked of that run

#### Scenario: The line says the hand it actually made

- **WHEN** the boundary states its reading in the journal
- **THEN** the line says whether the entry was handed, and when it was not, says why - the boundary was unmarked,
  or the session had already been asked once

#### Scenario: The counts a repair is meant to move travel with the answer

- **WHEN** the boundary hands a run the reading over its own trace
- **THEN** the answer carries, for each rule, the counts the standing reading produced over the window it names,
  the reading that counted them and the moment it was taken, and says which ask produces a fresh one

#### Scenario: Counts counted over another rules text are named as that text's

- **WHEN** the standing answer the boundary reads was taken over a rules text other than the one the run carries
- **THEN** the answer names it as another text's counts, with its rule count and its characters, and attributes
  none of them to the rules the run is carrying
#### Scenario: A run that broke nothing is not asked to close anything

- **WHEN** the reading over the trace of a run names no rule that broke
- **THEN** no ask is handed at that boundary, and the counts the reading reached are written where the machine's
  own journal can be read afterwards
