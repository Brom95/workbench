## MODIFIED Requirements

### Requirement: The finding answer names up to three tools or names bash

The workbench SHALL answer a request for a tool the session was not shown with up to three of the tools its ranking
reached for that work, each named with its argument names, its declared action words and the description its own
declaration carries, or with the plain statement that no tool fits and the work goes to `bash`. The answer SHALL name
the candidates it passed over, and SHALL NOT leave the run needing a second call to learn what a named tool does.

#### Scenario: A query reaches several candidates

- **WHEN** a run asks for the tool that answers a piece of work the session was not shown and its ranking reaches
  more than one tool
- **THEN** the answer names up to three of them in the order the ranking put them, each with its arguments, its
  action words and the description its own declaration carries, and names the candidates it passed over

#### Scenario: No tool fits the work

- **WHEN** the work asked matches no tool the process reports
- **THEN** the answer says no tool fits and names `bash` as the way the work is done, and names the candidates its
  ranking reached and did not show

#### Scenario: A query is too vague to answer

- **WHEN** a request names no work the machine can rank against its tools
- **THEN** the answer is refused naming what was missing, and no tool name is guessed

### Requirement: The finding answer names what its own bound left out

The finding answer SHALL keep its own text inside the bound the machine holds for what one call puts in a request,
and when the candidates it would show cross that bound it SHALL show the ones that fit, name each one it left out
and state the bound it stopped at - in the answer that names tools and in the answer that says no tool fits.

#### Scenario: The candidates cross the bound the answer holds

- **WHEN** naming every candidate the ranking reached would carry the answer past the bound its own text holds
- **THEN** the answer shows the candidates that fit inside the bound, names each candidate it left out and says the
  bound it stopped at

#### Scenario: The answer that names no fitting tool still names its left-out candidates

- **WHEN** no tool fits the work asked and the ranking reached candidates it cannot all name
- **THEN** the answer names `bash`, names the candidates it left out inside its bound, and states the bound

## ADDED Requirements

### Requirement: The finding answer reaches the tools the script tool reports

The set the finding tool ranks SHALL be the tools the script tool reports to the run, and it SHALL hold the calls the
standing rules name - `read`, `write`, `edit`, `bash`. The order SHALL put first the tool whose own declaration
answers the shape the request names, and a runner whose declaration names no such shape ranks below it.

#### Scenario: The calls the standing rules name are reachable through the finding answer

- **WHEN** a run asks the finding answer how to read a file, write a file, edit a file or run a command
- **THEN** the answer names `read`, `write`, `edit` or `bash` among the tools it shows, each with the arguments its
  own declaration carries

#### Scenario: A directory listing reaches the runners in the order their declarations answer it

- **WHEN** a run asks the finding answer for the way to list a directory
- **THEN** the answer shows `bash` above a runner whose own declaration names no listing shape, and names what it
  passed over
