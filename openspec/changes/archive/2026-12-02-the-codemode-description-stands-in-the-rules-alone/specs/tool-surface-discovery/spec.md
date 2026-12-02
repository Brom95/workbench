## MODIFIED Requirements

### Requirement: The finding answer names one tool or names bash

The workbench SHALL answer a request for a tool the session was not shown with exactly one tool - its name, its
argument names, its declared action words and the description its own declaration carries - or with the plain
statement that no tool fits and the work goes to `bash`. The answer SHALL NOT be a list, and it SHALL NOT leave the
run needing a second call to learn what the named tool does.

#### Scenario: A query fits one tool

- **WHEN** a run asks for the tool that answers a piece of work the session was not shown
- **THEN** the answer names that one tool with its arguments, its action words and the description its own
  declaration carries, and names the alternative it passed over

#### Scenario: No tool fits the work

- **WHEN** the work asked matches no tool the process reports
- **THEN** the answer says no tool fits and names `bash` as the way the work is done

#### Scenario: A query is too vague to answer

- **WHEN** a request names no work the machine can rank against its tools
- **THEN** the answer is refused naming what was missing, and no tool name is guessed

### Requirement: The standing text names the finding route, cheap first

The standing rules text a run is greeted with SHALL name the way to a tool the session was not shown as the one call
a script writes for it: `await tools.find_tool({ query })`. It SHALL NOT name a second finding call, a catalog of
tools beside it, or a measured size, window or count of those calls, and it SHALL name no fallback of its own - the
fallback stands in the finding answer's own text.

#### Scenario: The route is named as calls, cheap one first

- **WHEN** the standing rules name the way to a tool the session was not shown
- **THEN** they name the one-tool answer in the form a script writes and name no catalog beside them and no second
  finding call

#### Scenario: No price stands in the standing text

- **WHEN** the standing rules name the finding route
- **THEN** no measured figure of a route travels in that text, and a run that wants one takes it from a measure

#### Scenario: The fallback is named with the answer

- **WHEN** a run asks the finding answer and no reported tool fits the work
- **THEN** the answer names `bash` as the way the work is done, and the standing text carries no fallback line of its
  own

#### Scenario: A named call is one this session's script completes

- **WHEN** the standing rules name a call for the finding answer
- **THEN** a script of that session made with the named form returns a tool, and a form the script answers
  "is not defined" stands in no rule

## ADDED Requirements

### Requirement: The script door carries the tools the standing text names

The one tool declaration a script-only session is given SHALL describe the tool it is, the call form a script writes
for it, and exactly the tools the standing rules text names - no catalog and no sentence the standing text already
carries.

#### Scenario: The two lists are read against each other

- **WHEN** the guard reads the tool names standing in the composed rules and the tool names carried by the script
  door's description
- **THEN** a name carried in one and missing from the other fails the guard, naming both lists

#### Scenario: The harness's own catalog is not carried beside the rules

- **WHEN** the description of the script door is composed for a session in the script-only mode
- **THEN** it names no finding globals and no tool the standing rules do not name, and the request the run sends
  carries no second list of tools