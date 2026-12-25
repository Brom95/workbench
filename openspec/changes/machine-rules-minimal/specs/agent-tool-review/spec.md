# Spec Delta

## ADDED Requirements

### Requirement: Reader AGENTS files replace the legacy global rules file

Reader rules SHALL stand in global `~/.pi/agent/AGENTS.md` and applicable local `AGENTS.md` files. Legacy `RULES.md` SHALL NOT be treated as a watched reader rules source; a guard that finds it SHALL name that path and propose an explicit migration without writing, deleting, or merging it.

#### Scenario: Global AGENTS is the reader rules home

- **WHEN** the agent home holds global `AGENTS.md`
- **THEN** the guard reads that file as reader rules and does not require a separate global `RULES.md`

#### Scenario: Legacy RULES is left standing

- **WHEN** legacy `RULES.md` exists beside the AGENTS files
- **THEN** the guard names the legacy path and the proposed AGENTS migration target and leaves the file unchanged pending reader approval

#### Scenario: A project has local AGENTS

- **WHEN** the project holds a local `AGENTS.md`
- **THEN** the guard includes that local path in reader-rule inventory and duplicate comparison

### Requirement: A behavior comment reaches the selected reader AGENTS in the same run

When the reader states how the agent or machine should behave, the rules-writing path SHALL place the comment in global `~/.pi/agent/AGENTS.md` for global behavior or the applicable local `AGENTS.md` for project behavior, and SHALL hot-reload it so the next request carries it. A comment about a workbench-owned mechanism SHALL go to `MACHINE_RULES.md`; an ambiguous comment SHALL write nothing and name the candidate homes.

#### Scenario: The comment becomes a global rule while the run works

- **WHEN** the reader states global behavior
- **THEN** global `AGENTS.md` carries it, the next request is rewritten with it, and the run writes no message about the move

#### Scenario: The comment becomes a project rule while the run works

- **WHEN** the reader states behavior for one project
- **THEN** the local `AGENTS.md` carries it, global AGENTS and machine rules receive no copy, and the next request carries the local rule

#### Scenario: A rule that states no behaviour is not added

- **WHEN** the comment states no behaviour a run can act on and a check can see
- **THEN** it is folded into the list item that already carries it, or it is not written

#### Scenario: A mechanism comment and a reader comment are ambiguous

- **WHEN** the comment could maintain a workbench mechanism or state reader behavior
- **THEN** no byte is written and the answer names both candidate homes

## REMOVED Requirements

### Requirement: The machine's global rules text is one file, and nothing stands beside it
**Reason**: Reader rules now have global and local AGENTS homes, and legacy RULES.md is retired rather than kept as the sole global reader file.
**Migration**: Use the added reader-AGENTS requirement and migrate legacy RULES.md explicitly with reader approval.

### Requirement: A comment about how the agent should behave reaches the one rules file in the same run
**Reason**: Behavior comments can belong to global reader rules, local project rules, or machine-owned mechanism rules.
**Migration**: Use the added selected-AGENTS hot-reload requirement; ambiguous comments remain unwritten.
