## MODIFIED Requirements

### Requirement: A run can start work that outlives the call that started it

The workbench extension SHALL offer work the run does not wait for: a script or a single command handed over as
background work is answered at once with a task the run can name later, and the work goes on while the run does
something else. A background command runs as a process the session owns, and what it wrote stays readable where the
task says.

#### Scenario: A started task answers immediately

- **WHEN** a run hands over a codemode script or a command as background work
- **THEN** the answer arrives before the work finishes and names the task by an id the run can use again
- **AND** the run is free to start other work in the same turn
- **AND** the answer reaches the run that made the call in the text envelope the session's own tools answer in,
  carrying the task id and state, and the bound or the refusal reason when the call was refused

#### Scenario: A single command goes to the background

- **WHEN** a run hands over one command - a build, a test run, a long script of the shell - as background work
- **THEN** the command runs as a process this session started, and the task carries where its output stands
- **AND** the run is not waiting on it

#### Scenario: A background script reaches the tools the queue hands it

- **WHEN** a background script makes a call of the shell command, the file read or the file write
- **THEN** the call takes the argument names a script writes them with and is answered in the shape the session's
  own tool for that work answers, and its result arrives inside that script's own output
- **AND** a call of anything else the session's tools answer is not made on the run's behalf, and the queued script
  is not run through the session's codemode tool, where a call started there is cancelled when that script answers

#### Scenario: A task the session ended is named as ended

- **WHEN** a task was still running when its session ended and the run asks about it later
- **THEN** the answer says the session ended the task and invents no result for it

#### Scenario: A script asks for a tool the queue does not hand it

- **WHEN** a background script calls a name the queue was not configured to hand it
- **THEN** the task ends with a note naming the tool it asked for, and no call of a session tool is made on the
  run's behalf