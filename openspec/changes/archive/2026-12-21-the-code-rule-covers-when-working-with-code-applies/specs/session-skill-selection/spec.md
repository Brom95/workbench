# session-skill-selection delta

## ADDED Requirements

### Requirement: A code-work route line names the entry skill and its exclusions

The standing rules text SHALL carry one route line for code work the run undertakes, naming the entry skill `working-with-code` and the full path of its file. The line SHALL cover reading, changing, generating or deleting code in a project, deciding whether a piece of work is a code change, and working an OpenSpec change. The line SHALL carry the exclusions: a step that only runs an existing command, reads a file to answer a question, or measures the machine's records does not open the skill.

#### Scenario: A code-work route opens the entry skill

- **WHEN** a run undertakes code work in a project
- **THEN** the standing text carries the route line with the entry skill `working-with-code` and its full file path, and the run opens that skill before the reading that serves the change or any code is written

#### Scenario: A question-only read does not open the code skill

- **WHEN** a step only runs an existing command, reads a file to answer a question, or measures the machine's records
- **THEN** the route line does not send the run to `working-with-code`, and the skill is not opened for that step
