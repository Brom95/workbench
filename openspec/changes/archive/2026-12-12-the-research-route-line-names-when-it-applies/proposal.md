# Proposal

## Why

The research route line of the machine rules catalog names its situation abstractly - "A question that needs evidence the run does not hold" - and states no moment the skill opens. On 2026-12-12 a comparison of two agent harnesses was answered from local code alone, with the research-and-analysis skill left unopened and no hypothesis checked by search, because the run did not read the comparison as the situation the line carries. The reader's word of 2026-12-12: «запиши его более явно, чтобы не забывать использовать».

## What Changes

- The research route line names the situations it carries - a fact of the world, a comparison before a decision, a claim to check, or material to analyze - so the run recognises the situation instead of reading the line as information and going on.
- The act states the moment: the entry skill is opened and followed before answering, not after.
- The abstract line leaves the catalog and is named in rules/retired-rule-lines.md; the installer takes it out of the live text. The catalog still carries five lines; the retired count moves to twenty-four.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

No existing capability's requirements change. This change sharpens the situation the research route line names; the catalog's shape - one situation, one entry skill, by the full path of the file a run opens - is what the machine rules already hold, and no requirement changes.

## Impact

- rules/skill-and-tool-rules.md (the research route line reworded, the catalog still five lines).
- rules/retired-rule-lines.md (the abstract research line named as retired, the count moved to twenty-four).
- the live ~/.pi/agent/MACHINE_RULES.md (written by the installer with --force, the abstract line retired, the explicit line ensured).
- units/workbench/code-rules-stand-in-one-route.test.mjs (the retired count asked for moves to twenty-four; the catalog stays five).
- No skill file changes: research-and-analysis already describes the situations its body works, and it stays a guarded entry skill. No tool is registered.
