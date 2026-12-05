## MODIFIED Requirements

### Requirement: Composed standing text names no tool hidden from the run

The standing rules an extension composes SHALL name, at the step of calling a tool, the call a script writes to read a file, the call it writes for the finding answer, and the machine's base calls - the shell call, the two file calls, the machine's own script call and the harness's three search calls. The composed text SHALL NOT name any other tool the session is not shown; a rule about such a tool names the finding answer that reaches it instead.

#### Scenario: A rule concerns a tool the session is not shown

- **WHEN** a standing rule is written about a tool that is registered deferred
- **THEN** the composed text names the work that tool answers through the finding answer instead of naming it, and the guard that reads the composed text names every tool name it finds standing there besides the calls the machine names at the step of calling a tool

#### Scenario: A tool joins or leaves the deferred set

- **WHEN** a tool is added to or dropped from the deferred set
- **THEN** no standing rule has to change to keep the name true, because no standing rule carried it

#### Scenario: A name is left in the standing text

- **WHEN** a composed rule prints the name of a tool that is none of the calls the machine names at the step of calling a tool
- **THEN** the guard reading the composed text fails and names that tool, because a name the session is not shown goes stale the day a tool is added or dropped and is paid on every request of every project the extension is loaded in

#### Scenario: The base calls stand in the part a run is greeted with

- **WHEN** the machine composes the call-shape part for a session that writes its calls from a script
- **THEN** the part names each base call in the form a script writes it, with the arguments that call's own declaration carries, and the description of the script door carries the same calls

#### Scenario: A base call the process does not report

- **WHEN** the composition weighs the base calls against the calls the process reports and one of them is absent
- **THEN** the machine's own log names that call, and the text a run is greeted with is composed once rather than rewritten per session
