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

- The tool that owns change artifacts grows so that a row, a row closed with its evidence, and a whole replacement
  of a delta requirement are written by it. A run then has an instrument that cannot lose the file's shape.
- The skill that teaches a run to write change artifacts names that tool as the way to write them. How the run uses
  its tools is regulated through skills and through the reader's rules, not by the extension stopping a call (the
  reader's words of 2026-11-30: "Ты не отклоняешь инструменты, ты можешь только советовать" and "Мы регулируем
  использование инструментов через навыки и правила").
- The extension's own part is the reading: after a write to a change artifact it reads the file back and checks its
  shape - not empty, the section headings the artifact type requires present, no row or requirement lost - and
  reports a collapse as an incident naming the file and what went missing, with the recovery taken from the
  repository history rather than re-typed from memory.
- The explore step read beyond the checkout: `markdownlint`-style structure checks wired into a commit hook are the
  standard practice for keeping markdown artifacts structurally valid, and a review tool built for agent-written
  diffs (SergeyTeplyakov/Self-Review) exists for the same worry - agent edits outrunning what a human can catch.
  Two of the four queries the configured search engine returned were irrelevant to the question and that is recorded
  here rather than smoothed over.

## Capabilities

- `change-artifact-integrity`: the artifacts a change stands on are written by the tool that owns them, the skill
  that teaches their writing names that tool, and a damaged artifact is caught at the write and reported.

## Impact

This change touches `units/workbench` (the artifact-writing tool), `skills/openspec-artifact-writing/SKILL.md` (the
skill that names it), the tests beside them, and `measure/` (the reading that reports collapses). It does not touch
the bridge, the agent surface install, or the reader's rules text, and it states no rule.
