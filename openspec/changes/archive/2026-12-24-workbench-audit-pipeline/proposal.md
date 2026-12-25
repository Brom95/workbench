# Proposal

## Why

The installed-surface audit currently finds missing routes but does not turn each tool or skill into a proposed standing rule and graph placement. The reader wants an audit pipeline that can also re-weigh the whole graph, while keeping the resulting rules under his control in the reader's own rules text.

## What Changes

- Extend the reader-invoked audit with a read-only analysis pipeline. The ordinary audit considers only uncovered tools and skills; each finding names the analyzed item, a proposed English rule sentence, its proposed home, and the entry skill or graph location that would carry it. Covered items are not re-opened or proposed for change by the ordinary audit.
- Add a force mode to the audit that runs the same analysis over every tool and skill, including items already covered, and proposes re-weighing routes, meta-skills, categories, and retired rule lines when the existing graph no longer fits.
- By default, audit results are proposed for the reader's own `RULES.md`. Machine rules remain only the minimal routes needed for the audit and for adding rules. No audit mode writes rules, skills, commands, foreign packages, or installed files; reader-owned edits and machine-owned OpenSpec changes remain separate approval steps.
- Reuse `place-the-instruction` and `build-the-skill-graph` for placement. Present the agent's proposal and a reader-supplied alternative for explicit selection rather than silently merging competing rules.
- Keep the OpenSpec extraction out of this change; it remains a separate decision and change.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `surface-audit`: ordinary and force audits produce non-writing rule and graph placement proposals, with force re-examining already covered items and reader rules as the default proposed home.

## Impact

- `units/workbench/index.ts`, `units/workbench/surface-audit.test.mjs`, and the audit command documentation.
- After separate approval, the minimal audit/rule-addition routes in `rules/skill-and-tool-rules.md`, `rules/retired-rule-lines.md`, the installer, and the live machine rules text; reader-owned `RULES.md` only when the reader approves the proposed write.
- Existing placement, graph, installer, and OpenSpec mechanisms are reused. No OpenSpec package extraction is included.
