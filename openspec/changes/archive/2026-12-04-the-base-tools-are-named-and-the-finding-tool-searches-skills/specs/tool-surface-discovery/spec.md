## MODIFIED Requirements

### Requirement: The script door carries the tools the standing text names

The one tool declaration a script-only session is given SHALL describe the tool it is, the call form a script writes for it, and exactly the tools the standing text names - no catalog and no sentence the standing text already carries. It SHALL be filled from the part the standing text composes for that mode, and carry the call that reads a file, the call that finds a tool, the machine's base calls, and the sentence that the finding call is asked first.

#### Scenario: The two lists are read against each other

- **WHEN** the guard reads the tool names standing in the composed rules and the tool names carried by the script door's description
- **THEN** a name carried in one and missing from the other fails the guard, naming both lists

#### Scenario: The harness's own catalog is not carried beside the rules

- **WHEN** the description of the script door is composed for a session in the script-only mode
- **THEN** it names no finding globals and no tool the standing text does not name, and the request the run sends carries no second list of tools

#### Scenario: The ask-first sentence reaches the declaration

- **WHEN** the description of the script door is filled for a session in the script-only mode
- **THEN** it carries the call that reads a file, the call that finds a tool, the machine's base calls with the arguments their declarations carry, and the sentence that the finding call is asked first, and names no finding global and no catalog

### Requirement: The finding answer reaches the tools the script tool reports

The set the finding tool ranks SHALL be the tools the script tool reports to the run, and it SHALL hold the calls the standing text names at the step of calling a tool - `read`, `write`, `edit`, `bash`, `python`, `grep`, `find` and `ls` - each reached through the catalog group whose work that call answers. The order SHALL put first the tool whose own declaration answers the shape the request names, and a runner whose declaration names no such shape ranks below it.

#### Scenario: The calls the standing rules name are reachable through the finding answer

- **WHEN** a run asks the finding answer how to read a file, write a file, edit a file or run a command
- **THEN** the answer names `read`, `write`, `edit` or `bash` among the tools it shows, each with the arguments its own declaration carries

#### Scenario: A directory listing reaches the runners in the order their declarations answer it

- **WHEN** a run asks the finding answer for the way to list a directory
- **THEN** the answer shows `bash` above a runner whose own declaration names no listing shape, and names what it passed over

#### Scenario: A search call is reached by the work it answers

- **WHEN** a run asks the finding answer for the way to search text through the files of a directory, or for a file by the name it is written with
- **THEN** the answer names `grep` or `find` with the arguments that call's own declaration carries, and names the candidates it passed over

## ADDED Requirements

### Requirement: The finding answer names the skill that carries the work

When a run asks the finding tool for work that a skill of this machine carries, the answer SHALL name that skill with the path a run opens it by and a line of the situation its own description states. Skill lines SHALL stand after the tool lines, at two at most, inside the bound the answer keeps for its own text, and a query no skill fits SHALL name no skill.

#### Scenario: A run asks for work a skill carries

- **WHEN** a run asks the finding tool how to finish a step that needs more time than one run has
- **THEN** the answer names the skill that starts such a step as a background run of its own session, with the path a run opens it by

#### Scenario: A query fits a call and a skill

- **WHEN** a run asks for a call and a skill carries the work that call belongs to
- **THEN** the answer names the tool lines first and the skill lines after them, in one text, and names what it passed over

#### Scenario: No skill fits the question

- **WHEN** a query names work no skill of this machine carries
- **THEN** the answer names no skill and answers the tools as it did before the reading was added

### Requirement: Every call a session can write is named where its work is met

Each call a script of this machine may write SHALL be named in at least one place a run reaches for that work: the base line of the standing text, a catalog group the finding answer ranks from, the words a mechanism travels with when the step runs, or the body of a skill whose procedure uses it. A check SHALL name every such call with its place and fail on the calls no place carries.

#### Scenario: A call no place names

- **WHEN** a call a session can write stands in no base line, no catalog group, no mechanism sentence and no skill body
- **THEN** the check fails and names that call

#### Scenario: A call reached through the finding answer

- **WHEN** a call stands in a catalog group the finding answer ranks, and no skill body or standing line names it
- **THEN** the check counts the catalog group as its place and names it with the group
