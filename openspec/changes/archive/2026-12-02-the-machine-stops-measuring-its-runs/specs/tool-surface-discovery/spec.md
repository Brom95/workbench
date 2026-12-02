# tool-surface-discovery delta

## REMOVED Requirements

### Requirement: The model-side finding call stays withdrawn until a measurement prices the alternative

A session in the script-only mode MUST have the model-side tool-finding call taken out of the tools it is declared,
because every tool that call would load is already callable from a script. The withdrawal stands until a measurement,
taken in fresh processes on this machine, shows the call reaching such a tool in fewer calls than the catalog does; the
run-start text states the choice with the count that decided it.

#### Scenario: The message states the choice with the count behind it

- **WHEN** a session in the script-only mode is handed the text that names the tools it was not shown
- **THEN** the sentence about the withdrawn finding call names the reading that priced it, the number of calls each
  route took to reach a tool the session was not shown, and how many times the finding call was used

#### Scenario: A measurement keeps the call declared and says which switch kept it

- **WHEN** a run asks for the finding call to stay declared in order to compare the two routes
- **THEN** the call stays in the declared set, and the machine's own journal names the switch that asked for it and the
  reading it serves
- **AND** a run that asks for nothing keeps the loadout the mode rule states

#### Scenario: A declared set that never held the call is not reported as a refusal

- **WHEN** the session's declared tools do not carry the finding call at the moment the text is composed
- **THEN** the text says the call is not declared to that session and names no refusal by the harness
- **AND** it says the session's declared tools do not name the call

#### Scenario: A refused change is named as refused, with the call standing in the counts

- **WHEN** the harness answers no call to change the declared set while the call stands in it
- **THEN** the text says the harness answers no such call and that the declared tools still name the call
- **AND** the text never claims a withdrawal it did not achieve

## ADDED Requirements
### Requirement: The model-side finding call stays withdrawn in the script-only mode

A session in the script-only mode MUST have the model-side tool-finding call taken out of the tools it is declared, because every tool that call would load is already callable from a script. The withdrawal stands on the mode rule alone; no reading is run to price the two routes, and the text a run is handed names the mode without a count.

#### Scenario: A script-only session is handed the withdrawal

- **WHEN** a session in the script-only mode is handed the text that names the tools it was not shown
- **THEN** the text says the finding call is withdrawn by the mode rule and names no reading and no count

#### Scenario: A run asks for the call to stay declared

- **WHEN** a run asks for the finding call to stay declared
- **THEN** the call stays in the declared set, and the machine's own journal names the switch that asked for it
