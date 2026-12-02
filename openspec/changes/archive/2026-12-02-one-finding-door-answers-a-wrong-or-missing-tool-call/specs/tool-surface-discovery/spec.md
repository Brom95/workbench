## MODIFIED Requirements

### Requirement: The script door carries the tools the standing text names

The one tool declaration a script-only session is given SHALL describe the tool it is, the call form a script writes
for it, and exactly the tools the standing rules text names - no catalog and no sentence the standing text already
carries. The text that fills it SHALL be the machine rules text, and it SHALL carry the call that reads a file, the
call that finds a tool, and the sentence that the finding call is asked before the run writes the work another way.

#### Scenario: The two lists are read against each other

- **WHEN** the guard reads the tool names standing in the composed rules and the tool names carried by the script
  door's description
- **THEN** a name carried in one and missing from the other fails the guard, naming both lists

#### Scenario: The harness's own catalog is not carried beside the rules

- **WHEN** the description of the script door is composed for a session in the script-only mode
- **THEN** it names no finding globals and no tool the standing rules do not name, and the request the run sends
  carries no second list of tools

#### Scenario: The ask-first sentence reaches the declaration

- **WHEN** the description of the script door is filled for a session in the script-only mode
- **THEN** it carries the call that reads a file, the call that finds a tool and the sentence that the finding call
  is asked first, and names no finding global and no catalog

## ADDED Requirements

### Requirement: One door answers the finding work and the tool surface

The workbench SHALL answer the work of finding a tool, of reading the tool surface the process reports, and of
offering a rule sentence for the reader's text under one door with named action words. A call that names no action
word SHALL get the finding answer, and the surface reading and the offer SHALL be reached only when the call names
one. The machine SHALL NOT register a second tool for the same work.

#### Scenario: A call names no action word

- **WHEN** a run asks for the tool that answers a piece of work and names no action word
- **THEN** the answer is the finding answer: one tool with its arguments, its action words and its description, or
  the plain statement that no tool fits and the work goes to `bash`

#### Scenario: A run asks what the process reports

- **WHEN** the call names the surface reading
- **THEN** the answer names the tools the process reports with their arguments and with whether the session is
  shown each one

#### Scenario: A second door for the same work is registered

- **WHEN** the tool set the machine reports holds another tool whose work is finding a tool
- **THEN** the check fails naming the extra name and the work it duplicates
