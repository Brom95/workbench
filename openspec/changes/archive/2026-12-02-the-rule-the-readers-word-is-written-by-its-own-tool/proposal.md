# Proposal: the rules tool writes a rule where it belongs, and skills carry what grows

## Why

The reader's word of 2026-11-30 is that a rule is not openspec work and needs a tool of its own. Measured 2026-11-30: three rules reached `~/.pi/agent/RULES.md` through `openspec_write` in one run. His word of 2026-12-02 widens the ask: the tool must not only write a rule but find the place it belongs to - the rules text, or the skill that stands behind the rule - and the same reading must answer for skills and tools of other extensions. Today the write is an action of `openspec_write` (`units/workbench/index.ts:2569`, through `core.appendRule`) and the place is whatever path the call named: nothing weighs the homes.

The standing text is the scarce surface, measured in this run (2026-12-02): `~/.pi/agent/MACHINE_RULES.md` carries 11 rules of 14 allowed and 3 330 characters of 6 000 (`MACHINE_RULES_LIMITS`, `units/workbench/kernel.js:330`), and the reader's own `RULES.md` carries 12 rules of 24 and 3 387 characters of 20 000 (`RULES_LIMITS`, `kernel.js:323`). A skill body is read by the run that opens it; a rule line is paid by every request of every project.

The gap is live. `RULES.md` line 6 sends a run to "the skill ask-the-master": the workbench holds no such skill (8 `SKILL.md` files in its package), it stands in another extension's package at `~/.pi/agent/packages/pibot-agent/skills/ask-the-master/SKILL.md`, and the rule line names no path - while the installer's own lines name full paths since the reader's word of 2026-12-02. Nothing reads the reader's text for a rule whose skill lives elsewhere or is not held.

The earlier version of this proposal leaned on `measure/rules-length-budget.mjs`; that script stands in neither the checkout's `measure/` nor the installed package (read 2026-12-02), and its figures (15 rules, 3 416 characters) come from the archived `2026-11-30-no-analysis-is-offered-to-a-run-unasked`. The bounds a row can quote today are `RULES_LIMITS` and `MACHINE_RULES_LIMITS`, and this change's rows take their numbers from a live reading.

## What Changes

- A tool of its own answers a rule write: it appends one rule sentence to the rules text the call names, creates a rules file that does not exist, refuses a rule the file already carries, refuses a call that names no file, and writes nothing in either refusal.
- **BREAKING**: `openspec_write` loses its `rule` action. A call that asks it for one is refused and names the rules tool that answers it.
- The same tool names the home an instruction belongs to before anything is written: the machine rules text, the reader's own rules text, the rules file of the repository the call names, or - when a skill of the machine already carries the situation - no rules sentence at all, with the answer naming that skill file and the sentence the skill body would carry. Only a rules text or a project's rules file is written by the call.
- A tool or a skill that another extension registers gets the same reading when a new foreign tool is sighted in the surface or the reader asks for it: the answer names the rules text and the skill route that should carry the work, and nothing is written into another package's files.
- Entry skills carry a tree with a measured bound: an entry skill names the child skills its own text points at, by path, and an entry skill whose own body passes the bound the machine states is split - the parts that answer one situation of their own move into a child skill, and the entry keeps the order and the routes. A standing rule names one entry skill and never a chain.
- Every tool this change registers ships as a pair: the tool, the rule line the installer writes (naming the tool, and naming by full path the skill that carries its procedure), and the skill file in the checkout's `skills/` home.
- `rules/skill-and-tool-rules.md` and this repository's `AGENTS.md` stop naming `openspec_write` as the route a reader's rule takes.

## Capabilities

### New Capabilities

None. The work belongs to capabilities the project already holds.

### Modified Capabilities

- `reader-instruction-routing`: the rule write moves to the machine's own rules tool, and that tool names the home an instruction belongs to - a rules text, a project's rules file, or the skill that carries the situation.
- `session-skill-selection`: the entry skill carries a tree with a measured bound, and a rule that names a skill the machine does not hold is named rather than left dangling.
- `foreign-tool-rules`: the reading over a foreign tool names where the work should be carried - a rules text and a skill route - and writes nothing into the files of another extension.

## Impact

- `units/workbench/index.ts`: the new tool and its actions, the refusal left where the `rule` action stood, and the list of tools the extension registers (18 today, from `agent_files` `action: counts`).
- `units/workbench/openspec-core.js`: `appendRule`, its duplicate guard and `RULES_LIMITS` handling move behind the new tool.
- `units/workbench/kernel.js`: the two rules texts and their bounds stay where they stand; the standing skill reading gains the dangling-rule answer.
- `skills/` and `rules/skill-and-tool-rules.md`: the skill that carries the placement procedure, the rule line that names it, the bound an entry skill splits at.
- `AGENTS.md`: the sentence that points a reader's rule at `openspec_write`.
- `measure/`: nothing new is measured that the standing readings do not already take; `measure/pi-tool-table-probe.mjs` and the tool-text budget guard price the added tool.
- Tests under `units/workbench/`. Nothing an operator can do changes; no call is refused except a rule write aimed at the OpenSpec tool.