# skills-reach-a-running-session Specification

## Purpose

This capability is about a session that is already running when a skill file it has read moves underneath it. It says the loaded skill is watched off the request path while its text stands in the context, that the moved file's stale standing is pulled from the request the next call is built from and replaced by one marker line naming the skill, its file and the duty to read it again - the session record left untouched and the pull counted in the journal - and that compaction carries the marker as written, with no machinery, because the truth of the skill lives in its file.

## Requirements

### Requirement: A loaded skill file is watched while its text stands in the context

The workbench SHALL arm an asynchronous watch on a skill's file when the skill's text enters a session's context, and SHALL hold the stamp of that reading. The watch callback SHALL do the file reading off the request path, and a model request SHALL NOT read a skill file for this check. The workbench SHALL release the watch when the skill's text leaves the context, and SHALL close every watch at session shutdown.

#### Scenario: An opening arms the watch

- **WHEN** a session opens a skill file or a skill-shaped block stands in its context
- **THEN** a watch stands on the file and the held stamp is the stamp of that reading

#### Scenario: The request path reads no skill file

- **WHEN** a model request is built while the session holds loaded skills
- **THEN** no skill file was read for the check, and the held state was consulted instead

#### Scenario: The watch is released when the text leaves

- **WHEN** the skill's text leaves the context and no further opening stands
- **THEN** the watch on that file is released

#### Scenario: An opening through an unnamed tool is not seen

- **WHEN** a skill file is opened through a tool the machine does not name as file-open
- **THEN** no watch is armed for it, because the bound is the one the open counting states

### Requirement: A moved skill's stale text is pulled and replaced by the duty to read it again

When a watched skill file moves while the session runs, the workbench SHALL mark the skill stale from the watch callback, and the context the next request is built from SHALL replace each stale standing of the skill's text with one marker line naming the skill, its file and the duty to read it again. No skill body SHALL travel in the request after the pull, the session record SHALL NOT be edited, and the pull SHALL be counted in the machine's journal.

#### Scenario: Both doors are pulled

- **WHEN** a loaded skill's file moves while the session runs
- **THEN** each stale standing of its text in the context is replaced by the one marker line in the next request

#### Scenario: The record is untouched

- **WHEN** the pull replaces a stale standing
- **THEN** the session record still holds the text as it arrived, and only the request the context is built from carries the marker

#### Scenario: No body is held for the check

- **WHEN** the pull runs over a stale standing
- **THEN** no skill body is held in memory for the check

#### Scenario: The skill moves again after a re-read

- **WHEN** the skill's file moves again after the session read it anew
- **THEN** the new reading is marked the same way and the watch stays armed while the text stands

#### Scenario: The pull is counted

- **WHEN** a stale standing is replaced
- **THEN** the journal line names the pull beside the replacement, as the rules check counts its rewrites

### Requirement: Compaction carries the marker through without machinery

The marker is a duty, not data: the workbench SHALL NOT re-inject a skill body at compaction for a stale-skill marker and SHALL NOT re-read a skill file for it. The compaction summary carries the marker as written, and the truth of the skill lives in its file.

#### Scenario: A compaction runs over a context holding a marker

- **WHEN** a compaction happens while a stale-skill marker stands in the context
- **THEN** the workbench adds no skill-body carry and reads no skill file for the marker
