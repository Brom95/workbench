## Purpose

What the machine knows about the tools extensions other than the workbench register, and what it offers the reader from that knowledge. The capability covers reading the foreign tool surface from the running process and turning a tool worth naming into one rule sentence for the reader's own rules text.

## ADDED Requirements

### Requirement: The machine reads the tools other extensions declare

The workbench SHALL read the tools registered by extensions other than itself from the running process - name, the arguments its declaration carries, and whether the session is shown that tool - and SHALL answer which of them a run can call today.

#### Scenario: Other extensions register tools

- **WHEN** a session's process reports tools registered by extensions the workbench did not write
- **THEN** the answer names each tool with its arguments and with the state the process reports for it

#### Scenario: The machine runs alone

- **WHEN** a session's process reports no tool outside the workbench
- **THEN** the answer says the machine registers nothing else and names no tool

### Requirement: A foreign tool worth naming is offered as a rule for the reader's text

When a tool registered outside the workbench answers work a run of this machine actually does in the shell or through the finding answer, the workbench SHALL offer one rule sentence for the reader's own rules text - naming the work, the tool that answers it and the skill or route that carries the situation - and SHALL write nothing until the reader says so.

#### Scenario: A foreign tool answers work a run did in the shell

- **WHEN** the reading of a run's own calls finds shell work a foreign tool answers
- **THEN** the offer carries one rule sentence for the reader's text and names the work and the tool, with no byte written to any rules text

#### Scenario: The reader takes the offer

- **WHEN** the reader says the offered rule stands
- **THEN** the sentence goes to the rules tool that writes standing rules, and the answer names the text it landed in

#### Scenario: A foreign tool repeats work the workbench already answers

- **WHEN** the reading finds a foreign tool whose work a workbench tool already answers
- **THEN** the offer names the workbench tool for that work and says the foreign one is not offered as a rule
