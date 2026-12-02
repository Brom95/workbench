## MODIFIED Requirements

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
