# Spec Delta

## MODIFIED Requirements

### Requirement: The finding answer names up to three tools or names bash

The workbench SHALL answer a request for a tool the session was not shown with up to three of the tools its ranking
reached for that work, each named with its argument names, its declared action words, the description its own
declaration carries and its signature, or with the plain statement that no tool fits and the work goes to `bash`.
The answer SHALL name the candidates it passed over, and SHALL NOT leave the run needing a second call to learn what
a named tool does.

#### Scenario: A query reaches several candidates

- **WHEN** a run asks for the tool that answers a piece of work the session was not shown and its ranking reaches
  more than one tool
- **THEN** the answer names up to three of them in the order the ranking put them, each with its arguments, its
  action words, the description its own declaration carries and its signature, and names the candidates it passed over

#### Scenario: No tool fits the work

- **WHEN** the work asked matches no tool the process reports
- **THEN** the answer says no tool fits and names `bash` as the way the work is done, and names the candidates its
  ranking reached and did not show

#### Scenario: A query is too vague to answer

- **WHEN** a request names no work the machine can rank against its tools
- **THEN** the answer is refused naming what was missing, and no tool name is guessed

### Requirement: A tool the process reports is reached by its own whole name

The finding answer SHALL reach a tool the process reports when the question names that tool by its name in any
spelling - the whole name, a namespace-prefixed form, or a `__`-suffixed form, with separators folded one way - and
names it with its whole documentation and signature. The reading SHALL stand over every tool the process reports,
whether or not a catalog group carries it. A check SHALL fail on a reported tool that a question of its whole name
does not reach.

#### Scenario: A name with a separator is asked whole

- **WHEN** a run asks the finding answer with the whole name of a tool whose name carries a separator
- **THEN** the answer names that tool with the arguments its own declaration carries and its signature, and names the
  candidates it passed over

#### Scenario: A tool no catalog group carries is still reached

- **WHEN** the question names by its whole name a tool the process reports that no catalog group carries
- **THEN** the answer names that tool with its documentation and signature, and no tool the question did not name
  stands in its place

#### Scenario: Part of a name reaches nothing by the name reading

- **WHEN** the question names only a plain word of a tool's name that carries no `__` separator
- **THEN** the name reading scores no tool by that word alone, and the answer stands on the work words it reached

#### Scenario: A namespace-prefixed or suffixed form reaches the tool

- **WHEN** the question names a tool by a namespace-prefixed form or a `__`-suffixed form of its name
- **THEN** the answer names that tool with its documentation and signature, and names the candidates it passed over

## ADDED Requirements

### Requirement: The finding answer reaches a catalog group

The workbench SHALL reach a catalog group when the question names that group by its work, and SHALL name the group's
tools with their signatures or an index of them. A group the catalog does not carry SHALL still be reached.

#### Scenario: A catalog group is reached by its work

- **WHEN** a run asks the finding answer for a catalog group by its work
- **THEN** the answer names the group's tools with their signatures, or an index of them, and names the candidates it
  passed over

#### Scenario: A group is reached in another spelling

- **WHEN** a run asks the finding answer for a catalog group, written in any spelling
- **THEN** the answer reaches that group and names its tools with their signatures

#### Scenario: No group fits the question

- **WHEN** the question names a catalog group the process does not carry
- **THEN** the answer says no group fits and names the candidates its reading reached and did not show
