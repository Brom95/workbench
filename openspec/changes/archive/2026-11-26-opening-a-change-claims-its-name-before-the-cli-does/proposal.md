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

Measured before the plan was written (2026-11-26, a scratch OpenSpec root at /tmp/claim-test): the CLI already owns
the claim. With `openspec/changes/pre-made` standing and empty, `openspec new change pre-made --description '...'`
answered «✖ Error: Change 'pre-made' already exists at /tmp/claim-test/openspec/changes/pre-made» and left the
directory as it was - so a door that mkdir's the name first would break the very command that fills it. The plan
below is the one that measurement leaves.

- The door stops checking the name and then creating it. It asks the CLI to open the change - the CLI's own act
  both claims the name and fills it - and reads the CLI's "already exists" answer as the refusal this wrapper
  already states: the name, the path, nothing created.
- The door's own `existsDir` pre-check, which is the check-then-create window pi-lens names (`toctou`,
  units/workbench/index.ts:1920), goes with it. The refusal it produced keeps its words and its scenario.
- No new `Deps` surface: the exclusive-creation variant this proposal first imagined is not needed once the claim
  belongs to the CLI, and no test host gains a method.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `planning-doors`: a requirement about how a change name is claimed when a change is opened. It was written that
  this change would wait for `openspec-workflow-access` to move from the bridge repository; measured 2026-11-26 it
  does not have to wait - the opening rule is a rule about a planning door, and `planning-doors` is this repository's
  own capability for them. The move of the bridge's door specs stays what it is, and can arrive after.

## Impact

- `units/workbench/index.ts` (the door) and its `Deps` surface, which today offers `mkdir` with no exclusive
  variant - every test host that builds a `Deps` would need the new one.
- No change to change names, paths, or the CLI's own behaviour.
