# Proposal

## Why

The prompt a run starts with carries three standing texts that are not ours. Pi's own text: its preamble, its `tools` snippet list, its `rules` bullets, its `docs` block, the `skills` block (11 skills, 3816 bytes of descriptions, about 5771 bytes with names, paths and markup - measured from the installed skill files in this session) and the project instructions. Our own text: the live rules text, 17 rule lines, 3554 bytes today. And the hiding this machine already does: pi's `codemode.mode: "only"` plus `exposure: "deferred"` on some workbench tools, with the notice that explains the hiding itself measured at 6543 characters over 8 named tools (`pi-workbench/AGENTS.md`, measured 2026-11-26). His words of 2026-11-30: gather the rules about addressing him into one skill, add a rule for finding tools, edit the settings too, and "we replace the prompt entirely - the agent knows only the rules we tell it". The appeals rules are also scattered today over five places - three lines of his own text, one line the installer writes, and the pibot skill `ask-the-master` - and nothing holds the two-act drafting: of ten draft/second-version pairs written today under `/dev/shm/pi-drafts`, one grew (2814 to 2841 bytes) and three shrank by under 1.5%.

## What Changes

- **BREAKING** The workbench replaces the run's system prompt with its own text, composed per request: `before_agent_start` returning `systemPrompt` (or `forceSystemPrompt`). Pi's preamble, its `tools` snippet list, its `rules` bullets, its `docs` block, the `skills` block and `project_context` stop standing for the model; the session transcript keeps recording the structured sections, and each change of our text costs a prompt-cache miss.
- Our text carries what pi's text carried: the script-only calling rule, the ranked door to a tool the run was not shown (`searchTools` first with its capped answer, `ALL_TOOLS` as the dear route, each with the figure a later run can re-take), the machine's skills with the `SKILL.md` paths a run opens, and the project's own instructions.
- The rules text becomes the routing text: "in situation X, use skill Y" and "in situation X, call Z", including the door to tools a run was not shown; `tool_search` stays withdrawn from a script-only session's declared tools as `AGENTS.md` records.
- The settings hold what keeps tools out of the model's view: `defaultTools` empty, `codemode.mode: "only"` - docs/settings.md: in `only` "codemode lists every tool scripts can call, and active built-in and extension tools are hidden from the model" - `codemode.inlineBudget: 0`, and the `skills` exclusions, written and checked by the installer. His word of 2026-11-30 took the promise to re-register the extension's tools out of this change: the settings and the replaced prompt already keep those declarations out of the request, and the registrations stay as they stand.
- Each machine skill sets `disable-model-invocation: true`, so skills leave the context on the rollback path too and stay openable by him through `/skill:name`.
- A new skill `appeal-to-the-reader` carries everything about addressing the reader - the two acts and two hands with their notes, the mid-work report, the terminology of an appeal, and what may be sent unasked; `answer-the-reader-before-going-on` is retired and folds into it, and the installer's named line is re-pointed.
- Stated rather than assumed: the byte cost of our text (routes and skill paths added) against what stops being paid (pi's blocks and the skill list), with the readings taken before and after.

## Capabilities

### New Capabilities

- `reader-appeal-procedure`: what an appeal to the reader owes - two acts and two hands, its language and terminology, what may be sent unasked - stated as durable behaviour and carried by the one skill the rules route to.

### Modified Capabilities

- `rules-reach-a-running-session`: the text a run is greeted with is composed by the machine as a whole - the standing rules still stand in every request, a rule moved mid-session is still handed in its own words, and the composed text replaces pi's own blocks rather than standing beside them. Note: `the-workbench-installer-writes-its-skill-and-tool-rules` holds closed rows over this capability and is not yet archived; whose text survives is the archive order, and that order is the reader's call.
- `tool-surface-discovery`: the run-start text no longer names the tools with their arguments as standing text; what stands is the named door to a hidden tool and what reaching it costs.
- `session-skill-selection`: which skills carry the work is stated from what our composed text names, with the paths a run opens, and no part of it depends on a skill list pi composes.

## Impact

- `units/workbench/index.ts`: the `before_agent_start` composition (today it edits `systemPromptOptions.sections` at index.ts:4262-4284 and index.ts:4838-4857) gains the whole-prompt replacement; the skill-selection and mode notices fold into our text.
- `~/.pi/agent/settings.json`: `defaultTools`, `codemode.mode`, `codemode.inlineBudget`, `skills` exclusions - written and checked by `install-extension.sh`.
- `pi-workbench/skills/appeal-to-the-reader/SKILL.md` new in the three-part shape; `pi-workbench/skills/answer-the-reader-before-going-on/` retired; remaining skills gain the frontmatter that hides them from automatic selection.
- `pi-workbench/rules/skill-and-tool-rules.md` and `installer.test.mjs`: named lines rewritten into routes, added and standing counts moved.
- The live rules text `~/.pi/agent/RULES.md`: the three appeals lines replaced by the route line, plus the tool-finding route (3554 bytes today).
- Readings taken twice, before and after: `measure/pi-tool-table-probe.mjs`, `measure/tool-call-friction.mjs`, `measure/skill-offer-and-use.mjs`, `measure/reminder-before-after.mjs`, plus a test that builds the prompt through the harness's own builder with our options.
- Not touched: the kernel's draft-pair trace and `measure/drafted-before-it-was-sent`.
