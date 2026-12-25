# Design

## Context

The current `/workbench_audit` command collects the installed inventory and reports coverage gaps; it does not perform semantic analysis or produce a rule write. The repository already ships `place-the-instruction` for choosing a home and `build-the-skill-graph` for routes, meta-skills, categories, and retired lines. The extension has no model API of its own, and reader-owned `RULES.md` and machine-owned rules/skills have different approval and installation paths. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Keep the command read-only while giving the run a structured audit brief and a skill-led analysis pipeline.
- Distinguish ordinary uncovered-only audit from force whole-surface re-review.
- Default proposed rules to the reader's `RULES.md`, with only minimal machine routes for the pipeline.
- Make graph restructuring and variant selection explicit proposals rather than silent edits.

**Non-Goals:**
- No model call inside the extension and no automatic rules, skill, command, foreign-package, or installed-file writes.
- No OpenSpec extraction or package move; that remains a separate change.
- No second graph engine or automatic merge of agent and reader variants.

## Decisions

1. **The command collects; the audit skill analyzes.** Add a shipped entry skill named `audit-surface`. `/workbench_audit` returns an uncovered-only brief; `/workbench_audit force` returns an all-items brief with the same inventory and coverage facts. The run opens `audit-surface`, which performs the semantic analysis and returns proposals. Direct model integration in the extension was rejected because it would blur the read-only command boundary and add an unavailable dependency.
2. **Scope is selected by the existing command door.** Ordinary invocation keeps its current shape and selects uncovered items. The literal `force` argument selects all items, including covered ones. Hidden or disabled items remain visible with their state; their state alone does not become a missing-route proposal.
3. **Placement reuses existing skills.** `audit-surface` routes to `place-the-instruction` before choosing a home and to `build-the-skill-graph` before proposing route moves, meta-skills, categories, or retired lines. The only new top-level machine route is for `audit-surface`; the existing placement route remains the rule-addition route. Analyzed rule bodies default to the reader's `RULES.md`, not to machine rules.
4. **Force review produces a graph plan, not a rewrite.** The plan names each item's current route, the proposed rule and home, and any route to retire or move, its parent meta-skill/category, and the guards/counts that would move with it. The existing installer remains the only writer of machine rule lines after approval.
5. **Variants are compared, not merged.** When the reader supplies another variant, the pipeline presents both rule texts and placements with the evidence for each. The reader explicitly selects one; the pipeline does not silently choose or combine them.
6. **Approval determines the writer.** Reader-owned `RULES.md` is edited directly only after approval and read back. Machine-owned skills, rules, installers, and code go through a separate OpenSpec change and installer sync. Foreign packages are never edited by the audit.

## Risks / Trade-offs

- **Semantic analysis can invent a rule or route.** Require the item source, evidence, an English rule sentence, and a resolvable skill path in every proposal; keep all output non-writing and validate references before approval.
- **Force review can be expensive.** Walk items sequentially in bounded batches and use the existing background-work skill for steps that outlive a turn; do not parallelize writes or hide incomplete inventory behind a complete result.
- **Hidden and disabled items can look like gaps.** Preserve their state in the brief and require an independent routing reason before proposing a route.
- **Reader and machine rules can be ambiguous.** Use the placement weighing and ask when both homes fit; write nothing in that case.
- **An installed copy can be stale after a route change.** Run the repository checks and installer `--check` after the approved install; retain the recorded diff for rollback.

## Migration Plan

1. Implement the command brief, `audit-surface`, and focused tests in this change; run the workbench suite, typecheck, and spec validation.
2. After approval, add only the minimal audit route to the rules list, install the extension, and verify the installed copy with `--check`.
3. Keep audit output as proposals. On reader approval, edit reader-owned rules directly or open the appropriate machine-owned change, then synchronize through the installer.
4. Roll back code and routes through the repository change and installer; restore any approved reader-text edit from its recorded diff. No foreign package is part of rollback.
