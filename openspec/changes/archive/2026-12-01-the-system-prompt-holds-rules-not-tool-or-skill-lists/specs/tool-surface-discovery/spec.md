## MODIFIED Requirements

### Requirement: The run-start catalog names a tool with the arguments its own declaration carries

A session whose harness runs every tool call through a script MUST be handed, at the start of its first run, the way to the catalog of the tools a script can call - named in the standing rules text the run is greeted with, together with the reading that answers the catalog itself. The prompt MUST NOT carry the catalog's lines as standing text. Each catalog line MUST name the tool, the argument names the running process reports for it, and the action words its declaration declares, and the catalog is read from the process that registers the tool, not from a copy kept beside the code that registers it.

#### Scenario: The rules name the door and the run reads the catalog through it

- **WHEN** a session in the script-only mode starts with the standing rules that name the finding door
- **THEN** its prompt carries the named door and no standing catalog lines, and the run that asks the door reads lines naming the tool, its argument names and its declared action words

#### Scenario: A tool that declares an action vocabulary is listed with those words

- **WHEN** a session reaches a machine whose process reports a registered tool whose declaration accepts exactly a fixed set of action words
- **THEN** the catalog line names the tool, its argument names, and each of those action words
- **AND** a run that writes one of the named words is not refused for the word it chose

#### Scenario: A tool that declares no action vocabulary is listed without one

- **WHEN** the reported declaration of a registered tool accepts arguments and declares no action words
- **THEN** the catalog line names those arguments and invents no action word for the tool

### Requirement: The run is told what each way of finding a tool costs

The standing rules text the run is greeted with MUST name the ways a script finds a tool it was not shown, in the order of their price, and each is quoted with a figure a later run can re-take: the reading that produced it, the window it was measured over, and the counts it printed. The text MUST NOT stand beside a declared tool list that already names those tools.

#### Scenario: The cheap route is named first and capped

- **WHEN** the standing rules name the ranked search for a tool
- **THEN** they name that route before the whole-list route, state how many answers the search returns by default, and quote the size a measured search came back at

#### Scenario: The whole-list route carries the cost measured for it

- **WHEN** the standing rules name the route that brings every tool's description at once
- **THEN** they quote the size such a list came back at and the truncation it produced, so the run reads it as the dear route it is
