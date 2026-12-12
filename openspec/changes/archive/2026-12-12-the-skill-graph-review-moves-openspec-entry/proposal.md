# Proposal

## Why

The build-the-skill-graph skill places a rule or skill when one is added, but it has no moment that reviews the graph already standing: every growth moment fires on addition (a rule gains a companion, meta-skills form a meta-category, a skill is added), so a skill placed top-level before its domain was known is never re-weighed. openspec-entry stands as a top-level route line, yet working an OpenSpec change is a step of code work - the reader's word of 2026-12-12: «Openspec это про код, почему он верхний?». The graph review the skill lacked is what would have caught it.

## What Changes

- build-the-skill-graph gains a review moment and a criterion: a top-level route line is justified only when the situation is a concern of its own, outside any meta-skill's work; a situation that is a step inside one meta-skill's work takes a routing row in that meta-skill's body.
- Applying the criterion, openspec-entry's route line leaves the machine rules catalog (six lines to five); the line is named in rules/retired-rule-lines.md and the installer takes it out of the live text.
- working-with-code already routes to openspec-entry by path, so the code meta-skill carries it beneath; openspec-entry keeps its guarded entry body because it routes to the native stage skills.
- The catalog line count and the retired line count move with the change (five catalog lines, twenty-three retired lines).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

No existing capability's requirements change. The session-skill-selection capability already states that a skill named only inside an entry skill stays openable by the path that entry skill gives, and that one situation carries one entry skill; this change applies that requirement to openspec-entry and no requirement of session-skill-selection changes.

## Impact

- skills/build-the-skill-graph/SKILL.md (the review moment, the criterion, the membership clarification).
- rules/skill-and-tool-rules.md (the openspec-entry route line removed), rules/retired-rule-lines.md (the line named as retired, the count moved to twenty-three).
- the live ~/.pi/agent/MACHINE_RULES.md (written by the installer with --force, the line retired), the installed build-the-skill-graph.
- units/workbench/code-rules-stand-in-one-route.test.mjs (the catalog and retired counts), installer.test.mjs (the retired count).
- No skill file is added or removed; openspec-entry stands as it was, reached through working-with-code. No tool is registered.
