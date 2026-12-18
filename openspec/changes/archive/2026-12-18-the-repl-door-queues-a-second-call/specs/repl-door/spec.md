## ADDED Requirements

### Requirement: The door answers a second call by waiting for the first

A call that arrives at a repl session's door while the session's REPL runs another cell SHALL join the session's
queue and SHALL run in the same REPL when the active cell settles, seeing the state that cell left. The door SHALL
NOT answer a waiting call with a refusal, and each call's timeout SHALL bound its own execution and not the wait
before it. The standing text's repl variant SHALL name the queueing in one sentence; the built-in door's variant
SHALL carry no such sentence.

#### Scenario: Two calls of one turn

- **WHEN** a session sends a second codemode call while the first still runs
- **THEN** the second waits, runs in the same REPL after the first, sees the state the first left, and neither
  answer carries a busy refusal

#### Scenario: The runtime closes while a call waits

- **WHEN** the runtime is closed while a call stands queued
- **THEN** the waiting call answers the closed-runtime error

#### Scenario: A repl session reads the teaching

- **WHEN** the standing text is composed for a repl session
- **THEN** it names that the calls of one turn run one after the other in the same REPL

#### Scenario: A built-in session is taught nothing of it

- **WHEN** the standing text is composed for an on or only session
- **THEN** it carries no sentence naming the queueing