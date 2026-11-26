# a-run-reaches-a-tool-by-its-own-words

## Why

Every session on this machine is handed one list of the tools it can call: the catalog the workbench composes at run start. For most of those tools it is the only description they ever get - in the codemode-only mode the harness hides their declarations, and this repository keeps them unlisted to keep the request small. The list names each tool with an argument line copied by hand into the TOOL_SHAPES table of units/workbench/index.ts, and the copies are wrong where they are wrong:

- openspec_write is named as { action, change, row, files, notes }. It takes no row: its writing arguments are kind, content, capability, title and verify.
- agent_surface is named as { action, surface } with no action words, although the tool accepts exactly map, counts and installed.
- No line names an action vocabulary for any of the tools whose main argument is action, so a run guesses one and pays for the guess.

Measured 2026-11-26 over this machine's own 21 session transcripts from 2026-11-18 to 2026-11-26 (measure/tool-call-friction.mjs, first version written in this session): 280 refusals of the harness shape "Validation failed for tool", about 13 per session, and 301 discovery calls - 59 searchTools, 142 describeTool, 100 ALL_TOOLS - over 6288 codemode calls. In the same window the model-side finding call tool_search was called 0 times, while the tools this repository registers were called 2841 times over the 35-session reach reading of measure/session-scan.mjs run the same day. The friction is not reaching a tool, which a script does in one call; it is calling one with an argument the tool refuses.

## What Changes

- Each catalog line carries the argument names the process itself reports for that tool, and its action words where its declaration declares them. The hand-copied TOOL_SHAPES table goes, and with it the drift the copy allows.
- A check over the catalog fails when a line names an argument or an action the reported declaration does not carry, and when a tool that declares an action vocabulary is named without it.
- A probe answers the reader's question - would pi's own tool_search find these tools better than the catalog does - by counting the calls a fresh session needs to reach a tool that is registered and not declared, and that number decides whether tool_search stays withdrawn.
- The price line of the notice carries the figures this change measures instead of the character counts of 2026-11-19 it quotes today.

## Capabilities

### New Capabilities

- tool-surface-discovery: the run-start catalog names every tool the process reports with the arguments and the action words its own declaration carries, and a check fails when the catalog and the declaration disagree.

### Modified Capabilities

None. No pi-workbench spec holds a requirement about the catalog a run is handed.

## Impact

- units/workbench/index.ts: TOOL_SHAPES, toolCatalog, modeNoticeText, surfaceReading.
- units/workbench/mode-notice-catalog.test.mjs and the new check beside it.
- measure/tool-call-friction.mjs: a new reading over session transcripts; measure/pi-tool-table-probe.mjs for the probe side.
- The run-start text of every session on this machine changes shape. No tool's arguments or behaviour change.