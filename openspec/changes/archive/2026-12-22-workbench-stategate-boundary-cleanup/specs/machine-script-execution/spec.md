# Spec Delta

## MODIFIED Requirements

### Requirement: A script of the machine is run by a tool shaped like the shell tool

The workbench SHALL NOT register a python tool or retain an interpreter seam for one. When pi-stategate and pi-workbench are installed together, the reported python tool SHALL be registered by pi-stategate and SHALL keep the source, result, interpreter and timeout contract defined by the stategate capability. The workbench retains only its shell-step, writing-call and finding-answer integration requirements.

#### Scenario: A run wants python

- **WHEN** a run has python source to run and no shell work to do around it
- **THEN** the pi-stategate python call takes the source as its own value and answers stdout, stderr and the exit code with the
  interpreter and its version named, and no here-document, quoting layer or temporary file is involved

#### Scenario: The machine has no interpreter

- **WHEN** pi-stategate's python tool answers no version for the interpreter names it knows
- **THEN** the call refuses, naming the names it asked, and no process is started and no guess is made

#### Scenario: pi-stategate supplies the python tool

- **WHEN** pi-stategate and pi-workbench are installed together
- **THEN** the reported python tool is registered by pi-stategate, the workbench registers no second python tool, and the tool keeps the source, result and timeout contract above
