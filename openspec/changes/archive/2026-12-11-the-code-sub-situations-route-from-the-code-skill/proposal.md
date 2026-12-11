# Proposal

## Why

The machine rules text carries every skill as a top-level route line, and the catalog has grown to eight lines. The reader asked whether it makes sense to keep everything in the machine rules or distribute some to meta-skills, noting that tests and review are purely about code (his word of 2026-12-12). The two code disciplines added by the-review-and-test-disciplines-live-in-entry-skills - review-a-change and test-driven - are code-work sub-situations, not top-level situations a run meets independent of code work. They move under the code meta-skill working-with-code, which already routes to the skills carrying the parts of code work, and the top-level catalog leans back to the situations a run meets before it knows the domain.

## What Changes

- The two route lines for review-a-change and test-driven leave the machine rules catalog (eight lines to six); the lines are named in rules/retired-rule-lines.md and the installer takes them out of the live text.
- working-with-code's routing table names review-a-change and test-driven by the path a run opens, so the code meta-skill routes to the two code disciplines beneath it.
- The two skills leave the guarded entry list (they are no longer named by a route line); their bodies stand under the bound regardless.
- The catalog line count and the retired line count move with the change (six catalog lines, twenty-two retired lines).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

No existing capability's requirements change. The session-skill-selection capability already states that a skill named only inside an entry skill stays openable by the path that entry skill gives, and that one situation carries one entry skill; this change applies that requirement to the two code disciplines and no requirement of session-skill-selection changes.

## Impact

- rules/skill-and-tool-rules.md (two route lines removed), rules/retired-rule-lines.md (the two lines named as retired, the count moved to twenty-two).
- skills/working-with-code/SKILL.md (two routing rows added), the live ~/.pi/agent/MACHINE_RULES.md (written by the installer with --force, the two lines retired).
- units/workbench/entry-skill-body-bound.test.mjs (the guarded entry list), units/workbench/code-rules-stand-in-one-route.test.mjs (the catalog and retired counts), installer.test.mjs (the retired count).
- No skill file is added or removed; review-a-change and test-driven stand as they were, reached through working-with-code. No tool is registered.
