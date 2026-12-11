# rules-reach-a-running-session Specification Delta

## REMOVED Requirements

### Requirement: The rules block survives compaction with its origin named

**Reason**: Measured on this machine on 2026-12-11: pi's runner keeps the last non-null `session_before_compact`
result, and the workbench's stub won every compaction scanned - 69 entries over ~/.pi/agent/sessions. The stub
replaced the whole summary: one sentence, the rules block and the chain of earlier stubs. The structured summary
pi-vcc compiles was computed and thrown away at every compaction, and every compaction prepended another copy of the
block - the final summary of session 2026-12-11T04-13-45-057Z stood at 12449 characters carrying 8 copies of the
block and no memory of the folded discussion. The rules never left the context - they ride the system prompt of
every request - but the agent lost the discussion, and the rules sat under their own stale copies.
**Migration**: The added requirement below carries the same guarantee by a new shape: the block rides after the
summary as its own entry, and the system-prompt carry stands unchanged.

## ADDED Requirements

### Requirement: The rules block rides after the compaction summary as its own entry

The workbench SHALL NOT write the compaction summary: the summary stands as its writer wrote it, whether pi's
summariser or a compaction extension. After a compaction finishes, when its saved summary holds no marked rules
block, the workbench SHALL put the marked block back as its own entry, naming the rules file and the moment that
text was read, whether the summary came from pi or from an extension.

#### Scenario: A summary an extension wrote stands as it was

- **WHEN** a compaction extension supplies the summary of a compaction
- **THEN** the workbench answers `session_before_compact` with nothing, and the summary's own content stands in the session unchanged

#### Scenario: A summary without the block is followed by the block as its own entry

- **WHEN** a compaction finishes with a saved summary that holds no marked rules block, whether the summary came from pi or from an extension
- **THEN** the marked block is put back as its own entry, it names the rules file and the moment of the reading, and it is injected without starting a run

#### Scenario: A summary that carries the block is met with nothing

- **WHEN** a compaction finishes with a saved summary that already carries the marked rules block
- **THEN** no second entry is injected and no copy of the block is added to the summary
