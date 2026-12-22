# background-work Specification

## Purpose

Work a run starts and does not wait for. The session holds it, bounds it by what the machine is carrying, and
brings its result back to a run: to the run in flight at the boundary between its turns, or by starting a run when
the agent is idle.

## Requirements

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

### Requirement: Finished background work reaches the run without the run polling for it

The extension SHALL deliver the output of a finished background task to the run that is in flight, at the boundary
between its turns; SHALL deliver it to a run that is idle by starting one; and SHALL also answer a run that asks
what is running or takes the finished results in the middle of its own work.

#### Scenario: A working agent is told the moment a task finishes

- **WHEN** a background task finishes while the agent is in the middle of a run
- **THEN** the finished task's output reaches that run before its next model call, without the run having asked
- **AND** the run's own tool calls that were already in flight are not interrupted

#### Scenario: An idle run is told a task finished

- **WHEN** a background task finishes while the agent holds no run in flight
- **THEN** a message carrying that task's output starts a run, and the run is not required to ask for it

#### Scenario: A running run takes what is ready

- **WHEN** a run asks for the state of its background work while other work of its own is in flight
- **THEN** the answer carries each task's state and, for the finished ones, their output, and the running tasks are
  named as still running

#### Scenario: Nothing is invented for a task that has not reported

- **WHEN** a run asks about a task whose work has not finished
- **THEN** no output is quoted for it

### Requirement: Background work is bounded by what the machine is carrying, and the bound is said

The extension SHALL keep a stated number of background tasks running at once and SHALL refuse a new task while a
read pressure figure of this machine is past a stated floor; a refusal names the figures it read and the bound the
task would have crossed.

#### Scenario: The queue is full

- **WHEN** a run starts a task while the running tasks have reached the bound
- **THEN** the refusal names the bound and the state of the tasks holding it, and no work is queued silently

#### Scenario: The machine is already under pressure

- **WHEN** a run starts a task while the memory pressure or available memory this extension read is past the floor it
  states
- **THEN** the refusal quotes the figures it read, and the task is not started

#### Scenario: The bound is read, not guessed

- **WHEN** the bound or the pressure floor is asked about
- **THEN** the answer carries the numbers the extension read from the machine and the moment it read them

### Requirement: A POSIX background command does not share the session process group
On POSIX, a background command SHALL start in its own process group, separate from the process group of the session that started it. A terminal stop signal directed at the session's process group SHALL NOT suspend that command.

#### Scenario: A started command has a separate process group
- **WHEN** a background command starts on POSIX
- **THEN** its process group id differs from the process group id of the session that started it
- **AND** the command runs as a task owned by that session

#### Scenario: A terminal stop does not suspend the background command
- **WHEN** a terminal stop signal is directed at the session's process group while a background command is running
- **THEN** the background command is not sent that signal and continues running
- **AND** the session's own suspension behavior is not used as a reason to stop the task
