## ADDED Requirements

### Requirement: Which tools a run called and which it never called is answered over a named window

The workbench SHALL answer, over a window it names and out of the records of its own runs, which registered tools any run called and how often, which registered tools no run called, and how often the work of a called tool was done through the shell instead, naming the reading that counted each figure.

#### Scenario: A tool no run called is named with its zero

- **WHEN** the window holds no call of a registered tool
- **THEN** the answer names that tool with its zero and the window it was read over, and says whether the tool was declared to the model

#### Scenario: A tool's job done through the shell stands beside the tool

- **WHEN** the window holds a shell step whose command repeats the work a registered tool answers
- **THEN** the answer names the tool, the shell step and the count of such steps over that window

#### Scenario: The figures are counts of records, not of what a run said

- **WHEN** the answer states a count
- **THEN** it names the reading that counted it and the ground it walked, and states no figure read off a run's own description of itself

### Requirement: A tool no run called reaches a decision someone owns

When a reading names a registered tool that no run in the window called, the workbench SHALL attach to it one of three outcomes - a window re-read showing the tool is needed, a narrower tool replacing it, or its removal - and SHALL name whose hands hold that decision, taking nothing out of the surface itself.

#### Scenario: The name carries an outcome and a holder

- **WHEN** the reading names a tool the window never called
- **THEN** the answer states one of the three outcomes beside the name and says whose word the removal or the keeping is

#### Scenario: The reading takes no tool away

- **WHEN** a tool is named as uncalled
- **THEN** the surface still carries it, and the change that would take it out stands as a separate decision in the record
