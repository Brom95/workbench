# Spec Delta

## REMOVED Requirements

### Requirement: The reader can invoke the whole-surface audit
**Reason**: The registered workbench audit command is retired with the extension.
**Migration**: Use a read-only agent_rules audit skill and explicit reader approval for any proposal.

### Requirement: The audit reads the whole installed surface
**Reason**: The registered workbench audit command is retired with the extension.
**Migration**: Use a read-only agent_rules audit skill and explicit reader approval for any proposal.

### Requirement: Coverage names a real route
**Reason**: The registered workbench audit command is retired with the extension.
**Migration**: Use a read-only agent_rules audit skill and explicit reader approval for any proposal.

### Requirement: Gaps produce non-writing placement proposals
**Reason**: The registered workbench audit command is retired with the extension.
**Migration**: Use a read-only agent_rules audit skill and explicit reader approval for any proposal.

### Requirement: Tool exposure is separate from missing coverage
**Reason**: The registered workbench audit command is retired with the extension.
**Migration**: Use a read-only agent_rules audit skill and explicit reader approval for any proposal.

### Requirement: Inventory failures are stated
**Reason**: The registered workbench audit command is retired with the extension.
**Migration**: Use a read-only agent_rules audit skill and explicit reader approval for any proposal.

### Requirement: Ordinary audit leaves covered items alone
**Reason**: The registered workbench audit command is retired with the extension.
**Migration**: Use a read-only agent_rules audit skill and explicit reader approval for any proposal.

### Requirement: Force audit re-weighs the whole graph
**Reason**: The registered workbench audit command is retired with the extension.
**Migration**: Use a read-only agent_rules audit skill and explicit reader approval for any proposal.

### Requirement: Audit results default to reader rules
**Reason**: The registered workbench audit command is retired with the extension.
**Migration**: Use a read-only agent_rules audit skill and explicit reader approval for any proposal.

### Requirement: Audit variants require explicit selection
**Reason**: The registered workbench audit command is retired with the extension.
**Migration**: Use a read-only agent_rules audit skill and explicit reader approval for any proposal.

## ADDED Requirements

### Requirement: Any audit is a read-only skill procedure
When the reader asks for an audit, the agent_rules skill SHALL inspect installed tools, skills, commands, and AGENTS.md routes and return uncovered items with proposed homes. It SHALL write no rules, skill, command, or package file and SHALL NOT register a workbench audit command.

#### Scenario: The reader requests an audit
- **WHEN** the reader requests an audit through the agent_rules skill
- **THEN** the skill returns an inventory and coverage report
- **AND** no file changes and no workbench command remains registered

#### Scenario: An uncovered tool is found
- **WHEN** the audit finds a tool without a route
- **THEN** the report names the tool, its source, and a proposed placement
- **AND** it writes nothing until the reader explicitly approves a proposal
