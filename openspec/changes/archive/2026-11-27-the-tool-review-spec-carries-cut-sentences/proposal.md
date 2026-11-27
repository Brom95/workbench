# Proposal

## Why

The queue of 2026-11-23 asked for a selection rule to be added to the machine-skill requirements of the tool-review
spec. The attempt failed on the text itself. Reading the specs with the guard this change lands (measured 2026-11-27,
`node --test units/workbench/spec-shape.test.mjs`) shows the damage is not one requirement: 51 scenarios are headings
cut out of their own requirement's sentence over 18 requirements, spread over three capability specs
(agent-tool-review 39 of the 51, openspec-workflow-access 10, tool-surface-discovery 2), and 6 requirement bodies stop
where another sentence begins - for instance the checklist requirement ends
"the four parts a description owes, A review of the surface SHALL state" and the wrapper requirement ends
"what would fix it - within the bound the". Each cut scenario carries the WHEN line "a run reaches the case the
requirement names" - a placeholder written instead of a case - and a THEN line that is the fragment again.

The shape is the signature of one step: the archive of 2026-11-26 that moved the tool specs into this repository and
then restated the requirements that moved. Comparing the live spec with the delta of the change that introduced the
text (openspec/changes/archive/2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them) shows the introduced
text is whole and the restatement is what cut it - the repair change archived a mangled copy as
«the-requirements-that-moved-fit-the-shape-here». Copying this whole into a MODIFIED delta, which is what this
repository's archive rules require of a modified requirement, would carry the damage forward and issue it as a new
requirement; the skills-selection change already dropped a planned modification for exactly this reason.

## What Changes

- The shape guard gains three checks - a scenario heading that repeats the name of its requirement, a WHEN line that
  names no case, and a requirement body that stops mid-sentence - and lands carrying a dated register of the damage it
  found, so the suite is green over the known debt, any damage the register does not name fails it, and the register
  only shrinks.
- The damaged requirements are restated whole, one behaviour per requirement and within the 500-character bound the
  guard states, each scenario named for the case it tests, restored from the change that introduced the text.
- The artifact-writing skill states what a MODIFIED copy owes, so the next archive cannot write a fragment again.
- The delta of this change states the guard it adds (one ADDED requirement of `spec-shape`). The repaired text is not new
  behaviour: it is the text the archived move already specified, restored in the capability specs, and every row names the
  archived copy it was read from - so the archive of this change does not re-issue requirement text it did not author.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `spec-shape` - the guard gains the cut-sentence and cut-scenario checks; the delta under `specs/spec-shape/` carries it.

### Restored, not modified

`agent-tool-review`, `openspec-workflow-access` and `tool-surface-discovery` hold the text rows 2.1, 2.2, 3.1 and 3.2 put
back, read line by line from the archived change that promised it
(`openspec/changes/archive/2026-11-26-the-tool-specs-move-to-the-extension-that-writes-them/specs/`). This change carries no
delta for them: a delta would claim authorship of text this change only restored where an earlier archive left it cut, and the
archive gate refuses a named capability whose delta is missing.

## Impact

- openspec/specs/agent-tool-review/spec.md, openspec/specs/openspec-workflow-access/spec.md,
  openspec/specs/tool-surface-discovery/spec.md - the text being repaired.
- units/workbench/spec-shape.test.mjs - the guard and its dated register.
- skills/openspec-artifact-writing/SKILL.md - what a whole copy owes.
