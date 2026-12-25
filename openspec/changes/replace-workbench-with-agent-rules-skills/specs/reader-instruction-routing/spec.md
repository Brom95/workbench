# Spec Delta

## REMOVED Requirements

### Requirement: A reader message lands in an open change, a rules file, or a new proposal
**Reason**: The workbench rules tool is retired with the extension.
**Migration**: Use the agent_rules skill pipeline and explicit global or local AGENTS.md placement.

### Requirement: The rules tool names which rules text a rule belongs to
**Reason**: The workbench rules tool is retired with the extension.
**Migration**: Use the agent_rules skill pipeline and explicit global or local AGENTS.md placement.

### Requirement: The rules tool names the home the instruction belongs to
**Reason**: The workbench rules tool is retired with the extension.
**Migration**: Use the agent_rules skill pipeline and explicit global or local AGENTS.md placement.

### Requirement: A written rule keeps the form the machine uses for it
**Reason**: The workbench rules tool is retired with the extension.
**Migration**: Use the agent_rules skill pipeline and explicit global or local AGENTS.md placement.

### Requirement: The local place is named by an optional project path
**Reason**: The workbench rules tool is retired with the extension.
**Migration**: Use the agent_rules skill pipeline and explicit global or local AGENTS.md placement.

### Requirement: An instruction change is routed by its owner and effect
**Reason**: The workbench rules tool is retired with the extension.
**Migration**: Use the agent_rules skill pipeline and explicit global or local AGENTS.md placement.

### Requirement: A standing rule is written by the rules tool
**Reason**: The workbench rules tool is retired with the extension.
**Migration**: Use the agent_rules skill pipeline and explicit global or local AGENTS.md placement.

## ADDED Requirements

### Requirement: Rule formation belongs to the agent_rules skill pipeline
The agent_rules skill pipeline SHALL form rule placement from the instruction and the applicable AGENTS.md files. It SHALL name the chosen global or local home and SHALL NOT depend on a registered workbench rules tool.

#### Scenario: A reader instruction is routed
- **WHEN** the pipeline receives a reader instruction
- **THEN** it names global AGENTS.md, an applicable local AGENTS.md, or an existing skill file
- **AND** it writes only after the reader approves that placement

### Requirement: Reader-owned changes retain explicit approval
The pipeline SHALL preserve reader-owned lines unless the reader explicitly approves a change, and SHALL read the changed AGENTS.md back before answering.

#### Scenario: An approved global rule
- **WHEN** the reader approves a rule for global AGENTS.md
- **THEN** unrelated lines remain byte-identical
- **AND** the answer names the path and the read-back result
