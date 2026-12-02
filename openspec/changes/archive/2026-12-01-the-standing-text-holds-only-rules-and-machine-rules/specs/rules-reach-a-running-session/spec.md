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

## ADDED Requirements

### Requirement: The standing text composes no section beside the rules blocks

The standing text the workbench composes as the whole prompt a run is greeted with SHALL carry the marked block of each watched rules text and the line naming the directory the run works in, and SHALL NOT compose a preamble sentence, a section about calling or finding a tool, a skills section, or the text of a project's own instructions.

#### Scenario: A run is greeted with the rules blocks and the directory line

- **WHEN** the composition runs for a project whose rules files the machine reads
- **THEN** the text carries the marked block of each watched rules text and the line naming the working directory, and names no section heading of its own beside them

#### Scenario: The host hands project instructions to the run

- **WHEN** the harness offers the text of a project's AGENTS.md as context for the prompt
- **THEN** that text stands nowhere in the composed prompt, and a standing rule names the file a run reads it from

#### Scenario: The way to call a tool is carried by the rules text

- **WHEN** the machine rules text carries the rule about calling a tool from a script
- **THEN** the composed prompt carries that rule inside the machine block and composes no section that says it again
