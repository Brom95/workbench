## ADDED Requirements

### Requirement: A tool the process reports is reached by its own whole name

The finding answer SHALL reach a tool the process reports when the question names that tool by the name the
process reports, separators of the name and of the question folded the one way, and the whole name is met - not
a part of it. The reading SHALL stand over every tool the process reports, whether or not a catalog group carries
it. A check SHALL fail on a reported tool that a question of its whole name does not reach.

#### Scenario: A name with a separator is asked whole

- **WHEN** a run asks the finding answer with the whole name of a tool whose name carries a separator
- **THEN** the answer names that tool with the arguments its own declaration carries, and names the candidates it passed over

#### Scenario: A tool no catalog group carries is still reached

- **WHEN** the question names by its whole name a tool the process reports that no catalog group carries
- **THEN** the answer names that tool, and no tool the question did not name stands in its place

#### Scenario: Part of a name reaches nothing by the name reading

- **WHEN** the question names only part of a tool's name - one word of a two-word name
- **THEN** the name reading scores no tool by that word alone, and the answer stands on the work words it reached

### Requirement: The work of writing a standing rule reaches the rules tool

A catalog group the finding answer ranks from SHALL carry the rules tool, its work stated as writing one standing
rule into a rules text. A question of that work SHALL name the rules tool among the tools the answer shows.

#### Scenario: The work is asked in words

- **WHEN** a run asks the finding answer how to write one standing rule into a rules text
- **THEN** the answer names the rules tool with the arguments its own declaration carries

#### Scenario: The catalog line names only declared arguments

- **WHEN** the composed catalog prints the group's line
- **THEN** the line names no argument the rules tool's own declaration does not carry
