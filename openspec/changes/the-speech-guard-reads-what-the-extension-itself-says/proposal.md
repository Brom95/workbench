# The guard over writing-to-the-reader guidance reads what this extension itself says

## Why

The guard `units/workbench/standing-speech.test.mjs` carries the reader's word of 2026-11-19 - 'any mention in the
extension of how to talk with the user can be removed' - and it enforces it by scanning the standing rules text for
the phrases of a writing guide. On 2026-11-28 the reader asked for a rule of his own about drafting a message,
reading it as an editor and proofreader, and sending only the corrected text, and his rule of the same day puts rules
he proposes into `~/.pi/agent/RULES.md` in the shape he gave them. That file is his, and the extension
installs no rules text into it (requirement 'The installer writes no rules file into the agent directory').

Measured 2026-11-28, `bun test units/workbench/standing-speech.test.mjs`: 2 cases fail - 'the standing rules say
nothing about how to write to the reader' and 'the standing rules say nothing about the language of an answer or
about draft work' - because the standing text now carries his words. The guard refuses the reader for writing in the
file he writes.

A second measurement, same day, over the 10 tool descriptions this unit builds (18,102 characters): the phrase list
itself is sloppy - `/\bpasse?s\b/i` matches 'the tool passes it through'. A guard whose pattern fires on ordinary
English will be loosened in haste the next time it is in the way.

## What Changes

- The guard reads the text this extension composes for a run: the descriptions, snippets and guidelines of the tools
  it registers, and the message a script-only run is handed at its start. Those carry no guidance about how to write
  to the reader.
- The guard stops reading the live rules text for speech phrases. It keeps asserting that the rule about
  documentation and code stands in the standing text and that the list shape it ends in stands.
- The phrase list stops matching ordinary words: the passe pattern names the style term, not any verb.

### New Capabilities

None.

### Modified Capabilities

`agent-tool-review` - the guard over what the extension says to a run. At the step that writes the delta, the
requirement naming what the extension's own text may carry is copied whole and restated with the subject of this
guard stated as the extension's text rather than the reader's rules file.

## Impact

`pi-workbench/units/workbench/standing-speech.test.mjs`. No tool or run-start text changes, so no restart follows.