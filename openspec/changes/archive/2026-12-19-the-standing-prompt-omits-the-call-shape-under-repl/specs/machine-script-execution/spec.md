# Spec Delta

## MODIFIED Requirements

### Requirement: The call-shape part of the standing text is composed on a measured script-call mode

The workbench SHALL compose the part naming the shape of a tool call written from a script only for the built-in script-only mode measured from the session's own tool mode, and SHALL NOT compose that part under mode repl or when no such reading exists, naming in its own log the reading it went on.

#### Scenario: The host answers nothing about its tool mode

- **WHEN** the composition runs and the mode the host reports is empty
- **THEN** the composed text carries the two marked rules blocks and no part naming the shape of a call from a script, and the machine log names the empty reading the composition went on

#### Scenario: The session writes its calls from a script

- **WHEN** the composition runs on the mode this extension measured as the built-in script-only mode
- **THEN** the composed text carries one part naming that shape, beside the two marked rules blocks

#### Scenario: The session uses the stategate repl door

- **WHEN** the composition runs on the measured mode repl
- **THEN** the composed text carries the two marked rules blocks and no workbench part naming the shape of a call from a script, and the machine log names the repl reading the composition went on
