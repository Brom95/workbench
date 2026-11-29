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
