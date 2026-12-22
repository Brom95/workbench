# Spec Delta

## MODIFIED Requirements

### Requirement: A run that writes its call as text is answered inside the run

A session that writes its calls from a script - under `only` and under `repl` alike - SHALL be answered inside
the run when it writes harness call markup as text instead of making the call, for any tool name, whether the markup fills the answer or
sits inside an answer. The answer SHALL name the call and the form the script reaches it in, and SHALL name no form
for a name the session's script does not declare.

#### Scenario: A repl run writes a call as text

- **WHEN** a repl session's run writes a whole tool call as text and makes no call
- **THEN** the run is answered inside the run, naming the call and the form its script reaches it in

#### Scenario: Harness markup inside an answer is corrected

- **WHEN** a repl session's answer carries harness call markup inside prose and makes no call for it
- **THEN** the run is answered inside the run before the bridge can strip the markup

#### Scenario: An error result does not hide written markup

- **WHEN** a repl session's answer carries harness call markup and its tool result is an error
- **THEN** the run is answered inside the run

#### Scenario: The session's one standing declaration is not a hidden call

- **WHEN** a repl session writes a call of a tool in its declared set, including `codemode` or `container`, and makes no call
- **THEN** the run is answered inside the run because the standing declaration is not a hidden call, naming the call and the form its script reaches it in

#### Scenario: Bracket markup with valid arguments is corrected

- **WHEN** an assistant answer carries bracket-shaped harness call markup with valid arguments and makes no call
- **THEN** the run is answered inside the run and asks for one continuation

#### Scenario: Bracket markup with malformed arguments is corrected

- **WHEN** an assistant answer carries bracket-shaped harness call markup with malformed arguments and makes no call
- **THEN** the run is answered inside the run and asks for one continuation

#### Scenario: A non-completed outcome does not hide written markup

- **WHEN** a repl session's answer carries harness call markup, no tool call ran, and its tool result outcome is not completed
- **THEN** the run is answered inside the run before the bridge can strip the markup

#### Scenario: A written name is read through either separator

- **WHEN** a written call names a tool through the dotted shape the doors teach or the underscored shape the bridge's
  protocol writes
- **THEN** both read as the same tool, and the answer names its form
