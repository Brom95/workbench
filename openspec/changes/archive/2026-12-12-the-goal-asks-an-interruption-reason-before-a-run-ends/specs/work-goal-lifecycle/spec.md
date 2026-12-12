## ADDED Requirements

### Requirement: A run does not settle with open rows unless it names an interruption reason, and the goal tells the agent the work is not finished

While a change's goal stands active and its checklist holds open rows, a run that settles SHALL NOT end clean
unless it names an interruption reason: the goal SHALL tell the ending agent that the work is not finished and
name the open row it was left on. A report to the reader, or an answer that stops to reply to him, is not an
interruption reason. The reason stands on the goal with the hand that recorded it and the moment, and the mark of
the unannounced end owes the reason beside it.

#### Scenario: A run settles with open rows and names no reason

- **WHEN** a run under an active goal with open rows settles without naming an interruption reason
- **THEN** the goal tells the ending agent the work is not finished and names the open row, and the end does not
  pass as a clean stop

#### Scenario: A report is offered as the reason

- **WHEN** a report or an answer to the reader is offered as the reason to end
- **THEN** it is not an interruption reason, and the goal still tells the agent the work is not finished

#### Scenario: An interruption reason is named before the end

- **WHEN** a run names an interruption reason before it settles
- **THEN** the goal holds the reason with its hand and moment, and the run ends having named a stop