# tool-surface-discovery Specification

## Purpose
TBD - created by archiving change a-run-reaches-a-tool-by-its-own-words. Update Purpose after archive.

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

#### Scenario: The message states the choice with the count behind it

- **WHEN** a session in the script-only mode is handed the text that names the tools it was not shown
- **THEN** the sentence about the withdrawn finding call names the reading that priced it, the number of calls each route took to reach a tool the session was not shown, and how many times the finding call was used

#### Scenario: A measurement keeps the call declared and says which switch kept it

- **WHEN** a run asks for the finding call to stay declared in order to compare the two routes
- **THEN** the call stays in the declared set, and the machine's own journal names the switch that asked for it and the reading it serves
- **AND** a run that asks for nothing keeps the loadout the mode rule states
