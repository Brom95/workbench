# Proposal

## Why

The standing rules this extension composes carried the sentence "Python reaches this machine through `python_run`,
not a shell here-document." (folded into the workflow rule by row 2.2 of a-python-door-shaped-like-bash). The guard
that caught it is not this repository's: pibot's tool-surface guard reads the composed text as the machine receives
it and answered, measured 2026-11-26, "1 of 13 hidden tool names still stand in the text the extension composes:
python_run" while every suite in this repository stayed green. A name the session is not shown is the worst word to
put in text sent to every request of every project: it goes stale the day a door is added or dropped, it competes
with the one route the standing text is supposed to name - the call that finds what a script can call - and it sits
beside the rule that a tool is called a tool.

The same reading measured the cost of the door itself: the deferred doors now carry 36 823 characters (descriptions
16 445, parameter descriptions 13 603, prompt guidelines 5 179, snippets 1 596) against a bound written as 34 600 on
2026-11-20, because a door joined the deferred set and the installed copy of this unit caught up with its source.

## What Changes

- The standing rule says what python goes through in ordinary words and holds no tool name a session is not shown.
  The tool keeps its name where a run actually meets it: the run-start catalog line, which this repository's guard
  already requires.
- The composed standing text gains a rule of its own: it names no tool the session is not shown, and it names the way
  to find one instead.
- The character bound that the other repository's guard states is moved to the measured figure with the figures
  recorded beside it, and the question tool's own description is brought back under its per-tool bound by cutting the
  sentence that repeated what its parameter descriptions already say.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `agent-instruction-voice`: the text a run is given gains the rule about names the session cannot see.

## Impact

- units/workbench/index.ts (the standing rule sentence), units/workbench/standing-voice.test.mjs (the figure its bound
  is written against).
- pibot tools/agent-extensions/pibot-integration.ts and tools/agent-extensions/tool-surface-budget.test.mjs, where the
  guard that caught this stands.
