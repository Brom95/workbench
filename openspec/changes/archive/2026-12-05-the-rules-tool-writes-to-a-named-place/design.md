# Design

## Context

See proposal.md - Why. The tool stands in units/workbench/index.ts: the agent_rules declaration (near line
3590) and rulesWriteAnswer (near line 5329), over the kernel's two path constants - liveRulesPathOf and
machineRulesPathOf in units/workbench/kernel.js - and the two bounds RULES_LIMITS (24 rules) and
MACHINE_RULES_LIMITS (14 rules). The project's local text is the AGENTS.md the harness reads at a project root
(standing-prompt.js line 28; the convention checked on the internet 2026-12-05). The working root of this
machine holds several projects beside the AGENTS.md of its own top level - measured 2026-12-05:
<workspace>/pibot_project holds AGENTS.md, pibot and pi-workbench.

## Goals / Non-Goals

- Goal: one call shape for one rule - target plus sentence, and a path only where a root holds several projects.
- Non-goal: moving rules that already stand between the files; no rule is rewritten or migrated by this change.
- Non-goal: a new bound for the local text - it is measured against RULES_LIMITS, the reader's own figures.

## Decisions

1. **The contract is `agent_rules { action: "write", target: "machine" | "user" | "project", rule, path? }`.**
   The three words name the machine's own three places; the file is derived - machineRulesPathOf,
   liveRulesPathOf, and AGENTS.md under the project directory. Rejected: a file argument with a default - it
   keeps the resolution acrobatics (absolute, relative, ~) alive beside the target; a file argument accepted
   beside the target - two shapes for one thing is the defect the review skill counts.
2. **The path works for the project target alone and must name an existing directory.** The reader's word of
   2026-12-05 asks for it because one root holds several projects; the existing-directory bound is the lesson
   of 2026-11-27 (a ~ path left a directory literally named ~) read against a new shape: a typo names a
   directory the machine does not hold, and creating one is the same incident in a new spelling. The
   AGENTS.md inside a named directory is created with a Rules heading when it does not exist, as any rules file
   of the tool is. Rejected: creating the directory too - a call would then mint project roots.
3. **The sentence guards stay; the shape guards leave.** Kept: the duplicate refusal per file, the per-file
   bound (the local text measured against RULES_LIMITS - rulesLimitsViolationFor keys by file name and
   MACHINE_RULES.md is the only file with its own figures), and the home weighing that answers a situation a
   machine skill carries instead of writing it. Leaving with the shapes they guarded: the ~ refusal, the
   relative resolution and the project argument, the skill-file refusal (the target is never a skill file), the
   source-tree refusal (the local text of the extension's own repository is a legitimate AGENTS.md write - the
   harness reads it), and the scope ritual (the target says the scope: the machine's and the reader's texts are
   every project's by what they are, the local text is one repository's).
4. **A file argument is refused, not mapped.** The refusal names the target shape and the file each target
   stands in. A mapping would honour the old shape for the three known files and keep accepting it forever
   beside the new one.

## Risks / Trade-offs

- A caller (a test, a script) still passing file meets a refusal; every such caller in this repository moves
  with the rows below, and the refusal names the shape, so the migration costs one keystroke.
- The path argument adds one word to the declaration for the common case that never uses it; it stays
  optional and its refusal for the other two targets is one line, so the common call carries no new weight.
