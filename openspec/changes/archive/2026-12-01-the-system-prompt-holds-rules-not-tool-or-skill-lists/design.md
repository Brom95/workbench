# Design

## 1. The leading system prompt is ours, whole

Choice: the workbench replaces the run's system prompt with its own text - `before_agent_start` returning `systemPrompt`, or `forceSystemPrompt` set - so the model is greeted by what we write and by nothing of pi's own text. What stops standing for the model: pi's preamble, its `tools` snippet list, its `rules` bullets, its `docs` block, the `skills` block, and `project_context`. His word of 2026-11-30: "the agent knows only the rules we tell it".
Cost named, not hidden: docs/extensions.md - "Returning `systemPrompt`, or setting `forceSystemPrompt`, replaces the whole prompt for the run: every provider receives the forced text as its leading system prompt (a cache miss when it changes), and the session transcript keeps recording the structured sections." Our text changes whenever a rule moves, so the cache miss is the price of the design; this repository already states that a stale rules block is not kept to save a prompt cache.

## 2. The section-level edit stays the rollback path

Rejected as the design: editing only `sections`, `selectedTools`, `toolSnippets` and `skills`, which keeps pi's frame and lets pi patch single sections (no cache miss per rule move). It stays reachable because it is the cheaper failure: if the forced prompt makes runs worse - more argument refusals, tools a run cannot find - the rollback is to stop forcing and keep the section edits, which the same code already does for the rules block (`units/workbench/index.ts:4838-4857`) and the skill notice (`index.ts:4262-4284`).

## 3. Our text carries what pi's text used to carry

The forced prompt removes pi's own guidance, so our text names: (a) that every tool call goes through a codemode script; (b) the door to a tool the run was not shown - `searchTools` first with its capped answer, `ALL_TOOLS` as the dear route, each quoted with the figure a later run can re-take; (c) the machine's skills with the `SKILL.md` path the run opens; (d) the project's own instructions, which pi today hands over as `project_context` and which the extension must compose into our text if they are to reach the model at all. Rejected: assuming any of them survives the replacement.

## 4. Settings are ours to write, on his word

Choice: the installer writes and checks `defaultTools` (empty - docs: "An empty array disables all built-in tools but not extension or SDK tools"), `codemode.mode: "only"` (docs: in `only` built-in and extension tools are hidden from the model), `codemode.inlineBudget: 0`, and the `skills` exclusions in `~/.pi/agent/settings.json`; its `--check` answers what stands and what is missing. His word of 2026-11-30: "settings too you may edit". Rejected: leaving the settings to his hand only.

## 5. Skills leave the context twice over

Choice: with the prompt forced, the `skills` block is not composed at all; `disable-model-invocation: true` is still set in each skill's frontmatter (docs: the skill is then offered only through its explicit `/skill:name`) so the rollback path hides them too, and `formatSkillsForPrompt` filters them out of any list pi composes. Rejected: settings exclusions as the primary lever - they take the skill away from his own command.

## 6. What moves at a boundary still reaches the running session

The forced prompt is composed per request, so a rule moved mid-session reaches the next request the same way it does today (`rules-reach-a-running-session`): the moved text is handed in its own words, and the run is told which text left and which stands. Rejected: freezing the prompt for the session's length to spare the cache.

## 7. Before and after are measured

Rows name the readings and take each twice - before the change and after - with the note saying what moved: `measure/pi-tool-table-probe.mjs` (what the prompt names and what it costs), `measure/tool-call-friction.mjs` (argument refusals when a run guesses at a tool it was not shown), `measure/skill-offer-and-use.mjs` (what a session is told against what it opens), `measure/reminder-before-after.mjs` (what a reminder line costs). Plus a test that builds the prompt through the harness's own builder with our options and prints which parts stand when the prompt is forced and when it is not.

## 8. The risk that stays open

What pi's own text carried and we do not rewrite - its conciseness and path-naming bullets, its docs pointer, its "additional tools may be available" line - is gone from the model's view. Mitigation: each is either rewritten into our text or listed in the proposal as knowingly dropped, and `tool-call-friction` counts whether runs guess more. Rollback is the settings and the forcing switch, not a rewrite of the repository.

## 9. Out of this change

The kernel's draft-pair trace and `measure/drafted-before-it-was-sent` - holding the two-act drafting as a trace is work he has not named. Removing the boundary reconciliation message stays in `measures-of-a-run-wait-for-the-readers-word`, where his word already placed it.
