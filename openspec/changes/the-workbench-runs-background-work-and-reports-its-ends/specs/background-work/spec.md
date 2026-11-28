## ADDED Requirements

### Requirement: A run can start work that outlives the call that started it

The workbench extension SHALL offer a task the run does not wait for: a codemode script handed over as background
work is answered at once with a task the run can name later, and the script goes on running while the run does
something else. A script handed over this way reaches the same tools the run itself reaches, with the same guards.

#### Scenario: A started task answers immediately

- **WHEN** a run hands over a codemode script as background work
- **THEN** the answer arrives before the script finishes and names the task by an id the run can use again
- **AND** the run is free to start other work in the same turn

#### Scenario: A background script reaches the tools the run reaches

- **WHEN** a background script calls a tool of this machine
- **THEN** the call goes through the same tool the run would have called, and its result arrives inside that script's
  own output

#### Scenario: A task the session ended is named as ended

- **WHEN** a task was still running when its session ended and the run asks about it later
- **THEN** the answer says the session ended the task and invents no result for it

### Requirement: Finished background work reaches the run without the run polling for it

The extension SHALL deliver the wrapped output of a finished background task to a run that is idle, and SHALL also
answer a run that asks what is running or takes the finished results in the middle of its own work.

#### Scenario: An idle run is told a task finished

- **WHEN** a background task finishes while the agent holds no run in flight
- **THEN** a message carrying that task's wrapped output starts a run, and the run is not required to ask for it

#### Scenario: A running run takes what is ready

- **WHEN** a run asks for the state of its background work while other work of its own is in flight
- **THEN** the answer carries each task's state and, for the finished ones, their output, and the running tasks are
  named as still running

#### Scenario: Nothing is invented for a task that has not reported

- **WHEN** a run asks about a task whose script has not finished
- **THEN** no output is quoted for it

### Requirement: Background work is bounded by what the machine is carrying, and the bound is said

The extension SHALL keep a stated number of background scripts running at once and SHALL refuse a new task while a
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
