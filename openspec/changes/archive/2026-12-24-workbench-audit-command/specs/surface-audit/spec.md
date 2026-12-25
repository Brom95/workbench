# Spec Delta

## Purpose

A reader can audit the complete installed tool and skill surface and receive specific placement suggestions. The audit leaves user rules, skills, commands, and foreign package files unchanged.

## ADDED Requirements

### Requirement: The reader can invoke the whole-surface audit
The workbench SHALL provide the reader-invoked command `/workbench_audit` for auditing installed tools and skills without requiring a model prompt or a tool call.

#### Scenario: The reader asks for the audit
- **WHEN** the reader invokes `/workbench_audit`
- **THEN** the command reads the current inventory and returns the audit result

#### Scenario: The reader initializes the workbench
- **WHEN** the reader invokes `/workbench_init`
- **THEN** the command performs its installation checks, invokes the same whole-surface audit and returns the combined report

### Requirement: The audit reads the whole installed surface
The command SHALL enumerate every tool Pi reports as configured and every skill installed in user, project, or declared package locations, including tools and skills from foreign extensions, and SHALL read the available command inventory.

#### Scenario: A foreign tool and a package skill are installed
- **WHEN** another extension registers a tool and a declared package installs a skill
- **THEN** both appear in the audit with their source and exposure or path information

#### Scenario: A tool is inactive or hidden
- **WHEN** a configured tool is not active or is hidden
- **THEN** it remains in the inventory and its state is reported rather than silently removed

### Requirement: Coverage names a real route
A tool SHALL be reported as covered only when an existing standing route, catalog group, mechanism sentence, skill body, or command names its call; a skill SHALL be reported as covered only when a command, rules route, or entry skill names its file.

#### Scenario: An installed tool has no naming route
- **WHEN** no existing route, catalog group, mechanism sentence, skill body, or command names the tool call
- **THEN** the audit reports the tool as uncovered instead of inferring coverage from its installation

#### Scenario: A skill is named only by an entry skill
- **WHEN** an entry skill names the installed skill file
- **THEN** the audit reports that skill as covered through the entry skill route

### Requirement: Gaps produce non-writing placement proposals
When a tool or skill has no route, the command SHALL name the item, its source, and a proposed home such as a rules text, catalog group, command, or entry skill, and SHALL write nothing to any file.

#### Scenario: The reader receives a gap
- **WHEN** the audit finds an installed item without coverage
- **THEN** the result names the item, its source, and the proposed addition while leaving all rules, skills, commands, and package files unchanged

### Requirement: Tool exposure is separate from missing coverage
The command SHALL report inactive, deferred, codemode, and hidden tools with their state; a hidden tool SHALL NOT be proposed as a missing route merely because it is hidden.

#### Scenario: A tool is intentionally hidden
- **WHEN** the audit reads a hidden configured tool
- **THEN** it reports the hidden state and does not treat that state alone as a routing defect

### Requirement: Inventory failures are stated
When a tool, command, or skill inventory cannot be read, the command SHALL name the unavailable source and SHALL NOT declare the remaining items covered from an incomplete inventory.

#### Scenario: One inventory source fails
- **WHEN** the command inventory cannot be read while the tool inventory succeeds
- **THEN** the result names the failed source and does not present the audit as complete
