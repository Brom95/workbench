## ADDED Requirements

### Requirement: A run asks the machine's decision model a typed question about its own work

A workbench session MUST be handed a tool that passes one state and a set of typed questions - `choice`, `noul`,
`score` - to the decision endpoint this machine serves, and MUST answer back the option chosen, the probability of
every option, the confidence and the model asked. The judgement MUST advise and never block a tool call. When no
service stands, the answer MUST name the endpoint, the unit that stands it and the installer that writes it, and
MUST say that nothing was asked.

#### Scenario: A tool-fit question is answered with the probabilities behind the pick

- **WHEN** a run hands the tool a state naming a reader request and the candidate tools, and one `choice` question asking which tool fits
- **THEN** the answer carries the option the model chose, a probability for every option named, and the confidence the endpoint reported

#### Scenario: Nothing was asked because nothing stands

- **WHEN** no service answers at the endpoint and a run asks a question anyway
- **AND** the endpoint refuses the connection
- **THEN** the answer names the endpoint, the service unit and the installer that writes it
- **AND** the answer says that no judgement was reached, so the run does not read a guess as a measurement

#### Scenario: A question shape the endpoint does not take is refused before it is sent

- **WHEN** a run asks a `choice` question naming no options, or a question type the endpoint does not take
- **THEN** the call is refused with the shape the endpoint does take
- **AND** nothing is sent to the service

### Requirement: The decision service a machine stands is written by an installer and recorded

The unit that stands the decision service MUST be written by an installer in the repository that owns the tool,
from a template in the same repository, filled in from what that machine has. The installer MUST refuse when no
llama.cpp runner answers or the model directory holds no model file, MUST keep a record naming the installed file,
its source checkout and the hash of the bytes, and MUST stand the service on the cores listening on loopback only.

#### Scenario: A machine with no runner is refused

- **WHEN** the installer is asked for a machine that answers no llama.cpp runner
- **THEN** it refuses and writes no unit file
- **AND** it names what the caller can name instead - a runner path

#### Scenario: A re-run is an update

- **WHEN** the installer is run a second time with the unit in place
- **THEN** it reports the installed file against what the checkout would write
- **AND** an installed copy that differs from these bytes is refused without a forced install, with the record naming the checkout the fix belongs to

#### Scenario: The questions reach the endpoint as the endpoint names them

- **WHEN** a run's questions are passed through the workbench half
- **THEN** the body the endpoint is sent carries the state and each question's type, instructions and criteria unchanged
- **AND** the model named in the answer is the model the endpoint answered with
