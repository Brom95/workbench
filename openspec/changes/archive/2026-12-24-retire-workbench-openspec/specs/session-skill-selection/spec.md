# Spec Delta

## REMOVED Requirements

### Requirement: The session is told which of the machine's skills carry its work
**Reason**: The requirement includes detection of an active OpenSpec change through the removed workbench OpenSpec layer.
**Migration**: Use the added route requirement for work owned by the remaining machine skills.

## ADDED Requirements

### Requirement: The session states routes only for work the machine owns

The extension MUST state the machine's skills in the standing rules text as routes: a line names one situation and the entry skill that carries it, with the path of the file the run opens. The standing text MUST NOT compose a list of every skill, MUST NOT name a second skill for the same situation, and MUST NOT remove a skill from what the session can reach.

#### Scenario: A session starts where no route applies

- **WHEN** a run begins in a directory that holds no routed work
- **THEN** the standing text carries no route line, and every skill the machine holds remains openable by its named path

## MODIFIED Requirements

### Requirement: A code-work route line names the entry skill and its exclusions

The standing rules text SHALL carry one route line for code work the run undertakes, naming the entry skill `working-with-code` and the full path of its file. The line SHALL cover reading, changing, generating or deleting code in a project, and deciding whether a piece of work is a code change. The line SHALL carry the exclusions: a step that only runs an existing command, reads a file to answer a question, or measures the machine's records does not open the skill.

#### Scenario: A code-work route opens the entry skill

- **WHEN** a run undertakes code work in a project
- **THEN** the standing text carries the route line with the entry skill `working-with-code` and its full file path, and the run opens that skill before the reading that serves the change or any code is written

#### Scenario: A question-only read does not open the code skill

- **WHEN** a step only runs an existing command, reads a file to answer a question, or measures the machine's records
- **THEN** the route line does not send the run to `working-with-code`, and the skill is not opened for that step
