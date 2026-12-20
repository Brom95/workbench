# tool-surface-discovery Delta

## MODIFIED Requirements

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

#### Scenario: A reported python tool is reached

- **WHEN** the process reports pi-stategate's python tool and the run asks for Python source
- **THEN** the answer names `python` with its `code` and `timeout` arguments and its declaration
