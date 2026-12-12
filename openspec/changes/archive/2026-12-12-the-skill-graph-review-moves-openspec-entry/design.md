# Design

## Context

See proposal.md - Why. The build-the-skill-graph skill is the child place-the-instruction names for building and growing the skill graph. Its growth moments all fire on addition. The machine rules catalog (rules/skill-and-tool-rules.md) is a top-level catalogue; install-extension.sh ensures its lines and retires the lines named in rules/retired-rule-lines.md. working-with-code is the code meta-skill and already routes to openspec-entry. The session-skill-selection capability already states a skill named only inside an entry skill stays openable by the path that entry skill gives.

## Goals / Non-Goals

**Goals:**
- The graph skill catches a skill placed top-level before its domain was known: a review moment and a criterion separate a top-level line from a routing row.
- openspec-entry moves under the code meta-skill; the catalog leans to the situations a run meets before it knows the domain.
- The guards and the live text move with the change.

**Non-Goals:**
- No skill file is added or removed; openspec-entry stands as it was.
- No capability's requirements change.
- review-agent-tools stays top-level (it is a concern of its own - a review of the tool surface - and a meta-skill of its own); the precedent the-code-sub-situations-route-from-the-code-skill settled the same.

## Decisions

**D1: The graph gains a review moment and a criterion.** Why: the skill's moments fire on addition, so a top-level skill whose situation is really a step of another meta-skill's work is never re-weighed. The criterion: a top-level route line is justified only when the situation is a concern of its own, outside any meta-skill's work; a situation that is a step inside one meta-skill's work takes a routing row in that meta-skill's body. Rejected: leaving the skill addition-only (the openspec-entry case slips through, as it did).

**D2: openspec-entry moves under working-with-code.** Why: working an OpenSpec change is a step of code work (the reader's word), and working-with-code is the code meta-skill that already routes to it. Its route line leaves the catalog; the routing row in working-with-code's body carries it. Rejected: keeping it top-level (the catalog grows with every domain-bound skill, and the situation is not a concern of its own).

**D3: openspec-entry keeps its guarded entry body.** Why: entry-skill-body-bound guards openspec-entry because it routes to the native stage skills (row 2.7 of the-machine-rules-stand-as-a-catalogue), not only because a route line names it; losing the route line does not make it a leaf. Rejected: removing it from the guarded list (it is a routing skill, not a leaf, and its body stands under the bound regardless).

**D4: No spec delta.** Why: session-skill-selection already states that a skill named only inside an entry skill stays openable by the path that entry skill gives; this change applies that requirement to openspec-entry and no requirement changes. Rejected: amending session-skill-selection (its requirements already hold for this shape).

## Risks / Trade-offs

- [A run working an OpenSpec change might not open working-with-code first] -> working-with-code's description carries "reads, changes, or writes code" and "deciding whether a piece of work is a code change at all", and the finding answer ranks openspec-entry by its own description, so the change work is reachable; the top-level line was a convenience, not the only door.
- [The live text and the catalog must move together] -> the installer retires the line from the live text and the catalog no longer carries it, so a re-install does not re-add it; --force ships the updated build-the-skill-graph.
