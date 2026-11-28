# The rules the reader proposes stand in the one rules text, in the shape he gave them

## Why

The reader's word of 2026-11-28: 'when tools related to the workbench return errors or do not work, you must
immediately begin fixing them' is to stand in RULES.md, and 'when I propose rules they are added there only, and the
file with its updated content enters the context at once; after compression you must check that the rules in their
original form are still in the context'.

The first of those two was written earlier the same day and folded into the sentence of another rule to keep the
standing text inside the character bound its guard names. Measured then: the composed text at 9875 characters against
a bound of 9900. The fold saved 524 characters and cost the rule its shape - it stood inside the rule about chasing a
sighted failure, where neither the next reader nor a run returning after a summary can see it as a rule the reader
gave. The reader's word says the shape is his to keep.

## What Changes

- Both rules stand in `~/.pi/agent/RULES.md` as entries of their own, in the shape he gave them: the rule
  about a broken tool of the workbench, and the rule about where a proposed rule goes, that the file is read back
  into the run that wrote it, and that a run returning after a summary checks them before taking work back up.
- The rule about a broken tool is taken out of the sentence it was folded into; the rule about chasing a sighted
  failure stands as it did.
- A guard case reads the composed standing rules and refuses a reader rule that is missing or folded.
- The character bound the standing text is measured against moves with the measurement recorded, as its earlier moves
  were recorded.

### New Capabilities

None.

### Modified Capabilities

None. The behaviour is the rules text itself, which stands outside OpenSpec; what this change lands in code is the
guard over it, under the capability `agent-tool-review` (the standing text and its guard).

## Impact

`~/.pi/agent/RULES.md` (the live rules text every project's runs are greeted with) and
`pi-workbench/units/workbench/standing-voice.test.mjs`. The running session holds the rules text it read before this
edit, so the run that lands it restarts the service and ends its own process.