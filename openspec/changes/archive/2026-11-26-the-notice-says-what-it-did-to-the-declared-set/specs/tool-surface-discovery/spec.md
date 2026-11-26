## MODIFIED Requirements

### Requirement: The model-side finding call stays withdrawn until a measurement prices the alternative

A session in the script-only mode MUST have the model-side tool-finding call taken out of the tools it is declared, because every tool that call would load is already callable from a script. The withdrawal stands until a measurement, taken in fresh processes on this machine, shows the call reaching such a tool in fewer calls than the catalog does; the run-start text states the choice with the count that decided it. The text MUST also state which state it measured - the call declared and taken out, the call declared while the harness answers no call to change the set, the call not declared at all, or the call kept by the measurement switch - and MUST say, from the same reading that produces its tool counts, whether the session's declared tools name the call. Those counts MUST be read after any change to the declared set, so the sentence and the numbers cannot disagree.

#### Scenario: The message states the choice with the count behind it

- **WHEN** a session in the script-only mode is handed the text that names the tools it was not shown
- **THEN** the sentence about the withdrawn finding call names the reading that priced it, the number of calls each route took to reach a tool the session was not shown, and how many times the finding call was used

#### Scenario: A measurement keeps the call declared and says which switch kept it

- **WHEN** a run asks for the finding call to stay declared in order to compare the two routes
- **THEN** the call stays in the declared set, and the machine's own journal names the switch that asked for it and the reading it serves
- **AND** a run that asks for nothing keeps the loadout the mode rule states

#### Scenario: A declared set that never held the call is not reported as a refusal

- **WHEN** the session's declared tools do not carry the finding call at the moment the text is composed
- **THEN** the text says the call is not declared to that session and names no refusal by the harness
- **AND** it says the session's declared tools do not name the call

#### Scenario: A refused change is named as refused, with the call standing in the counts

- **WHEN** the harness answers no call to change the declared set while the call stands in it
- **THEN** the text says the harness answers no such call and that the declared tools still name the call
- **AND** the text never claims a withdrawal it did not achieve