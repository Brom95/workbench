# Proposal

## Why

The validate question answers today only as an action of openspec_read, and an agent thinking "validate this"
does not find a tool named validate. Measured 2026-11-09 (recorded in units/workbench/openspec-core.js above
LEAK_COVERED): of the 6 shell runs of questions the tools answer, 4 were `openspec validate <change> --type
change --strict` - the most frequent tool-question leak into the shell. The reader, 2026-12-05: validation is
not self-evidently a read-tool question, and he sees agents reach for bash for it constantly. A tool named for
the question is the door the agent looks for.

## What Changes

- A new tool `openspec_validate` answers the standalone validation question: one named change or the whole
  tree, the strict knob as today, the store argument as today, and the same answer glue openspec_read's
  validate action already carries (strict stamp, whole-tree per-item verdicts).
- The shell pointer for `openspec validate` (LEAK_COVERED.validate) names the new tool's call instead of
  `openspec_read` with an action, so the advice an agent gets after a shell leak names the door it should
  have used.
- `openspec_read` keeps its validate action: batch calls (`calls` lists) and the linked set reach
  validation through it. Its action description names openspec_validate as the door for the standalone
  question.
- No change to the standing rules text, to the shell classification (kernel.js SHELL_FOR_A_TOOL already
  counts `openspec validate` as a tool question), or to pibot: its tool-surface budget test already carries
  openspec_validate in its owned-name list.

## Capabilities

### New Capabilities

None. The work belongs to the existing `openspec-workflow-access` capability, which already holds the
validation question, the strict scenarios and the shell-pointer requirement.

### Modified Capabilities

- `openspec-workflow-access`: a new requirement gives the validation question a tool named for it; the
  requirement that a shell run meets the tool pointer is modified so its validate scenario names
  `openspec_validate`. The either-name and strict requirements hold unchanged: the new tool takes the same
  argument words the read action already takes.

## Impact

- `pi-workbench/units/workbench/index.ts`: the new tool joins `buildTools`; the validate answer path is
  shared with openspec_read, not copied.
- `pi-workbench/units/workbench/openspec-core.js`: LEAK_COVERED.validate points at openspec_validate.
- Tests: a wiring test for the new tool (red first), the openspec-core leak test updated for the new
  pointer, pibot's tool-surface-budget baseline noted (it carries 2 pre-existing failures over the standing
  text, measured 2026-12-05, unrelated to this change).
- The surface the machine pays grows by one tool's text; the per-description bound (1800/2400 characters)
  guards it, and the bound over deferred text left the file with row 8.1 of the-machine-stops-measuring-its-runs.
