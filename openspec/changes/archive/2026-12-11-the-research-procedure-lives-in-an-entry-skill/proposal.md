# Proposal

## Why

The machine has no skill for investigation. A question that needs evidence the run does not hold - a fact of the world, a comparison before a decision, a claim to check, material to analyze - is worked ad hoc: the reader's own rules text already demands hypotheses be checked through search and alternatives be searched before a variant is accepted, but no machine skill carries the procedure, so each run reinvents the order and none is held to it. The reader asked for a good working research/analysis skill, integrated into the workbench as densely as openspec (his word of 2026-12-11).

The ecosystem was searched before a skill was chosen. The official anthropics/skills set carries no research skill. The strongest pure deep-research skill found, lgwanai/deep-research-skill (DeerFlow-style staged investigation), carries no license and its body fails this machine's guards. bytedance/deer-flow (86k stars) is a Python harness, not a portable skill. alirezarezvani/claude-skills (MIT) carries only domain research skills built for other hosts. The finding and the weighing stand in design.md.

## What Changes

- The machine gains an entry skill `research-and-analysis` carrying the investigation order: frame the question and its bounds, hypotheses and alternatives before the search, broad search with sources read whole, triangulation with independent origins and counter-evidence, confidence tied to evidence and coverage, and named stops that end the investigation without invention.
- The skill-call table pairs it with the calls its procedure reaches for (`web_search`, `web_fetch`, `read`, `grep`, `bash`, `python`), and its body names them.
- The entry-skill body bound guards it (it joins the guarded entry list).
- The machine rules text carries one route line naming the situation and the entry skill; the installer writes it into the live text and ships the skill to the installed package.
- A new spec capability `research-procedure` states what the investigation carries.

## Capabilities

### New Capabilities

- `research-procedure`: the order an investigation walks when its answer needs evidence the run does not hold, the evidence invariants it keeps, and the stops that end it without invention.

### Modified Capabilities

No existing capability's requirements change. This change adds a skill the routing requirements already guard - how a route line names one entry skill and how a skill body names the calls its procedure uses - and those requirements stand unchanged.

## Impact

- `skills/research-and-analysis/SKILL.md` (new), shipped by the installer to the installed package.
- `units/workbench/skill-call-pairs.js` (one row), `units/workbench/entry-skill-body-bound.test.mjs` (the guarded entry list), `units/workbench/code-rules-stand-in-one-route.test.mjs` (the catalog line count moves to six).
- `rules/skill-and-tool-rules.md` (one route line) and the live `~/.pi/agent/MACHINE_RULES.md` (written by the installer).
- `openspec/specs/research-procedure/spec.md` (new capability, synced at archive).
- No tool is registered: `web_search` and `web_fetch` are the harness's own calls, already carried by the finding catalog. No transport, no bridge and no pibot-side code is touched.
