# Proposal

## Why

The reader said on 2026-11-28 that he wants the agent to restart itself and to archive finished changes itself. The rule now stands in the machine's rules text. Three places in this repository still tell a run the opposite: the change tool's own instructions say an archive belongs to the reader's named word rather than to the agent's judgement, the pipeline text the work tool answers with describes the archive step as happening on the reader's named word, and the pipeline skill lists the archive of a change among the things that stay the reader's word. A finished change therefore sits in the tree as open work until a message arrives, and the reading that lists active changes shows finished work beside unfinished work.

The confirmation the CLI asks for does not go away: an archive still needs the change name repeated, and a change with a row still open is still refused. What changes is whose hand turns the confirmation - a run that closed the last row closes the change.

## What Changes

- The change tool's instructions tell the run to archive a change whose rows are all closed, and keep the repeated name as the confirmation and the open-row count as the refusal.
- The pipeline text in the work tool describes the archive step as the run's own step after the last row closes.
- The end-of-work reading says that closing the last row makes the change done and the archive the run's next step, rather than a word to wait for.
- The pipeline skill drops the archive of a change from the list of things that stay the reader's word. The archive order when two changes touch one capability stays his, because that is a choice between two finished things, not a completion.

## Capabilities

### New Capabilities

None. The work belongs to the existing capability `openspec-workflow-access`.

### Modified Capabilities

- `openspec-workflow-access`: the requirement `A change is opened and archived through the tool` keeps its mechanism and gains a scenario for a run archiving the work it finished.

## Impact

- `units/workbench/index.ts`: the change tool's instructions, the pipeline line the work tool answers with, and the sentence the end-of-work reading produces.
- `skills/openspec-pipeline/SKILL.md`: the archive step and the list of what stays the reader's word.
- No new commands, no change to the CLI calls, no change to what refuses an archive.