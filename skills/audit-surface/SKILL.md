---
name: audit-surface
disable-model-invocation: true
description: The read-only entry skill for auditing installed tools and skills. Use after `/workbench_audit` or `/workbench_audit force` to turn the returned brief into sourced English rule and graph-placement proposals, with reader approval before any separate write.
license: MIT
metadata:
  author: brom
  version: "1.0.0"
---

# Audit the installed surface

This skill analyzes the brief returned by the workbench audit command. It is read-only: it gathers evidence and returns proposals; it does not perform a write, an install, a planned artifact change, or a rules-text edit. Nothing in this skill writes a file.

## When this skill applies

Use this entry skill after the ordinary or force audit brief when a run needs sourced rule and graph-placement proposals rather than a write.

## What following it consists of

## 1. Read the brief

Read the ordinary `/workbench_audit` brief for uncovered items only, or the `/workbench_audit force` brief for every item, including covered items. Preserve item source, state, coverage, collisions and inventory problems. A hidden or disabled state is evidence to report, not by itself a reason to invent a route.

## 2. Gather evidence

Use research-and-analysis at `~/.pi/agent/packages/pi-workbench/skills/research-and-analysis/SKILL.md` before a search or an evidence judgment. For local material use `read`, `grep`, `bash` or `python` to inspect source and run the relevant check. If a step outlives one turn, open long-steps-go-to-the-background at `~/.pi/agent/packages/pi-workbench/skills/long-steps-go-to-the-background/SKILL.md` and continue other work while it runs.

## 3. Analyze sequentially

Walk the items in the brief one at a time, in bounded batches. For each item record its name and source, the current route or gap, the evidence, one proposed English rule sentence, the proposed home, and the entry skill or graph location that would carry it. Do not reopen a covered item in ordinary mode. In force mode say whether its current placement stands or needs re-weighing; do not hide an incomplete inventory behind a complete result.

## 4. Place each proposal

Open place-the-instruction at `~/.pi/agent/packages/pi-workbench/skills/place-the-instruction/SKILL.md` before choosing a home. The default proposed home for an analyzed rule is the reader's own `RULES.md`. Machine rules carry only the minimal route needed to invoke the audit or add a rule, never the analyzed tool or skill rule body. If two homes fit, present both and make no choice.

## 5. Weigh the graph

Open build-the-skill-graph at `~/.pi/agent/packages/pi-workbench/skills/build-the-skill-graph/SKILL.md` before proposing a route move, retirement, meta-skill or category. Name the current route, the proposed graph action and the parent that would carry it. A placement that still fits is reported as standing; a move or retire is only a graph plan, not a rewrite.

## 6. Compare variants

When the agent's proposal and a reader-supplied alternative differ, present both rule texts and placements with their evidence. Do not choose or merge them silently. The reader explicitly selects a variant; the selection names its placement and leaves any further write to a separate approved step.

## 7. Hand off for approval

Return the validated proposals and graph plan with `wrote: false` and the unresolved questions. Open working-with-code at `~/.pi/agent/packages/pi-workbench/skills/working-with-code/SKILL.md` if a proposed change needs code work, and review-a-change at `~/.pi/agent/packages/pi-workbench/skills/review-a-change/SKILL.md` when a diff is reviewed. The handoff is read-only; reader-owned edits and machine-owned changes remain separate approval steps.

## Where this skill ends

Return the proposals, graph plan and unresolved questions with `wrote: false`. Any later file edit is a separate step with its own reader approval.
