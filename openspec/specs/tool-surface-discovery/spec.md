# tool-surface-discovery Specification

## Purpose
The run-start text that tells a session which tools a script can call, naming each with the arguments and action words its own declaration carries. It also prices the ways a run finds a tool it was not shown and states what the session's declared tools actually hold, so a claim a message makes about tools is one its own counts can show.

## Requirements

### Requirement: The run-start catalog names a tool with the arguments its own declaration carries

A session whose harness runs every tool call through a script MUST be handed, at the start of its first run, a catalog of the tools a script can call. Each line MUST name the tool, the argument names the running process reports for it, and the action words its declaration declares. The catalog is read from the process that registers the tool, not from a copy kept beside the code that registers it.

#### Scenario: A tool that declares an action vocabulary is listed with those words

- **WHEN** a session starts on a machine whose process reports a registered tool whose declaration accepts exactly a fixed set of action words
- **THEN** the catalog line names the tool, its argument names, and each of those action words
- **AND** a run that writes one of the named words is not refused for the word it chose

#### Scenario: A tool that declares no action vocabulary is listed without one

- **WHEN** the reported declaration of a registered tool accepts arguments and declares no action words
- **THEN** the catalog line names those arguments and invents no action word for the tool

### Requirement: A check fails when the catalog and the reported declaration disagree

A check over the composed catalog MUST fail when a line names an argument or an action word that the process's own declaration for that tool does not carry, and when a tool whose declaration declares action words is listed without them.

#### Scenario: A line names an argument the declaration does not carry

- **WHEN** a catalog line names an argument the reported declaration of that tool does not accept
- **THEN** the check fails, naming the tool and the argument it invented

#### Scenario: A declared action vocabulary is left out of the line

- **WHEN** a tool whose declaration declares action words is listed with none of them
- **THEN** the check fails, naming the tool and the words its declaration carries

### Requirement: The run is told what each way of finding a tool costs

The run-start text MUST name the ways a script finds a tool it was not shown, in the order of their price, and each is quoted with a figure a later run can re-take: the reading that produced it, the window it was measured over, and the counts it printed.

#### Scenario: The cheap route is named first and capped

- **WHEN** the run-start text names the ranked search for a tool
- **THEN** it names that route before the whole-list route, states how many answers the search returns by default, and quotes the size a measured search came back at

#### Scenario: The whole-list route carries the cost measured for it

- **WHEN** the run-start text names the route that brings every tool's description at once
- **THEN** it quotes the size such a list came back at and the truncation it produced, so the run reads it as the dear route it is

### Requirement: The model-side finding call stays withdrawn until a measurement prices the alternative

A session in the script-only mode MUST have the model-side tool-finding call taken out of the tools it is declared, because every tool that call would load is already callable from a script. The withdrawal stands until a measurement, taken in fresh processes on this machine, shows the call reaching such a tool in fewer calls than the catalog does; the run-start text states the choice with the count that decided it.

#### Scenario: The model-side finding call stays withdrawn until a measurement prices the alternative - The text MUST also state which state

- **WHEN** a run reaches the case the requirement names
- **THEN** The text MUST also state which state it measured - the call declared and taken out, the call declared while the harness answers no call to change the set, the call not declared at all, or the call kept by the measurement switch - and MUST say, from the same reading that produces its tool counts, whether the session's declared tools name the call.

#### Scenario: The model-side finding call stays withdrawn until a measurement prices the alternative - Those counts MUST be read after any

- **WHEN** a run reaches the case the requirement names
- **THEN** Those counts MUST be read after any change to the declared set, so the sentence and the numbers cannot disagree.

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
