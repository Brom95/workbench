## MODIFIED Requirements

### Requirement: A comment about how the agent should behave reaches the one rules file in the same run

The workbench kernel SHALL write a comment the reader makes about how the agent or the machine should behave into
`~/.pi/agent/RULES.md` during the run it is made in, and the rules a running session is greeted with SHALL carry it
before that run's next request leaves.

#### Scenario: the comment becomes a rule while the run works

- **WHEN** the reader says how the agent should behave
- **THEN** `~/.pi/agent/RULES.md` carries it, the request about to leave is rewritten with it, and the run is
  written nothing about the move: no message naming moved rules is put into the session

#### Scenario: a rule that states no behaviour is not added

- **WHEN** the comment states no behaviour a run can act on and a check can see
- **THEN** it is folded into the list item that already carries it, or it is not written
