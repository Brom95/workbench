## MODIFIED Requirements

### Requirement: A reminder reaches the run at the step the rule governs, and stops nothing

The workbench SHALL, when a call performs an action a standing rule governs, carry in that call's own answer one
line naming the action shape the rule governs, what the step owes, and the call that would pay it. The line SHALL NOT
name a rule by its number, SHALL NOT restate the rule's wording, SHALL NOT name rules the action cannot break, and
SHALL NOT delay, refuse, or undo the action it travels with.

#### Scenario: A planning step is reminded of what it owes

- **WHEN** a call writes a planning record or closes a row of a change, and a standing rule governs that action shape
- **THEN** the answer of that call carries one line naming the action shape, what the step owes, and the call that
  pays it, names no rule number, and the call's own work stands done

#### Scenario: A step no rule reaches says nothing

- **WHEN** a call performs an action no standing rule governs
- **THEN** its answer carries no reminder line

#### Scenario: The reminder is a line and names no rule wording

- **WHEN** a reminder line is composed for a step
- **THEN** it quotes no wording of the rule, names no rule number, and stands within the character bound the change
  names