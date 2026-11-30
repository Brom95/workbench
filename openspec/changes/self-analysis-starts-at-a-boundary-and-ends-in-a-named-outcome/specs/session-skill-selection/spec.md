# session-skill-selection Delta

## MODIFIED Requirements

### Requirement: A skill whose trigger holds is carried into the run

The workbench SHALL hold, beside each of its skills, the situation that puts that skill into a run, and when the situation holds it SHALL carry the body of the skill into the run's context rather than only its name and description. The situations the workbench computes include the run's own boundaries - a session settling after work, and a change the session moved into the archive. When no situation holds, no body is carried, and the standing measure names both.

#### Scenario: the machine decides, not the run

- **WHEN** a run stands in a situation a skill names as its own
- **THEN** the skill's body stands in the context the run is greeted with, and the run is not asked to go and read it

#### Scenario: no trigger, no cost

- **WHEN** a run stands in no situation any skill names
- **THEN** no body is carried, and the measure says how many characters that saved beside what the run still paid

#### Scenario: a carried body is named with its trigger

- **WHEN** a skill is carried into a run
- **THEN** the measure names the skill, the trigger that carried it, and the characters it cost that run

#### Scenario: the run's own boundary names itself beside the skill it carried

- **WHEN** a session settles after making tool calls, or moves a change into the archive
- **THEN** the skill whose work belongs at that boundary is carried by it, the answer names which boundary carried the skill, and the characters carried are counted
