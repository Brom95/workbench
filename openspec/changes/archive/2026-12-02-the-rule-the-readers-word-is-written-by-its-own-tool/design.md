# Design

## Context

See proposal.md - Why. What the current code adds: the rule write is a branch of `openspec_write` (`units/workbench/index.ts:2569`, through `core.appendRule` at `units/workbench/openspec-core.js:2570`) bounded by `RULES_LIMITS` (`units/workbench/kernel.js:323`: 20 000 characters, 60 lines, 24 rules) and `MACHINE_RULES_LIMITS` (`kernel.js:330`: 6 000 characters, 30 lines, 14 rules); it refuses a `~` path that is not the machine's own rules file, refuses a write into the extension's source tree, and demands the words "every project" for the machine rules text. The surface today: 18 registered tools (`agent_files`, `action: counts`, 2026-12-02), of which two already read what a placement answer needs - `agent_files` (the installed-to-source map for extension files, skills and the rules file) and `foreign_tools` (the tools other extensions register, plus one offered rule sentence, never written). The skills the workbench ships today: `openspec` 1 294 characters and `working-with-code` 6 305 as entry skills, with `long-steps-go-to-the-background` 1 418, `appeal-to-the-reader` 4 411, `session-harness-analysis` 11 959, `openspec-artifact-writing` 13 448, `openspec-pipeline` 14 437 and `review-agent-tools` 14 801 as leaves (`wc -c` over `skills/*/SKILL.md`, 2026-12-02).

## Goals / Non-Goals

**Goals:**
- One tool for a standing rule, with the guards that stand today carried whole.
- The home of an instruction named before anything is written, with the fact the choice was read from.
- The machine's own tools ship as a pair: the tool, the rule line that calls the skill carrying its procedure, and that skill.
- The skill tree carries a measured bound, so a growing entry skill splits into skills its own text names instead of growing past what a run reads.
- A tool or skill of another extension gets the same reading, as an answer, never as a write into that extension's files.

**Non-Goals:**
- No tool writes a rule sentence into a `SKILL.md`: a skill body moves through a change's rows and is measured on both sides (`review-agent-tools`).
- No action removes a rule from a rules text; nothing in this machine's records asked for it, and every action costs description text every request carries.
- No skills section or placement table is composed into the standing text (`session-skill-selection`, `review-agent-tools`).
- No live run of the installed daemon is a step of this change (`openspec-pipeline`).

## Decisions

1. **One tool, two actions - `agent_rules` with `write` and `place`.** `write` appends one rule sentence to a rules text or a project's rules file; `place` answers the home without writing. Rejected: one tool per verb (this repository's own tool-review checklist calls a verb-shaped tool the usual wrong answer); rejected: keeping the action inside `openspec_write` (the reader's word of 2026-11-30); rejected: widening `agent_files`, which reads provenance and must not write.
2. **The name is `agent_rules`.** It names what the tool writes and not which repository owns it, and it matches `agent_files`. Rejected: `rules_write` (a verb for a noun-shaped question) and `machine_rules` (reads as a reader of rules, not a writer).
3. **The home is chosen by a reading over four candidates:** the machine rules text, the reader's own rules text, the rules file of the repository the call names, and the skill of the machine whose entry-skill route reaches the situation. The reading uses the machine's own vocabulary, already written in `reader-instruction-routing` (the two rules texts) and `session-skill-selection` (the entry-skill route). Only a rules text or a project's rules file is written; when the skill is the home, the answer names the skill file by path and the sentence its body would carry, and the edit is worked by a row. Rejected: the tool editing `SKILL.md` - a rule line is paid by every request, a skill body only by the run that opens it, and a skill edit owes a measurement on both sides.
4. **The guards travel whole.** The length bounds, the duplicate refusal, the refusal of a call naming no file, the refusal of a `~` path that is not the machine's rules file, the refusal of the extension's source tree, and the "every project" words for the machine rules text all move to the new tool. Rejected: moving the append and leaving a guard behind.
5. **The old route is refused, not kept beside the new one.** `openspec_write` answers a rule-write call with a refusal naming `agent_rules`, and the sentences that point at the old route move in the same row: `rules/skill-and-tool-rules.md` and this repository's `AGENTS.md`. Rejected: keeping both for a cycle - the rules text would have two writers and the compliance reading could not name which one wrote a line.
6. **The pair is what ships: the tool, the rule that calls the skill, and the skill.** The reader's word of 2026-12-02 names the shape - a skill, and a rule that calls it whenever a rule has to be added. So `agent_rules` arrives with a line in `rules/skill-and-tool-rules.md` that sends a run adding a rule to `skills/place-the-instruction/SKILL.md` by its full path, and that skill carries the placement procedure the tool answers with. The skill file stands in the checkout and is copied by the installer like every other skill of the machine. Rejected: a rule line with no skill behind it (the procedure would live as prose in the standing text, paid every request) and a skill with no rule line (nothing would tell a run when to open it).
7. **The bound an entry skill splits at is 8 000 characters of its own body**, enforced by a check that names the skill and the figure. Today's entry skills sit at 1 294 and 6 305, and the leaves sit at 1 418 to 14 801 (`wc -c`, 2026-12-02). Rejected: the external ceiling of about 5 000 tokens per `SKILL.md` body (agentskills.io, read 2026-12-02) - it prices one body read on activation, while an entry skill is paid on every route into it; rejected: 4 000 (it would split `working-with-code` today with nothing that answers one situation of its own to move out); rejected: no bound (this machine's gate for a skill edit is a measurement).
8. **Foreign things are answered, never edited.** The placement reading names the rules text and the machine's entry-skill route for a tool or skill another extension registers, and names the package that ships it; the writing surface stays inside this repository. `session-skill-selection` already gives a foreign skill's own body to the repository that ships it.
9. **The dangling-rule answer stands in the standing skill reading, not in the standing text.** The reading names a rule whose named skill the machine does not hold, or a naming with no path, and writes nothing: the reader's own text is his to move. The live instance the reading must catch is `RULES.md` line 6 ("the skill ask-the-master"), held at `~/.pi/agent/packages/pibot-agent/skills/ask-the-master/SKILL.md` with no path in the line.
10. **What it costs is measured, not promised.** The row that registers the tool quotes `measure/pi-tool-table-probe.mjs` before and after - 18 registered tools today - and the tool-text bound guard of this repository names the description the new tool carries. The dead `measure/rules-length-budget.mjs` is not revived: a script nothing in the checkout names is dead weight, and the rows take their figures from `RULES_LIMITS`, `MACHINE_RULES_LIMITS` and the live texts.

## Risks / Trade-offs

- The placement reading guesses → the answer names the fact it read and refuses when two homes fit equally, writing nothing.
- A new tool costs description text in every request → measured before and after with the standing probe and the budget guard; the tool carries two actions, not three tools.
- A split hides body text from a run that never opens the parent → the entry skill keeps the order and the route lines, and the standing scan already fails an entry skill naming a skill file the machine does not hold.
- Two rules texts held to different standards → the reading names what dangles and rewrites neither: moving a line in the reader's own text is his act.

## Open questions

- Whether `place` also weighs pi's other resource kinds (prompt templates, slash commands) is left open; it adds an answer, not a requirement, and no row waits on it.
- Whether the machine ever edits a skill of another extension, on the reader's named word, is left for the change that would name that work; this change keeps the answer offer-only.