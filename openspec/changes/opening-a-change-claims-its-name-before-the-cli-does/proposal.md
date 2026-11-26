# opening-a-change-claims-its-name-before-the-cli-does

## Why

The door that opens a change checks the name and then leaves the creation to another process. Read 2026-11-26 in
`units/workbench/index.ts`, the `openspecChange` door: `if (deps.existsDir(target)) refuse` runs first, and the
`openspec new change` command that creates the directory runs after it. pi-lens reports the shape as a file race
(rule `toctou`, `units/workbench/index.ts:1847`), and the finding returned again when the file was re-dispatched on
2026-11-26 after the store-root mend of `the-change-door-takes-the-root-the-other-doors-take`, which is what moved
the line.

Two sessions opening the same change name in the same root would both pass the check, and the second one's CLI run
would then work inside a directory the first created. No measurement of a live collision exists; the shape is what
the rule names, and it stands in this door independently of the change that moved it.

## What Changes

To be worked after the reader reviews the door:

- Claim the name in the act that opens it - the door creates the directory itself and treats "it was already there"
  as the refusal - so the check and the creation are one act, and the CLI fills a directory the door already owns.
- The refusal the spec already demands for a taken name keeps its words and its scenario.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None yet. The capability that states the opening rule - `openspec-workflow-access` today - is named once this change
is worked, after the queued `the-tool-specs-move-to-the-extension-that-writes-them` decides which repository states
it.

## Impact

- `units/workbench/index.ts` (the door) and its `Deps` surface, which today offers `mkdir` with no exclusive
  variant - every test host that builds a `Deps` would need the new one.
- No change to change names, paths, or the CLI's own behaviour.
