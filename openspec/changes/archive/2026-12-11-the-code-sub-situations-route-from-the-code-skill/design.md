# Design

## Context

See proposal.md - Why. The machine rules catalog (rules/skill-and-tool-rules.md) is a top-level catalogue of the situations a run meets; install-extension.sh ensures its lines in the live ~/.pi/agent/MACHINE_RULES.md and retires the lines named in rules/retired-rule-lines.md. The session-skill-selection capability already states that a skill named only inside an entry skill stays openable by the path that entry skill gives, and that one situation carries one entry skill - so a skill reached through an entry skill's body, not by a route line, is already a supported shape (review-agent-tools' children stand this way). working-with-code is the code meta-skill; its routing table names the skills carrying the parts of code work.

## Goals / Non-Goals

**Goals:**
- The top-level catalog carries only the situations a run meets before it knows the domain; the code disciplines live under the code meta-skill.
- The two skills stay reachable: working-with-code names them by path, and the finding answer still ranks them by their own description.
- The guards and the live text move with the change: the catalog count, the retired count, and the live rules text.

**Non-Goals:**
- No skill file is added or removed; review-a-change and test-driven stand as they were.
- No capability's requirements change; the change applies an existing session-skill-selection requirement.
- No tool is registered.

## Decisions

**D1: The two code disciplines move under working-with-code, not stay top-level.** Why: the reader's word of 2026-12-12 notes that tests and review are purely about code; review-a-change and test-driven are code-work sub-situations, and working-with-code is the code meta-skill that already routes to the skills carrying the parts of code work. The top-level catalog leans back to six lines - the situations a run meets before it knows the domain. Rejected: keeping both top-level (the catalog grows with every code discipline, and the reader asked for the lean shape).

**D2: review-agent-tools stays top-level.** Why: it is an established top-level line and itself a meta-skill (it routes to its child skills description and measurement); the reader's word moved the two new disciplines, not the established one. Its situation - a review of a tool this repository adds to the agent's own session - is distinct from the change review. Rejected: moving it too (the reader did not ask for it, and it is a meta-skill of its own).

**D3: The two skills leave the guarded entry list.** Why: entry-skill-body-bound guards the entry bodies a route line names; once the two lose their route lines they are named inside working-with-code's body and are not route-line-named entries. Their bodies (5692 and 4916 characters) stand under the bound regardless, so the guard holds either way. Rejected: keeping them guarded (the guard's own definition is route-line-named entries; keeping them is a comment that does not match the list).

**D4: No spec delta.** Why: session-skill-selection already states that a skill named only inside an entry skill stays openable by the path that entry skill gives, and that one situation carries one entry skill; this change applies that requirement to the two code disciplines and no requirement changes. Rejected: amending session-skill-selection (its requirements already hold for this shape).

## Risks / Trade-offs

- [A run reviewing a change might not open working-with-code, since reviewing reads code rather than writing it] -> working-with-code's own description carries "reads, changes, or writes code", and the finding answer ranks review-a-change by its own description, so the review is reachable; the top-level line was a convenience, not the only door.
- [The live text and the catalog must move together] -> the installer retires the two lines from the live text and the catalog no longer carries them, so a re-install does not re-add them; --force ships the updated working-with-code.
