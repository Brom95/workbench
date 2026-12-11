# Proposal

## Why

The machine's skills stand as a graph, not a strict tree: a skill is reached by its route line and by any entry skill whose body routes to it, a skill may stand under more than one parent, and the graph may carry a cycle carried by compaction. The reader's word of 2026-12-12: the tree grows deep and can carry cyclic dependencies, and research-and-analysis can stand both on its own and as part of code research. The placement skill (place-the-instruction) placed a sentence but did not build or grow the graph - the reader tracked the shape by hand (deciding where a skill sits, wiring routes, moving guards). The placement skill now builds and grows the graph through a child skill, so the reader does not track it.

## What Changes

- A child skill `build-the-skill-graph` states the graph's shape (depth, cycles carried by compaction, membership by more than one parent), the growth moments (a rule gains a companion and moves under a meta-skill; several meta-skills form a meta-category; a skill is placed by the nature of its situation), and the restructuring that moves routes and guards with the change.
- `place-the-instruction`'s body gains a "Building the graph" step that names the child by the path a run opens, so the placement skill builds the graph when a rule or skill grows it.
- `working-with-code`'s routing table names `research-and-analysis` for the research a code question needs - the live example of one skill reached by two paths (its own route line and the code meta-skill's body).
- `units/workbench/skill-call-pairs.js` pairs `build-the-skill-graph` with the calls its procedure reaches for.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

No existing capability's requirements change. session-skill-selection already states that a skill named only inside an entry skill stays openable by the path that entry skill gives, and that one situation carries one entry skill; this change applies that requirement to the graph and no requirement changes.

## Impact

- skills/build-the-skill-graph/SKILL.md (new child skill), skills/place-the-instruction/SKILL.md (a "Building the graph" step), skills/working-with-code/SKILL.md (a routing row for research-and-analysis), units/workbench/skill-call-pairs.js (the pair).
- The live text ~/.pi/agent/MACHINE_RULES.md is unchanged - no new route line stands (build-the-skill-graph is a child, research-and-analysis keeps its own line). The installer ships the new and updated skills.
- No catalog line count moves; no tool is registered.
