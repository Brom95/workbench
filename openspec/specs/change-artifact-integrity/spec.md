# change-artifact-integrity Specification

## Purpose

This capability holds the artifacts a change stands on - its checklist, its spec deltas, its proposal and its design - to the tool that owns change artifacts, and it keeps a shape check beside every write that tool makes. Its aim is that a change loses no row, no requirement heading and no whole file to a hand edit built from a partial read, and that a collapse is reported with the file named and recovered from the repository history rather than retyped from memory.

## Requirements

### Requirement: Change artifacts are written by the tool that owns them

A change checklist or a spec-delta file SHALL be written through the tool that owns change artifacts, and the skill
that teaches a run to write change artifacts SHALL name that tool. The capability SHALL NOT stop a tool call: which
tools a run uses is regulated through skills and through the reader's own rules.

#### Scenario: A row is added through the owning tool

- **WHEN** a run asks the owning tool to add a row, to close a row with its evidence, or to replace one requirement
  whole
- **THEN** the artifact stands with its headings and rows intact and passes the change validator it passed before
  the write

#### Scenario: The skill points at the owning tool

- **WHEN** a run opens the skill that teaches it to write change artifacts
- **THEN** the skill names the owning tool for a row, a closed row with its evidence, and a whole requirement
  replacement, and offers no hand-edit path beside it

### Requirement: A damaged change artifact is caught at the write and restored from history

After a write to a change artifact, the extension SHALL read the artifact back and check its shape: the file is not
empty, the section headings its type requires are present, and no row or requirement it carried is lost. A collapse
SHALL be reported as an incident naming the file and what went missing, and the recovery SHALL be the version the
repository history holds.

#### Scenario: A write empties a checklist

- **WHEN** a write leaves a checklist empty or without the section heading it carried
- **THEN** the incident names the file, the shape lost, and the history version restored, and the artifact is not
  retyped from memory
