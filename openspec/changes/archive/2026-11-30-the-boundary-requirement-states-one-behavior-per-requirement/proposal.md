# Proposal

## Why

The requirement this run added to `self-review` (`openspec/specs/self-review/spec.md`, "What an analysis writes at a boundary, and what waits for the reader's word") carries three behaviours in 559 characters, and `openspec validate --strict` answers of the live spec: "WARNING requirements[7]: Requirement text is very long (>500 characters). Move examples and edge cases into scenarios, or split it into separate requirements that each state one behavior." A requirement that has to hold three promises in one paragraph is the shape this repository's own artifact rule says fails later - the delta that rewrites it has to copy all three to change one.

## What Changes

- The requirement is restated as two: what an analysis writes at a boundary (one proposal, no task rows, in the store whose code the mistake lives in, naming the shape it recommends), and what waits for the reader's named word (opening a change with task rows, working them, writing rules text, archiving).
- The sentence about the boundary naming what it wrote moves into the scenario beside the message it describes.
- No code changes. The behaviour of the extension is untouched; only what the capability states is restated.

## Capabilities

### New Capabilities

None. The work belongs to `self-review`.

### Modified Capabilities

- `self-review` - the requirement written today is restated as two requirements, each stating one behaviour.

## Impact

- `openspec/changes/` delta for `specs/self-review/spec.md`, synced into `openspec/specs/self-review/spec.md` by the archive.
