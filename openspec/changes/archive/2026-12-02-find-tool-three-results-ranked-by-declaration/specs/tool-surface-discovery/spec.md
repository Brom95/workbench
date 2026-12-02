# tool-surface-discovery delta

## REMOVED Requirements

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

Reason: the reader's word of 2026-12-03 is that the finding answer gives up to three results. The requirement
returns as "The finding answer names up to three tools or names bash", carrying its no-fit and too-vague cases
word for word, so the archive shows the move instead of editing the text that stood.

## ADDED Requirements

### Requirement: The finding answer names up to three tools or names bash

The workbench SHALL answer a request for a tool the session was not shown with up to three of the tools its ranking reached for that work, each named with its argument names, its declared action words and the description its own declaration carries, or with the plain statement that no tool fits and the work goes to `bash`. The answer SHALL name the candidates it passed over, and SHALL NOT leave the run needing a second call to learn what a named tool does.

#### Scenario: A query reaches several candidates

- **WHEN** a run asks for the tool that answers a piece of work the session was not shown and its ranking reaches
  more than one tool
- **THEN** the answer names up to three of them in the order the ranking put them, each with its arguments, its
  action words and the description its own declaration carries, and names the candidates it passed over

#### Scenario: No tool fits the work

- **WHEN** the work asked matches no tool the process reports
- **THEN** the answer says no tool fits and names `bash` as the way the work is done

#### Scenario: A query is too vague to answer

- **WHEN** a request names no work the machine can rank against its tools
- **THEN** the answer is refused naming what was missing, and no tool name is guessed

### Requirement: The finding answer names what its own bound left out

The finding answer SHALL keep its own text inside the bound the machine holds for what one call puts in a request, and when the candidates it would show cross that bound it SHALL show the ones that fit, name each one it left out and state the bound it stopped at.

#### Scenario: The candidates cross the bound the answer holds

- **WHEN** naming every candidate the ranking reached would carry the answer past the bound its own text holds
- **THEN** the answer shows the candidates that fit inside the bound, names each candidate it left out and says the
  bound it stopped at

## MODIFIED Requirements

### Requirement: The standing text names the finding route, cheap first

The standing rules text a run is greeted with SHALL name the way to a tool the session was not shown as the one call
a script writes for it: `await tools.find_tool({ query })`. It SHALL NOT name a second finding call, a catalog of
tools beside it, or a measured size, window or count of those calls, and it SHALL name no fallback of its own - the
fallback stands in the finding answer's own text.

#### Scenario: The route is named as calls, cheap one first

- **WHEN** the standing rules name the way to a tool the session was not shown
- **THEN** they name the finding answer in the form a script writes and name no catalog beside them and no second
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

### Requirement: One door answers the finding work and the tool surface

The workbench SHALL answer the work of finding a tool, of reading the tool surface the process reports, and of
offering a rule sentence for the reader's text under one door with named action words. A call that names no action
word SHALL get the finding answer, and the surface reading and the offer SHALL be reached only when the call names
one. The machine SHALL NOT register a second tool for the same work.

#### Scenario: A call names no action word

- **WHEN** a run asks for the tool that answers a piece of work and names no action word
- **THEN** the answer is the finding answer: up to three tools, each with its arguments, its action words and its
  description, or the plain statement that no tool fits and the work goes to `bash`

#### Scenario: A run asks what the process reports

- **WHEN** the call names the surface reading
- **THEN** the answer names the tools the process reports with their arguments and with whether the session is
  shown each one

#### Scenario: A second door for the same work is registered

- **WHEN** the tool set the machine reports holds another tool whose work is finding a tool
- **THEN** the check fails naming the extra name and the work it duplicates
