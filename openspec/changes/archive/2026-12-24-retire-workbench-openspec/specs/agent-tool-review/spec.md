# Spec Delta

## REMOVED Requirements

### Requirement: A cited failure is reproducible when the row closes
**Reason**: The requirement describes the removed OpenSpec planning tool, its work record, its archive or an archive-specific boundary.
**Migration**: Use the native OpenSpec CLI and skills; the general boundary remains in the added requirement.

### Requirement: A check that reads the project's own work files survives the work finishing
**Reason**: The requirement describes the removed OpenSpec planning tool, its work record, its archive or an archive-specific boundary.
**Migration**: Use the native OpenSpec CLI and skills; the general boundary remains in the added requirement.

### Requirement: A change with a proposal and no rows is read as queued
**Reason**: The requirement describes the removed OpenSpec planning tool, its work record, its archive or an archive-specific boundary.
**Migration**: Use the native OpenSpec CLI and skills; the general boundary remains in the added requirement.

### Requirement: An archive refuses while a named capability has no delta
**Reason**: The requirement describes the removed OpenSpec planning tool, its work record, its archive or an archive-specific boundary.
**Migration**: Use the native OpenSpec CLI and skills; the general boundary remains in the added requirement.

### Requirement: A capability the proposal never named is not checked
**Reason**: The requirement describes the removed OpenSpec planning tool, its work record, its archive or an archive-specific boundary.
**Migration**: Use the native OpenSpec CLI and skills; the general boundary remains in the added requirement.

### Requirement: Archived work that stopped on purpose is told from unfinished work
**Reason**: The requirement describes the removed OpenSpec planning tool, its work record, its archive or an archive-specific boundary.
**Migration**: Use the native OpenSpec CLI and skills; the general boundary remains in the added requirement.

### Requirement: The preflight names what an archive will refuse
**Reason**: The requirement describes the removed OpenSpec planning tool, its work record, its archive or an archive-specific boundary.
**Migration**: Use the native OpenSpec CLI and skills; the general boundary remains in the added requirement.

### Requirement: An archive names the placeholder Purpose it wrote
**Reason**: The requirement describes the removed OpenSpec planning tool, its work record, its archive or an archive-specific boundary.
**Migration**: Use the native OpenSpec CLI and skills; the general boundary remains in the added requirement.

### Requirement: A call the tool can read is taken, and a refusal states the shape it wanted
**Reason**: The requirement describes the removed OpenSpec planning tool, its work record, its archive or an archive-specific boundary.
**Migration**: Use the native OpenSpec CLI and skills; the general boundary remains in the added requirement.

### Requirement: A boundary hands the run no work it was not asked for
**Reason**: The requirement describes the removed OpenSpec planning tool, its work record, its archive or an archive-specific boundary.
**Migration**: Use the native OpenSpec CLI and skills; the general boundary remains in the added requirement.

## ADDED Requirements

### Requirement: The kernel sends no unsolicited reader message at a boundary

The workbench kernel SHALL NOT hand a settling session an entry that offers an analysis or names reading and proposing as work owed at a boundary, and SHALL send nothing to the reader on its own.

#### Scenario: nothing leaves to the reader by itself

- **WHEN** any boundary the kernel marks stands in a run
- **THEN** no message reaches the reader from the kernel, and the only route a message to him takes is a call the run makes itself
