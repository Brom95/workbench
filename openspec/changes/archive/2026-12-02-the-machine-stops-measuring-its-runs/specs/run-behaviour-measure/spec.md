# run-behaviour-measure delta

## REMOVED Requirements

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


### Requirement: The rules reading is answered when it is asked for

The workbench SHALL answer the reading over a run's rules only where someone asked for it: inside an analysis of that run the reader opened, or where a checklist row's Verify line names the reading. It SHALL NOT hand that reading, its verdicts or its window counts to a session at a boundary the machine marks on its own.

#### Scenario: A settled run is asked for nothing

- **WHEN** a session settles after working rows and no analysis was opened over it
- **THEN** the session is handed no verdicts, no window counts and no ask to name an outcome for a rule

#### Scenario: An opened analysis asks and the answer arrives

- **WHEN** the reader opens an analysis of a finished run and that analysis names the rules reading
- **THEN** the answer names each rule by number with its verdict and the trace quoted, and states no rule the reader did not write

#### Scenario: A row's criterion names the reading

- **WHEN** a checklist row's Verify line names a standing reading as the measurement that closes it
- **THEN** that reading runs for the row without a further ask, and its numbers arrive as the row's evidence
