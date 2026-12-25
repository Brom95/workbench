# Spec Delta

## MODIFIED Requirements

### Requirement: Gaps produce non-writing placement proposals
When a tool or skill has no route, the command SHALL name the item, its source, and a proposed home such as a rules text, catalog group, command, or entry skill, and SHALL write nothing to any file. The proposal SHALL also name an English rule sentence and the graph location that would carry it; by default the proposed rule home is the reader's own RULES.md.

#### Scenario: The reader receives a gap
- **WHEN** the audit finds an installed item without coverage
- **THEN** the result names the item, its source, and the proposed addition while leaving all rules, skills, commands, and package files unchanged

#### Scenario: A gap carries a rule and a home
- **WHEN** the audit analyzes an uncovered tool or skill
- **THEN** the result carries a proposed English rule sentence, the reader's RULES.md as the default home, and the entry skill or graph location for that rule

## ADDED Requirements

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
