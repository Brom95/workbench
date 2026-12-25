# Spec Delta

## MODIFIED Requirements

### Requirement: The audit reads the whole installed surface

The command SHALL enumerate every tool Pi reports as configured and every skill installed in user, project, or declared package locations, including tools and skills from foreign extensions, and SHALL read the available command inventory. The inventory SHALL include project skills under both `.agents/skills` and `.pi/skills`, as well as global reader skills and declared package skills.

#### Scenario: A foreign tool and a package skill are installed

- **WHEN** another extension registers a tool and a declared package installs a skill
- **THEN** both appear in the audit with their source and exposure or path information

#### Scenario: A tool is inactive or hidden

- **WHEN** a configured tool is not active or is hidden
- **THEN** it remains in the inventory and its state is reported rather than silently removed

#### Scenario: A project uses either local skill home

- **WHEN** the project has skills under `.agents/skills` or `.pi/skills`
- **THEN** both locations are inventoried with their full paths and source, and neither is omitted because the other exists

### Requirement: Gaps produce non-writing placement proposals

For a tool or skill with no route, the audit SHALL name the item, source, and proposed home, including an English rule sentence and graph location, and SHALL write nothing. Project-specific routes default to applicable local `AGENTS.md`, global reader rules to `~/.pi/agent/AGENTS.md`, and machine rules to minimal rule-maintenance routes.

#### Scenario: The reader receives a gap

- **WHEN** the audit finds an installed item without coverage
- **THEN** the result names the item, its source, and the proposed addition while leaving all rules, skills, commands, and package files unchanged

#### Scenario: A gap carries a rule and a home

- **WHEN** the audit analyzes an uncovered tool or skill
- **THEN** the result carries a proposed English rule sentence, the appropriate global or local `AGENTS.md` as the default home, and the entry skill or graph location for that rule

#### Scenario: A project tool has a project-specific route

- **WHEN** an uncovered tool belongs to one project
- **THEN** the proposed route is placed in that project's local `AGENTS.md`, not copied into global AGENTS or machine rules

### Requirement: Audit results default to reader rules

Audit results SHALL propose reader-owned rules for global `~/.pi/agent/AGENTS.md` or the applicable local `AGENTS.md` by default, according to their scope. Machine rules SHALL carry only the minimal routes for invoking the audit and adding rules unless the reader explicitly approves another home. No audit result SHALL write either kind of rules text or silently choose between duplicate placements.

#### Scenario: A reader rule is proposed

- **WHEN** the audit proposes a rule about the reader's way of working
- **THEN** the proposed home is the appropriate global or local `AGENTS.md` and no byte is written before the reader approves the proposal

#### Scenario: The audit pipeline needs a route

- **WHEN** the audit pipeline needs a machine route of its own
- **THEN** only the minimal route to the audit or rule-addition skill is proposed, not the analyzed tool or skill rule body

## ADDED Requirements

### Requirement: Audit detects duplicate reader rules across AGENTS homes

The audit SHALL compare global `~/.pi/agent/AGENTS.md`, applicable local `AGENTS.md` files, and machine rules for duplicate situations, routes, or rule sentences. It SHALL name each duplicate with its paths and propose which home should carry it, but SHALL NOT merge, delete, or rewrite anything without explicit reader selection.

#### Scenario: One situation is routed in global and local AGENTS

- **WHEN** the same situation has a route line in global and local `AGENTS.md`
- **THEN** the result names the situation and both paths and proposes one home without writing or merging

#### Scenario: The same rule sentence is duplicated

- **WHEN** global and local `AGENTS.md` carry the same rule sentence
- **THEN** the result names both copies and requires reader selection before either is retired

#### Scenario: The reader homes name disjoint situations

- **WHEN** every situation is named by exactly one reader route across the inspected AGENTS files
- **THEN** the result says no duplicate and proposes no move
