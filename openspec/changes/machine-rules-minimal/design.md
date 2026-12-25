# Design

## Context

The workbench currently forces a standing prompt and watches `RULES.md` plus `MACHINE_RULES.md`. The installed Pi also discovers global `~/.pi/agent/AGENTS.md` and project/ancestor `AGENTS.md` files and renders them as `project_context`. The reader wants workbench-owned hot reload and a deliberate way to add rules, project skills, and extensions, rather than simply inheriting Pi's startup context. See proposal.md for motivation and the spec deltas for the behavior contract.

## Goals / Non-Goals

**Goals:**

- Give reader rules one global home and one applicable local home, with no watched legacy `RULES.md`.
- Hot-reload every watched rules file into the workbench's forced standing prompt without composing Pi's `project_context` a second time.
- Put project-specific rules, skills, tools, and extension routes in local `AGENTS.md`, and global reader rules in global `AGENTS.md`.
- Detect duplicate rules/routes across homes without automatically merging or deleting reader content.
- Keep machine rules limited to rule-maintenance routes and leave script-door ownership with pi-stategate.

**Non-Goals:**

- Changing shell, file-write, background-work, or tool-review behavior itself.
- Reimplementing codemode, repl, or script-call teaching in the workbench.
- Applying the live migration during planning.
- Silently choosing which duplicate rule survives.

## Decisions

### Watch global AGENTS, applicable local AGENTS, and machine rules

The watched set is global `~/.pi/agent/AGENTS.md`, each applicable project/ancestor `AGENTS.md` supplied by Pi's context inventory or discovered by the same ancestry rule, and `MACHINE_RULES.md`. The workbench writes marked blocks for those files into its forced prompt. Pi's separately supplied `project_context` is not appended again, because that would pay for the same reader rules twice. Legacy `RULES.md` is not watched; it is named by the audit for an approved migration.

The alternative of leaving reader AGENTS entirely to Pi was rejected: it would not provide the requested hot reload. The alternative of composing AGENTS without watches was also rejected: it would restore a startup-only rules mechanism.

### Place rules by scope, not by convenience

Global reader behavior belongs in global `AGENTS.md`. A project rule, project tool route, project skill route, or project extension route belongs in the applicable local `AGENTS.md`. Local skill inventory includes both `.agents/skills` and `.pi/skills`; a route must carry the full path a run can open. The rules tool refuses to write when global and local ownership are ambiguous.

The alternative of putting every reader rule in global AGENTS was rejected because it makes project-specific skills and extensions leak into unrelated projects. The alternative of putting project routes in machine rules was rejected because machine rules must remain the minimal rules-mechanism catalogue.

### Hot reload and compaction restore every watched block

A watch on each watched file retires its held reading without writing a conversation message. The next composition and provider request carry the new text. After compaction, every watched block missing from the saved summary is restored as its own entry; blocks already present are not duplicated. The old singular reader-block mechanism is not retained for AGENTS files.

### Audit proposes deduplication but never performs it

The audit compares global and local AGENTS files and machine rules for duplicate situations, routes, and identical rule sentences. It reports both paths and proposes a home. Reader selection is required before a move, retirement, merge, or deletion. The ordinary audit leaves already covered items alone; force audit re-weighs the whole graph.

### Keep the existing ownership boundary for procedures

`MACHINE_RULES.md` retains only `audit-surface` and `place-the-instruction`. The four procedure skills move to reader-owned homes, with routes in the appropriate reader AGENTS file. Pi-stategate remains the sole owner of codemode/repl registration, call-shape teaching, and script-call advices. Tool behavior is not moved with their rule routes.

## Risks / Trade-offs

- [Pi project_context and a watched AGENTS block are both composed] → Compose the forced prompt from watched blocks only and test that the same rule appears once.
- [An ancestor AGENTS file is missed] → Use Pi's context inventory and the same ancestry discovery, with a test for a nested project.
- [Legacy RULES.md contains reader customizations] → Back up and migrate explicitly; preserve unnamed lines and require approval for conflicts.
- [Global and local AGENTS contain conflicting duplicates] → Report both and wait for reader selection; never silently merge.
- [Installer writes reader files] → Restrict installer writes to MACHINE_RULES.md and test byte preservation of reader AGENTS files.
- [Workbench and stategate script-door guidance drifts] → Run both repositories' relevant suites and name any stategate change rather than adding a second implementation.

## Migration Plan

1. Inventory global, local, and ancestor AGENTS files, legacy RULES.md, MACHINE_RULES.md, and skills under `.agents/skills`, `.pi/skills`, `~/.agents/skills`, and declared package locations. Back up live files before apply.
2. Copy the four procedure skills to reader-owned skill paths and verify their contents. Add or update scope-correct routes in global or local AGENTS files; do not write routes to missing skill files.
3. Migrate legacy RULES.md into the appropriate AGENTS home with reader approval. Name and present conflicting duplicates; do not automatically merge them.
4. Update the workbench rules source, installer, standing-prompt composition, watches, compaction carry, rules placement, and audit. Keep installer writes out of reader AGENTS files.
5. Run the workbench tests for AGENTS discovery, hot reload, duplicate suppression, compaction, audit placements, and installer idempotence, plus pi-stategate script-door tests.
6. Apply the live migration only after the change is approved. Verify global/local AGENTS hot reload, local skill routes, minimal machine rules, and no duplicate Pi project context. Roll back from the backup and restore prior skill paths/rules files if verification fails.
