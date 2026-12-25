# Spec Delta

## ADDED Requirements

### Requirement: An instruction change is routed by its owner and effect
When an instruction changes a file, the run SHALL edit reader-owned configuration and documentation directly, and SHALL open the repository's OpenSpec change before writing machine-owned skills, rules, installers, code, or behavior.

#### Scenario: Reader-owned documentation is edited
- **WHEN** a run changes `AGENTS.md`, `RULES.md`, or a user skill
- **THEN** the run edits it directly without OpenSpec or tests

#### Scenario: A machine-owned skill is edited
- **WHEN** a run changes a skill shipped by the workbench
- **THEN** the run opens the repository's OpenSpec change before writing the skill body
- **AND** the run synchronizes the installed copy through the installer after the change

#### Scenario: Ownership or effect is ambiguous
- **WHEN** a run cannot tell whether the file is reader-owned or machine-owned
- **THEN** the run writes nothing and names both readings
