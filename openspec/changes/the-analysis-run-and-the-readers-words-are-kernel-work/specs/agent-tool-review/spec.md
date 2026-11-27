## ADDED Requirements

### Requirement: The kernel offers the analysis after a change is archived

The workbench kernel SHALL put a session analysis offer into the session that archived a change, naming what the analysis would read and what it may change, and SHALL NOT start the analysis without the reader's word.

#### Scenario: an archive leaves an offer behind
- **WHEN** a change with every task row closed is archived during a run
- **THEN** the session carries an offer naming the record the analysis would read and the kinds of change it may propose: an extension, a change to an extension, a rule, a change to a rule, or nothing

#### Scenario: declining costs nothing
- **WHEN** the reader does not ask for the analysis
- **THEN** no analysis runs, and the next archive offers again

### Requirement: A comment about how the agent should behave reaches the one rules file in the same run

The workbench kernel SHALL write a comment the reader makes about how the agent or the machine should behave into `~/.pi/agent/RULES.md` during the run it is made in, and the rules a running session is greeted with SHALL carry it before that run's next request leaves.

#### Scenario: the comment becomes a rule while the run works
- **WHEN** the reader says how the agent should behave
- **THEN** `~/.pi/agent/RULES.md` carries it, the request about to leave is rewritten with it, and the agent is told once which rules moved

#### Scenario: a rule that states no behaviour is not added
- **WHEN** the comment states no behaviour a run can act on and a check can see
- **THEN** it is folded into the list item that already carries it, or it is not written
