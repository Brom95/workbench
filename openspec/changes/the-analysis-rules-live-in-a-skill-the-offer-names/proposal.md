## Why

The reader's word: an analysis always reduces to one thing - making the harness work faster and with fewer defects - and it may still end in a new rule, a changed rule, a new extension or a changed extension. He also said where those rules live: not in the machine's rules file but in the workbench kernel itself, and possibly in a skill the workbench installs and that a run reads before analysing.

## What Changes

- A new skill the workbench installs, session-harness-analysis, carries how an analysis is aimed and run: the aim (a harness that works faster and fails less), what it reads (the session's own record of its tool calls and what each cost), how the reading is bounded, and the shapes an outcome takes (a rule, a changed rule, an extension, a changed extension, or nothing).
- MODIFIED: the kernel's analysis offer states what the analysis is for and names that skill, so every analysis is aimed there whatever it finds, and the method is read from a file instead of recalled mid-analysis.
- No analysis rule is written into ~/.pi/agent/RULES.md: the file holds none today and gains none, so the standing prompt does not grow for this work.

## Capabilities

- agent-tool-review: the analysis offer gains its aim and the skill it names, and a new requirement says a skill carries the aim.

## Impact

units/workbench/index.ts (the composed offer and its comment), skills/session-harness-analysis/SKILL.md (new; install-extension.sh ships everything under skills/, so the installer copies it without a manifest edit), units/workbench/archive-offers-analysis.test.mjs (red first for the named skill and the stated aim), measure/skill-structure-scan.mjs (the standing skill measure now measures a fourth skill). No rules text and no rules-length bound is touched.

## Open question

Whether the analysis should also be offered when nothing was archived - after a run that hit several failing tool calls, for instance. Today an offer needs an archive. Neither the skill nor the offer wording depends on the answer, so this change does not wait on it; it is the reader's to decide.