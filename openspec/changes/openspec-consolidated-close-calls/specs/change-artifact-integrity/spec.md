# Spec Delta

## MODIFIED Requirements

### Requirement: Change artifacts are written by the tool that owns them

A change's artifacts SHALL be written through the tool that owns them, and the artifact skill SHALL name that tool. A checklist row SHALL close through that tool when available; if it is unavailable, a manual edit SHALL be allowed only when the same edit ticks the row and adds a `Measured` evidence note under it. A tick without that note SHALL be refused. The capability SHALL NOT stop a tool call.

#### Scenario: A row is added through the owning tool

- **WHEN** a run asks the owning tool to add a row, to close a row with its evidence, or to replace one requirement whole
- **THEN** the artifact stands with its headings and rows intact and passes the change validator it passed before the write

#### Scenario: The skill points at the owning tool

- **WHEN** a run opens the skill that teaches it to write change artifacts
- **THEN** the skill names the owning tool for a row, a closed row with its evidence, and a whole requirement replacement, offers no hand-edit path for other artifacts, and names the evidenced manual fallback only for a row close

#### Scenario: A manual row close carries evidence

- **WHEN** a run edits an open row of an active change's `tasks.md` and the same edit ticks it and adds a `Measured` note under it
- **THEN** the row closes with that evidence under it

#### Scenario: A manual row tick has no evidence

- **WHEN** a run edits an open row of an active change's `tasks.md` and ticks it without adding a `Measured` note under it
- **THEN** the edit is refused and the row stays open
