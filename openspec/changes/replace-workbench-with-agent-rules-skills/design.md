# Design

## Context

The installed agent currently loads pi-workbench as a declared Pi package. Its kernel composes standing prompt text, watches rules files, registers rules and audit tools, and installs workbench-owned routes into MACHINE_RULES.md. The live agent home also contains global AGENTS.md, MACHINE_RULES.md, legacy RULES.md, pi-stategate, and reader-owned global skills. The requested replacement is a new agent_rules repository containing skills installed globally, not another Pi extension. The existing pi-workbench checkout remains the OpenSpec planning store until apply.

## Goals / Non-Goals

**Goals:**
- Keep rule formation in an explicit skill pipeline with readable, approved outputs.
- Use Pi native AGENTS.md loading and Pi skill discovery instead of workbench prompt injection.
- Make global installation, migration, verification, and rollback repeatable and auditable.

**Non-Goals:**
- Do not change pi-stategate or codemode behavior.
- Do not silently merge, delete, or rewrite reader-owned AGENTS.md, RULES.md, skills, or foreign package files.
- Do not create a replacement always-on rules tool or prompt-composition kernel.

## Decisions

### Skill-only global collection

Create agent_rules as a sibling repository and install its entry SKILL.md and child skills under ~/.agents/skills/agent_rules. The entry skill names every child by full path. This is preferred to a Pi package because the requested behavior is a set of skills, while a Pi extension would reintroduce registered tools and standing prompt machinery. A workbench-compatible extension was considered and rejected because it would preserve the coupling being removed.

### Native instruction delivery

Leave global and applicable local AGENTS.md to Pi native instruction loading. Remove workbench marked-block injection, watches, request rewriting, and rules/catalogue composition rather than maintaining two delivery systems. The alternative of a smaller workbench watcher was rejected because it would leave the old runtime in place.

### Explicit migration with backups

Use a read-only inventory first. For each proposed global or local rules change, show the reader the exact lines and destination, wait for approval, create a backup outside active skill/package directories, write once, and read back. Retire workbench registration and package files only after the replacement skills and routes have been verified. Legacy RULES.md requires a separate reader-selected migration decision.

### Idempotent installation and verification

The new repository carries its own installer/check command and tests. Installation records source and destination paths, refuses to overwrite edited files without approval, and makes repeated installs byte-identical. Verification checks Pi package declarations, global skill paths, absence of workbench tools/commands/routes, preservation of pi-stategate and reader files, and read-back of changed AGENTS.md files.

## Risks / Trade-offs

[Risk] Pi may not reload instruction files in an already running session → Mitigation: verify a fresh session after migration and tell the reader to restart the affected session; do not claim live prompt injection.
[Risk] Existing reader rules or uncommitted work could be lost during removal → Mitigation: inventory and backup first, preserve unrelated bytes, and require explicit approval for every reader-owned change.
[Risk] Duplicate or ambiguous routes could survive migration → Mitigation: run the pipeline read-only, report every candidate and duplicate, and block composition until the reader selects a home.
[Risk] Removing the workbench package could affect its installed skills → Mitigation: install and test the global agent_rules collection first, then remove workbench last and verify unrelated skills remain openable.

## Migration Plan

1. Create the agent_rules repository and its OpenSpec project, then implement the skill pipeline, installer, and tests without changing live reader files.
2. Run read-only inventory of the agent home, existing AGENTS.md/RULES.md files, installed packages, skills, tools, and routes.
3. Install agent_rules globally and run its check and tests.
4. Back up reader rules and the installed workbench tree; obtain approval for each proposed AGENTS.md migration.
5. Write approved global and local rule changes, read them back, and retire workbench-owned routes.
6. Remove the workbench declaration, installed package, tools, commands, and installer; leave pi-stategate and unrelated files untouched.
7. Verify a fresh session, global skill discovery, absence of workbench surface, and preservation of reader files. Roll back from the named backups if verification fails.
