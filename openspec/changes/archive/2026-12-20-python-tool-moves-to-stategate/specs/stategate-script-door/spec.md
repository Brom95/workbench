# stategate-script-door Delta

## ADDED Requirements

### Requirement: A bash call that finished is answered with the repl runtime

Under mode repl, when a script's answer carries a bash call that finished, the extension SHALL add one line naming
the preconfigured bash runtime. The line SHALL be added at the result boundary and SHALL leave the call and its
original result unchanged; it SHALL NOT block or re-run the call.

#### Scenario: A bash call that finished carries the runtime reminder

- **WHEN** a repl cell calls bash and the answer carries the command's stdout, stderr or exit
- **THEN** one line beside that answer names the preconfigured bash runtime and the persistent runtime route

#### Scenario: The bash call and its result stand

- **WHEN** the bash call finished or faulted
- **THEN** the call and its original stdout, stderr and exit stand as they arrived, and no second call is made

#### Scenario: A bash call that ran is not a parse refusal

- **WHEN** a bash call ran and its answer carries a runtime fault or a result
- **THEN** no parse-refusal advice is added for it

#### Scenario: A non-repl session carries no repl reminder

- **WHEN** a bash call runs in a session whose settings name `on` or `only`
- **THEN** no repl-runtime reminder is added

### Requirement: A bash call that runs python is answered with the python tool

Under mode repl, when a script's answer carries a bash call that runs `python` or `python3`, or a js cell reaches
python through bash, the extension SHALL add one line naming the python tool and the script call that runs it. The
line SHALL leave the bash call, its output and its exit unchanged.

#### Scenario: A bash call runs python3

- **WHEN** a repl cell's bash command runs `python3`
- **THEN** the answer names the python tool with its `code` and `timeout` arguments and leaves the bash result unchanged

#### Scenario: A js cell reaches python through bash

- **WHEN** a js cell tries to reach python through bash
- **THEN** the answer names the python tool as the tool route and leaves the bash result unchanged

#### Scenario: No python tool is reported

- **WHEN** the process reports no python tool
- **THEN** the answer names the finding answer instead of inventing a python tool, and the bash call and its result stand

#### Scenario: A non-repl python-through-bash call carries no repl reminder

- **WHEN** a bash or js cell reaches python through bash in a session whose settings name `on` or `only`
- **THEN** no python-tool reminder is added

### Requirement: The repl teaching names the bash runtime and python tool routes

Under repl, the script door's teaching SHALL name the preconfigured bash runtime for shell calls and the python
tool for Python source. The built-in script-only variant SHALL carry neither reminder, and no teaching line SHALL
block a call or its result.

#### Scenario: The repl door teaches both routes

- **WHEN** the repl door's teaching is composed
- **THEN** it names the bash runtime for bash calls and the python tool for Python source

#### Scenario: The built-in variant carries no repl reminder

- **WHEN** the built-in script-only variant's teaching is composed
- **THEN** it carries no bash-runtime or python-tool reminder
