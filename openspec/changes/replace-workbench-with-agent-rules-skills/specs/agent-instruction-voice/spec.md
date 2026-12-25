# Spec Delta

## REMOVED Requirements

### Requirement: Instruction text a run is given uses the names the harness uses
**Reason**: The workbench instruction-composition contract is retired with the extension.
**Migration**: Use the agent_rules pipeline rule voice and skill-body boundaries.

### Requirement: The wording is guarded by a test that reads the text a run is given
**Reason**: The workbench instruction-composition contract is retired with the extension.
**Migration**: Use the agent_rules pipeline rule voice and skill-body boundaries.

### Requirement: Composed standing text names no tool hidden from the run
**Reason**: The workbench instruction-composition contract is retired with the extension.
**Migration**: Use the agent_rules pipeline rule voice and skill-body boundaries.

### Requirement: The standing rules carry the order a run walks before writing code
**Reason**: The workbench instruction-composition contract is retired with the extension.
**Migration**: Use the agent_rules pipeline rule voice and skill-body boundaries.

### Requirement: The standing rules block is placed where a run reads it and counted as rules
**Reason**: The workbench instruction-composition contract is retired with the extension.
**Migration**: Use the agent_rules pipeline rule voice and skill-body boundaries.

### Requirement: Both live rules texts stand as a catalogue of the situations a run meets
**Reason**: The workbench instruction-composition contract is retired with the extension.
**Migration**: Use the agent_rules pipeline rule voice and skill-body boundaries.

### Requirement: The machine rules text carries its catalogue and the call shape a run needs
**Reason**: The workbench instruction-composition contract is retired with the extension.
**Migration**: Use the agent_rules pipeline rule voice and skill-body boundaries.

### Requirement: The call-shape part states how a result is printed and how a text search is written
**Reason**: The workbench instruction-composition contract is retired with the extension.
**Migration**: Use the agent_rules pipeline rule voice and skill-body boundaries.

### Requirement: A rule line is written in English
**Reason**: The workbench instruction-composition contract is retired with the extension.
**Migration**: Use the agent_rules pipeline rule voice and skill-body boundaries.

## ADDED Requirements

### Requirement: Rule lines use ordinary English vocabulary
The pipeline SHALL write rule lines in English with ordinary names for tools, actions, and decisions. It SHALL NOT invent a tool name, restate an earlier defect as a standing rule, or duplicate a procedure body from an entry skill.

#### Scenario: A proposed rule duplicates a skill procedure
- **WHEN** a proposed rule repeats steps already carried by an entry skill
- **THEN** the pipeline names the skill path instead of writing the duplicated steps
- **AND** every written rule line remains in English

### Requirement: A rule placement keeps one voice and one home
The pipeline SHALL apply the same wording policy to global and local rule lines and SHALL NOT carry the same procedure in two places. It SHALL report a missing or duplicated policy before writing.

#### Scenario: A policy is missing from a proposed rule set
- **WHEN** the pipeline finds that a required reader policy has no rule line
- **THEN** it reports the missing policy and writes nothing until the reader approves a correction

### Requirement: Instruction length is explicitly bounded
The pipeline SHALL state the character or rule-count bound used for an instruction file and SHALL refuse or split a proposed file that exceeds it rather than silently truncating reader rules.

#### Scenario: A proposed file exceeds its bound
- **WHEN** a proposed AGENTS.md exceeds the stated bound
- **THEN** the pipeline names the bound and proposes a split or removal
- **AND** it writes no truncated file
