## REMOVED Requirements

### Requirement: The agent home holds one rules text and a second one is named
**Reason**: The machine's own rules now stand in their own watched text at the agent home, so "one live rules text" no longer describes the machine a run is greeted by.
**Migration**: "The agent home holds the two rules texts the machine reads", added by this change, states what is read and what a third file costs.

## ADDED Requirements

### Requirement: The agent home holds the two rules texts the machine reads

The workbench SHALL read its standing rules from two watched texts at the agent home - the reader's own text and the machine rules text that fills `<machine_rules>` - and SHALL fail its suite while a third file at the top level of that home presents itself as a rules text, naming that file and the paths it was written instead of.

#### Scenario: Both texts are read and each names the block it fills

- **WHEN** the agent home holds the reader's text and the machine rules text
- **THEN** the answer names both paths and says which block of the run's standing text each one fills

#### Scenario: A third rules text is sighted

- **WHEN** a third file at the top level of the agent home presents itself as a rules text
- **THEN** the suite is red, naming that file and the two paths the machine actually reads

#### Scenario: A machine rules text is absent

- **WHEN** the machine rules text is missing while the reader's text stands
- **THEN** the composition names the missing path and greets the run with no invented machine rules

## MODIFIED Requirements

### Requirement: The standing rules stand in every request the run sends

The workbench SHALL carry each watched rules text it holds in memory as its own marked block in the standing text it composes as the whole prompt a run is greeted with, meeting a run with that text at its start, and SHALL NOT rely on a request arriving with the rules already in it. Rewriting an assembled request stands only as the guard for a text carrying no marked block, and it replaces a block that stands rather than adding a copy beside it.

#### Scenario: The composed prompt carries the marked block and no block of the harness

- **WHEN** the workbench composes the standing text for a run of a project whose rules files it can read
- **THEN** the text carries one marked block per watched rules text, and the harness preamble, its tool snippet list, its own rules bullets, its docs block and its project context stand nowhere in it

#### Scenario: A request carrying no rules section gets one

- **WHEN** a request the run sends carries a system text with no marked rules block
- **THEN** the held rules texts are added to it and the journal line names the text as added

#### Scenario: A request carrying the section is rewritten with the held text

- **WHEN** a request carries a marked rules block
- **THEN** only that block changes, the rest of the system text stands as it was, and the line names the text as replaced

#### Scenario: A text carrying its block is not paid twice

- **WHEN** the standing text already carries the marked block of a watched rules text
- **THEN** no second copy of that block is added to the request and the character count of the request does not grow by a rules block

#### Scenario: A change refreshes what is held rather than the request path

- **WHEN** either watched rules text moves while a run is in flight
- **THEN** the held reading of that text is the moved text, and the next request carries it without a second reading of the file

### Requirement: The installer of the workbench writes the rules that bind its own skills and tools

The installer that places the workbench extension in an agent home SHALL ensure that the rule lines naming the workbench's own skills and tools stand in that home's machine rules text, reading them from a file the checkout names. It SHALL add only the lines that do not already stand, SHALL leave every other line of that text and every line of the reader's own text as they are, and SHALL say how many lines it added and how many already stood.

#### Scenario: A machine installed from the checkout is greeted with the rules

- **WHEN** the installer runs against an agent home whose machine rules text holds none of the named lines
- **THEN** the machine rules text holds every named line and the answer says how many were added

#### Scenario: A second install adds nothing

- **WHEN** the installer runs again over an agent home where the named lines already stand
- **THEN** the machine rules text is byte-identical and the answer says every line already stood

#### Scenario: What the reader wrote is not the installer's to touch

- **WHEN** the reader's own text holds lines the installer does not name
- **THEN** those lines stand in the same order and with the same bytes, in a file the installer never opens
