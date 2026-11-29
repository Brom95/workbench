## ADDED Requirements

### Requirement: The standing rules are carried by the prompt section pi rebuilds for every request

The workbench SHALL carry the machine's rules in the structured prompt input pi builds each request from - the named rules section a run can be met with at its start, read from the held rules text - and SHALL keep the rewrite of an assembled request only as the guard for a request that carries no such section. The workbench SHALL NOT carry the rules in a message injected into the conversation, because compaction replaces conversation text with a summary.

#### Scenario: A run is met with the section holding the held text

- **WHEN** a run starts while the rules file stands unchanged
- **THEN** the prompt section it is built with holds the held rules text, and no request was rewritten to put it there

#### Scenario: A moved rule refreshes what the next request is built with

- **WHEN** the rules file moves while a run is in flight
- **THEN** the held text is the moved text and the section a request is built with carries it

#### Scenario: Summarising the conversation does not take the rules away

- **WHEN** the session's conversation is compacted into a summary
- **THEN** the rules still stand in the prompt the next request is built with
