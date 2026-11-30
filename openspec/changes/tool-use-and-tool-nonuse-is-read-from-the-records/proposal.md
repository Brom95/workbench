# Proposal: Tool use and tool non-use are read from the records

## Why

The reader's word of 2026-11-30 sets the measuring of rule compliance aside as the less important half of the work and puts the useful question in its place: which of the tools this machine registers are actually used, which are declared and never called, and where a run does through the shell the job a tool already answers. His word also names what should follow from that reading - a rule about using the tools the machine carries.

This machine already counts pieces of that question and none of them answers it as one thing. `measure/shell-versus-tool.mjs` counts shell steps that repeat a tool's work; `measure/tool-call-friction.mjs` counts refused arguments and the calls spent finding a tool; `measure/tool-discovery-probe.mjs` and `measure/tool-wall-time.mjs` price discovery and duration; `measure/pi-tool-table-probe.mjs` reads the table the harness builds, and the surface line a session is greeted with states registered, declared-to-the-model and hidden counts for the process answering it. What nobody answers is the simple pair - a tool named and a window named, and the question whether any run in that window called it. A tool declared to every session and called by none is a standing prompt cost with no work behind it: outside practice treats an unused capability as a real cost rather than a free one (read 2026-11-30 through Yandex: code.visualstudio.com on usage data as the basis for prioritising features; dev.to, "What an Unused AI Feature Actually Costs" - the cost of an unused feature is not only the inference it never serves; docs.openlit.io on feature-adoption signals counted as ids and counts rather than names).

## What Changes

- A reading over a named window answers, per registered tool: how many runs called it, how many times, whether it is declared to the model, and how many times its job was done through the shell instead.
- A tool that no run in the window called is named with one of three outcomes attached - a window re-read showing it is needed, a narrower replacement, or removal - and with the hands that hold the decision named. The reading removes nothing.
- The rule the reader asked for enters the machine's rules text: work that a tool of this machine answers is done with that tool rather than through the shell, and a tool nobody calls is named rather than left standing.
- The counts come from the records of runs, in the order the records wrote them, and each figure names the reading that counted it. Nothing in this change states what a run should do beyond that rule.

## Capabilities

### New Capabilities

- none.

### Modified Capabilities

- `tool-surface-discovery`: the surface a run is told about is also answered as used or unused over a named window, with the decision about an unused tool owned by a named participant.

## Impact

- `measure/` gains one reading that reuses the classifiers of `measure/shell-versus-tool.mjs`, `measure/tool-call-friction.mjs` and the surface reading the extension itself reports (registered, declared, hidden) rather than writing new ones, and the tests beside it.
- `units/workbench/` for whatever the surface itself has to report so the reading can tell declared-from-registered without re-deriving it.
- The machine's rules text gains the one rule named above; no tool is taken out of the surface by this change.