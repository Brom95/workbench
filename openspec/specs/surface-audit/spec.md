# surface-audit Specification

## Purpose

A reader can audit the complete installed tool and skill surface and receive specific placement suggestions. The audit leaves user rules, skills, commands, and foreign package files unchanged.

## Requirements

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
When a tool or skill has no route, the command SHALL name the item, its source, and a proposed home such as a rules text, catalog group, command, or entry skill, and SHALL write nothing to any file. The proposal SHALL also name an English rule sentence and the graph location that would carry it; by default the proposed rule home is the reader's own RULES.md.

#### Scenario: The reader receives a gap
- **WHEN** the audit finds an installed item without coverage
- **THEN** the result names the item, its source, and the proposed addition while leaving all rules, skills, commands, and package files unchanged

#### Scenario: A gap carries a rule and a home
- **WHEN** the audit analyzes an uncovered tool or skill
- **THEN** the result carries a proposed English rule sentence, the reader's RULES.md as the default home, and the entry skill or graph location for that rule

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

### Requirement: Ordinary audit leaves covered items alone
The ordinary audit SHALL NOT ask for a new rule or placement for a tool or skill that already has a real route. It SHALL report the existing route as coverage and continue to inspect only uncovered items.

#### Scenario: A covered item is not reopened
- **WHEN** the ordinary audit reads a tool or skill with an existing route
- **THEN** the result names that route as coverage and proposes no replacement or move for the item

### Requirement: Force audit re-weighs the whole graph
When the reader invokes `/workbench_audit force`, the command SHALL analyze every tool and skill, including covered items, and SHALL propose whether each current rule and graph placement stands or should be re-weighed. It SHALL write nothing.

#### Scenario: Covered and uncovered items are both analyzed
- **WHEN** the force audit reads the installed surface
- **THEN** covered and uncovered items both appear with their current placement and a non-writing analysis result

#### Scenario: An existing route no longer fits
- **WHEN** an existing route is a step of a meta-skill or duplicates another route
- **THEN** the proposal names the route to move or retire and the meta-skill or category that would carry it without writing either

#### Scenario: The current placement still fits
- **WHEN** the force audit finds that an item's current rule and placement still answer its work
- **THEN** the result says that the placement stands and proposes no restructuring

### Requirement: Audit results default to reader rules
Audit results SHALL propose reader-owned rules for the reader's own RULES.md by default. Machine rules SHALL carry only the minimal routes for invoking the audit and adding rules unless the reader explicitly approves another home. No audit result SHALL write either rules text.

#### Scenario: A reader rule is proposed
- **WHEN** the audit proposes a rule about the reader's way of working
- **THEN** the proposed home is the reader's RULES.md and no byte is written before the reader approves the proposal

#### Scenario: The audit pipeline needs a route
- **WHEN** the audit pipeline needs a machine route of its own
- **THEN** only the minimal route to the audit or rule-addition skill is proposed, not the analyzed tool or skill rule body

### Requirement: Audit variants require explicit selection
When the agent's proposal and a reader-supplied alternative differ, the audit SHALL present both variants with their rule text and placement and SHALL NOT choose or merge them silently. The selected variant SHALL be named only after the reader approves it.

#### Scenario: The reader supplies an alternative
- **WHEN** the reader supplies an alternative to the agent's proposal
- **THEN** both variants are presented and neither is written or merged automatically

#### Scenario: The reader selects a variant
- **WHEN** the reader selects one of the variants
- **THEN** the answer names the selected variant and its placement and leaves any further write to the approved change or rules step
