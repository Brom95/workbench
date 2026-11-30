## Context

The proposal names the fact. This file keeps only what the current code adds to it: the rule write today is a branch of `openspec_write` (`units/workbench/index.ts:2452`) that calls `core.appendRule`, is bounded by `RULES_LIMITS`, refuses a rule the file already carries, and for the machine's own rules file demands the words "every project". `rules/skill-and-tool-rules.md` states in the text the installer writes that a reader's rule goes through `openspec_write`. The machine registers 15 tools today, and `review-agent-tools` counts a new tool's description as text every request carries.

## Decisions

1. **A tool of its own, not another action of a tool that exists.** Rejected: keeping the action inside `openspec_write` — the reader's word of 2026-11-30 says a rule is not openspec work. Rejected: widening `agent_files`, which answers where the installed extension, skills and rules file came from; a provenance reader that also writes would make the answer about a file depend on the call that changed it.
2. **One call, one rule, three things in the answer: the file written, the rule written, the count of rules the file now holds.** Rejected: an action list (add, list, remove). Nothing in this machine's records asked for removing a rule through a tool, and every action costs description text that rides every request.
3. **The guards move with the write, whole.** The length bound, the duplicate refusal, the refusal of a call naming no file, and the "every project" requirement for the machine's one rules file all travel to the new door. Rejected: moving only the append and leaving the bound behind — half a guard guards nothing.
4. **The old route is refused, not kept beside the new one.** `openspec_write` answers a rule-write call with a refusal naming the rules tool. Rejected: keeping both routes for a cycle — the machine's rules text would have two writers, and the rules-compliance reading could not name which one wrote a line.
5. **The name is `agent_rules`.** It says what the tool writes and not which repository owns it, and it matches how this machine already names its own surfaces (`agent_files`). Rejected: `rules_write` (a verb for a noun-shaped question) and `machine_rules` (reads as a reader of the rules, not a writer).
6. **What it costs is measured, not promised.** The row that registers the tool quotes `measure/pi-tool-table-probe.mjs` before and after: registered tools 15 and the new count, and the description characters the new tool carries.

## Open questions

None left for the task list. The tool's name, its guards and the cost measure are decided above.