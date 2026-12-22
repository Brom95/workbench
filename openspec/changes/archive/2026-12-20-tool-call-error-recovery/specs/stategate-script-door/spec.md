# Spec Delta

## ADDED Requirements

### Requirement: A bracket-shaped call written as text is answered inside the run

A session that writes its calls from a script SHALL recognize bracket-shaped harness call markup as a call written as text, whether its arguments are valid or malformed. The run SHALL answer inside the run, naming the call and the form its script reaches it in, and SHALL request one continuation; recognition SHALL NOT depend on argumentsError or provider error text.

#### Scenario: Bracket markup with malformed arguments

- **WHEN** an assistant answer carries bracket-shaped harness call markup and its arguments are malformed
- **THEN** the run is answered inside the run and asks for one continuation

#### Scenario: Bracket markup with valid arguments

- **WHEN** an assistant answer carries bracket-shaped harness call markup and no tool call ran
- **THEN** the same correction is made because the call reached the chat as text

### Requirement: Ordinary assistant text remains untouched

An assistant answer without harness call markup SHALL remain untouched.

#### Scenario: Prose without call markup

- **WHEN** an assistant answer is ordinary prose without harness call markup
- **THEN** no correction and no continuation are requested
