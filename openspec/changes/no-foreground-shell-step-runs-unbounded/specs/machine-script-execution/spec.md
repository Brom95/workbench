## ADDED Requirements

### Requirement: A shell step that names no stop time is given the machine's bound

The workbench SHALL put a stop time into a shell call that carries none - the value held in `WORKBENCH_SHELL_BOUND_SECONDS`, 120 seconds when the setting is absent - and SHALL leave a call that names its own stop time as it was. The bound applies to a shell step made directly and to one made from inside a script the run handed to the code tool.

#### Scenario: a forgotten bound is not an open wait
- **WHEN** a shell call arrives with no stop time
- **THEN** the call carries the machine's bound before it runs, and the journal names the call and the value put in

#### Scenario: a planned long step keeps its own plan
- **WHEN** a shell call names a stop time longer than the bound
- **THEN** the call keeps the value it named, and no bound is written over it

#### Scenario: a cut step says it was cut
- **WHEN** a bounded call reaches its bound
- **THEN** the answer the run receives says the step was stopped by the bound, and the journal carries the same fact

#### Scenario: the bound is one named setting
- **WHEN** the machine wants a different bound
- **THEN** `WORKBENCH_SHELL_BOUND_SECONDS` changes it for every shell step, and no second knob exists