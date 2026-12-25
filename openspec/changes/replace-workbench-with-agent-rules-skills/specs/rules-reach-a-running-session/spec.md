# Spec Delta

## REMOVED Requirements

### Requirement: The standing rules stand in every request the run sends
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: The rules block is checked at the named moments, not only at the start
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: A stale rules block is not kept to save a prompt cache
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: The check says what it looked at
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: A reminder reaches the run at the step the rule governs, and stops nothing
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: The installer of the workbench writes the rules that bind its own skills and tools
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: The agent home holds the two rules texts the machine reads
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: The standing text composes no section beside the rules blocks
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: A changed rules text reaches the session through the standing text
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: Each live rules text is watched by a watch standing on that file
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: A re-read that answers the text already held is no rule that moved
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

### Requirement: The rules block rides after the compaction summary as its own entry
**Reason**: Workbench prompt composition and file watches are retired with the extension.
**Migration**: Use Pi native AGENTS.md loading and the globally installed agent_rules skills.

## ADDED Requirements

### Requirement: Native AGENTS loading delivers the rule set
The agent SHALL obtain global and applicable local AGENTS.md through Pi native instruction loading. It SHALL NOT inject workbench marked rules blocks, maintain workbench watches, or rewrite requests to add a rules section.

#### Scenario: A run starts with native instruction files
- **WHEN** a run starts with global and applicable local AGENTS.md files
- **THEN** the run receives those files through Pi native loading
- **AND** no workbench rules block or workbench watch is created

#### Scenario: A rules file changed before a new run
- **WHEN** a global or local AGENTS.md changed before a new run starts
- **THEN** the new run reads the changed file through native loading
- **AND** no workbench request rewrite is needed
