## MODIFIED Requirements

### Requirement: A change to the rules text is noticed while a session runs

The extension SHALL watch the home of the live rules text for the life of a session - opened when that session starts and closed when it ends - and a factory run that starts no session SHALL open no watch. When the rules text changes while a run is in flight, the session SHALL be told once which numbered rules changed, SHALL be told nothing when the text did not change, and the request the run is about to send SHALL carry the new text as a request the model accepts, messages and all.

#### Scenario: A rule is written while the agent is working

- **WHEN** a rule is written into the live rules text while a run is in flight
- **THEN** the change is noticed without waiting for the next run, and the session receives one message naming the
  numbered rules that changed

#### Scenario: The session ends

- **WHEN** a session shuts down
- **THEN** the watch over the rules text is closed with it, and no watch is left standing between sessions

#### Scenario: Nothing changed

- **WHEN** a run finishes and the rules text was not written during it
- **THEN** no message about the rules arrives in that session

#### Scenario: The rewritten request is one the model answers

- **WHEN** a rule is written while a run is in flight and that run sends its next request
- **THEN** the request that leaves carries the new rule in its rules part, keeps the sections standing beside it,
  and keeps the messages and the model it was composed with - the model does not answer that the request carried
  no messages at all
