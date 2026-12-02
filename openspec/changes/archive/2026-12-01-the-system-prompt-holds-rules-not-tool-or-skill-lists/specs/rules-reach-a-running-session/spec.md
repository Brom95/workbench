## MODIFIED Requirements

### Requirement: The standing rules stand in every request the run sends

The workbench SHALL carry the rules text it holds in memory in the standing text it composes as the whole prompt a run is greeted with, meeting a run with that text at its start, and SHALL NOT rely on a request arriving with the rules already in it. Rewriting an assembled request stands only as the guard for a request carrying no marked rules block.

#### Scenario: The composed prompt carries the marked block and no block of the harness

- **WHEN** the workbench composes the standing text for a run of a project whose rules file it can read
- **THEN** the text carries the marked rules block once, and the harness preamble, its tool snippet list, its own rules bullets, its docs block and its project context stand nowhere in it

#### Scenario: A request carrying no rules section gets one

- **WHEN** a request the run sends carries a system text with no marked rules block
- **THEN** the held rules text is added to it and the journal line names the text as added

#### Scenario: A request carrying the section is rewritten with the held text

- **WHEN** a request carries the rules section
- **THEN** only that section changes, the rest of the system text stands as it was, and the line names the text as replaced

#### Scenario: A change refreshes what is held rather than the request path

- **WHEN** the rules file moves while a run is in flight
- **THEN** the held reading is the moved text, and the next request carries it without a second reading of the file
