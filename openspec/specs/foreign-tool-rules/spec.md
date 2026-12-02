# foreign-tool-rules Specification

## Purpose

What the machine knows about the tools extensions other than the workbench register, and what it offers the reader from that knowledge. The capability covers reading the foreign tool surface from the running process and turning a tool worth naming into one rule sentence for the reader's own rules text.

## Requirements

### Requirement: The machine reads the tools other extensions declare

The workbench SHALL read the tools registered by extensions other than itself from the running process - name, the
arguments its declaration carries, and whether the session is shown that tool - and SHALL answer which of them a run
can call today. The reading is answered under an action word of the one door that finds a tool for the run, and the
machine SHALL NOT keep a second tool for it.

#### Scenario: Other extensions register tools

- **WHEN** a session's process reports tools registered by extensions the workbench did not write
- **THEN** the answer names each tool with its arguments and with the state the process reports for it

#### Scenario: The machine runs alone

- **WHEN** a session's process reports no tool outside the workbench
- **THEN** the answer says the machine registers nothing else and names no tool

#### Scenario: The reading is asked without its action word

- **WHEN** a run asks about the tools other extensions declare and names no action word
- **THEN** the answer is the finding answer for the work asked, and the surface reading is not composed beside it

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

### Requirement: A tool or skill of another extension is placed by a reading that names the home

When a tool registered outside the workbench answers work a run of this machine does, or the reader asks where such a tool or a skill of another extension belongs, the workbench SHALL answer the home it weighed: the rules text carrying the sentence and the entry skill of the machine whose route reaches the procedure. It SHALL name the package that ships the foreign thing and SHALL write nothing into that package's files.

#### Scenario: The reader asks where a foreign skill's work belongs

- **WHEN** a run asks where the work of a skill installed by another package should be carried
- **THEN** the answer names the machine's entry skill by the path a run opens, the rules text that would name it, and the package that ships the skill

#### Scenario: The surface holds a tool no earlier reading named

- **WHEN** the reading of the process reports a tool outside the workbench that no earlier reading named
- **THEN** the answer names that tool with the home weighed for it, and writes nothing to any rules text or skill file

#### Scenario: The machine holds no route for the work

- **WHEN** the work the foreign thing answers reaches no entry skill the machine holds
- **THEN** the answer says no route carries it and names the skill file the machine would have to grow, without growing it
