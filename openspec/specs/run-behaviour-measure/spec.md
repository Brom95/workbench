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
