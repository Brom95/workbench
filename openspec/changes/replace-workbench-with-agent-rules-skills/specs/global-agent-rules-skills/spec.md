# Spec Delta

## Purpose

Defines the globally installed agent_rules skill collection and the safe removal of workbench-owned installation artifacts without disturbing other agent capabilities.

## ADDED Requirements

### Requirement: The skill collection installs globally
The installer SHALL place the agent_rules collection under ~/.agents/skills/agent_rules with an entry SKILL.md and any child skills it names. It SHALL NOT register an agent_rules Pi extension or tool, and SHALL NOT require the workbench package to be loaded.

#### Scenario: A fresh global install
- **WHEN** the installer runs for an agent home without agent_rules
- **THEN** the entry skill and its named child skills stand under the global skills directory
- **AND** the answer names those paths and says no Pi extension was registered

### Requirement: Installation is repeatable and checked
A repeated install SHALL add no duplicate skill files. A check-only invocation SHALL report missing or differing files and SHALL write nothing.

#### Scenario: The same collection is installed twice
- **WHEN** the installer runs over an identical installed collection
- **THEN** it reports every file already standing and writes no bytes

#### Scenario: An installed file differs
- **WHEN** a check finds an installed file different from the repository source
- **THEN** the check names the path and exits nonzero without repairing the file

### Requirement: Workbench removal is scoped
Removal SHALL take the pi-workbench package, its registered tools and commands, its installer, and its workbench-owned routes out of the agent home. It SHALL preserve pi-stategate, codemode, unrelated skills, reader-owned rules, and files the installer did not own.

#### Scenario: Other extensions remain installed
- **WHEN** workbench removal runs in an agent home that also holds pi-stategate and reader skills
- **THEN** pi-stategate, codemode, and the reader skills remain available
- **AND** no workbench tool or command remains registered

### Requirement: Removal preserves a recovery copy
Before deleting an installed workbench tree or changing a reader rules file, the migration SHALL create a backup outside the active package and skill directories and name that backup in its answer. It SHALL NOT silently delete legacy RULES.md or reader customizations.

#### Scenario: The reader has custom rules
- **WHEN** the live rules files contain reader-owned lines
- **THEN** the migration backs them up and leaves the lines standing unless the reader explicitly approves a move
- **AND** the answer names the backup path
