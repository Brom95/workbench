## ADDED Requirements

### Requirement: The duty to check the step stands in the standing text the run is greeted with

The workbench SHALL carry the duty to check the step in front of the run against its rules as the closing line of the composed rules area of the standing text, and SHALL carry that duty nowhere else: not beside the answer a tool returned, and not inside a message the reader wrote.

#### Scenario: A tool answers with its own result

- **WHEN** a run takes a step whose tool result the machine is about to hand back
- **THEN** the duty stood in the standing text of the request that call was made from, and the answer the run receives carries no block added to the tool's own result

#### Scenario: The duty is not written into what the reader wrote

- **WHEN** a message the reader sent reaches the conversation
- **THEN** its content stands as the reader wrote it, and the duty reaches the run from the standing text of the next request
