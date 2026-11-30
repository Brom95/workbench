# Proposal

## Why

Twice in one session the checklist and the spec-delta text of an open change were destroyed by hand edits built from
partial reads of the file. `openspec/changes/rules-are-complied-with-and-reconciled-at-every-boundary/tasks.md` was
left at 0 bytes and had to be raised from git; its spec-delta file `specs/run-behaviour-measure/spec.md` lost its
`## ADDED Requirements` heading and its leading requirement text, was restored from `HEAD~1`, and its rebuilt body
then tripped the validator's warning about a requirement longer than 500 characters, which was fixed by moving the
clause into its own scenario. Both damages were found by accident, not by a check. The change's artifacts have tools
that own them - `openspec_change` opens and archives a change - and I hand-edited the files instead, with no check
after the write.

## What Changes

- Rows and delta text of a change are written through the tool that owns the artifact, and that tool grows to write
  a row, close a row with its evidence, and replace a delta requirement whole - so a run never edits `tasks.md` or a
  `specs/**/spec.md` with a text-replacement tool.
- Every write to a change artifact is followed by a shape check the extension runs: the file is read back, it must be
  non-empty, keep the section headings the artifact type requires, and not lose rows or requirements it carried
  before the write. A collapse is reported as an incident naming the file, and the recovery is the version the
  repository history holds.
- A write aimed at a change artifact by another tool is met with advice naming the tool that owns the artifact. The
  extension does not block another tool's call: advice and the check after the write are what it has (the reader's
  word of 2026-11-30: "Ты не отклоняешь инструменты, ты можешь только советовать").
- The explore step read beyond the checkout: `markdownlint`-style structure checks wired into a commit hook are the
  standard practice for keeping markdown artifacts structurally valid, and a review tool built for agent-written
  diffs (SergeyTeplyakov/Self-Review) exists for the same worry - agent edits outrunning what a human can catch.
  Two of the four queries the configured search engine returned were irrelevant to the question and that is recorded
  here rather than smoothed over.

## Capabilities

- `run-behaviour-measure`: the readings that report the machine's own behaviour gain the artifact-shape reading, and
  an incident where an artifact collapsed is a report it owes.

## Impact

This change touches `units/workbench` (the artifact-writing tool and the shape check it runs after every write), the
tests beside it, and `measure/` (the reading that reports collapses). It does not touch the bridge, the agent surface
install, or the reader's rules text, and it states no rule.
