# Design

## Decision 1 - the shapes come from the process, not from a copy

The catalog line of a tool is composed from the declaration the harness reports for it: the parameter names of its own `parameters` object and, where a parameter declares an enumeration, that vocabulary. `deps.sessionToolInventory` already reads `pi.getAllTools()` for names, exposures and sources (units/workbench/index.ts, the wiring in activate); it carries the parameter names and the action enum as well, and the catalog is built from that reading. The hand-copied `TOOL_SHAPES` table is removed.

Rejected: declaring every tool to the model so the harness prints its declaration. The deferral that hid them was measured (agent-tool-surface-rework, 2026-11-18: 37432 characters of door text back into every request of every session), and a run reaches an undeclared tool from a script in one call already - 2841 door calls over 35 sessions with 0 calls to the model-side finding call.

## Decision 2 - the guard reads the text a run is handed

The check runs over the composed notice text, the same text `modeNoticeText` returns and the same one a session reads, with a fixture inventory standing in for the harness. It is not a lint over the source table, because the thing to protect is what the model sees.

## Decision 3 - what a line prints

A line keeps the tool name, its shape, and the group tag the catalog already carries. The shape prints the declaration's argument names in one list; when a parameter named `action` declares an enumeration, the line prints `action: a | b | c` first. One exception is stated in code rather than hidden: `lens_diagnostic_mark` answers no declaration until another tool activates it, so its line keeps the activation call and the reason beside it.

## Decision 4 - the finding call stays withdrawn until a number says otherwise

pi's `tool_search` was withdrawn from the declared set because every tool it would load is already callable from a script. Measured 2026-11-26: 0 calls to it over 21 sessions since the withdrawal, against 301 script-side discovery calls. Row 4.1 re-takes the question by counting the calls a fresh session needs to reach an undeclared tool with the catalog alone and with `tool_search` declared, and the pair of counts is what decides whether the withdrawal stands. Rejected: switching it back on the reader's intuition without the count.

**Measured 2026-11-26 by row 4.1, and the withdrawal stands.** `bun run measure/tool-discovery-probe.mjs` starts two fresh `pi -p` processes in scratch projects and asks the same question that only a tool the session is not shown can answer (`openspec_install_state`), one arm as every ordinary session runs and one with the call kept declared through `WORKBENCH_KEEP_FINDING_CALL`. The hidden tool was reached in **1 call** on both routes, and `tool_search` was called **0 times** even where it was declared; the finding-call arm finished in 19s against 31s. The switch exists for that probe and says so in the journal, guarded by its own case in `units/workbench/codemode-mode-notice.test.mjs`.

## Decision 5 - the measured price line

The notice's price sentence quotes counts this repository's own reading produces (`measure/tool-call-friction.mjs`), each with the window it was measured over, so the next review re-runs the same command instead of trusting a remembered character count.