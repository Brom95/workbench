# Tasks

## 1. The child skill that builds the graph

- [x] 1.1 The child skill states the graph's shape and growth - skills/build-the-skill-graph/SKILL.md states the three parts (when it applies, what following it consists of, where it ends), the graph's shape (depth, cycles carried by compaction, membership by more than one parent), the growth moments (a rule gains a companion and moves under a meta-skill; several meta-skills form a meta-category; a skill is placed by the nature of its situation), and the restructuring that moves routes and guards.
  Measured 2026-12-12: skills/build-the-skill-graph/SKILL.md states the three headings; units/workbench/skill-states-its-three-parts.test.mjs answers green.

## 2. The placement skill builds the graph

- [x] 2.1 place-the-instruction names the child - a "Building the graph" step stands in skills/place-the-instruction/SKILL.md, naming build-the-skill-graph by the path a run opens, so the placement skill builds the graph when a rule or skill grows it.
  Measured 2026-12-12: skills/place-the-instruction/SKILL.md names build-the-skill-graph; its body stands under the 8000 bound (units/workbench/entry-skill-body-bound.test.mjs green).

## 3. The live example of two paths

- [x] 3.1 working-with-code names research-and-analysis - a routing row for the research a code question needs stands in skills/working-with-code/SKILL.md, so research-and-analysis is reached by its own route line and by the code meta-skill's body.
  Measured 2026-12-12: skills/working-with-code/SKILL.md names research-and-analysis; the installed copy carries it (grep -c answers 1).

## 4. The pair

- [x] 4.1 build-the-skill-graph is paired with its calls - units/workbench/skill-call-pairs.js pairs build-the-skill-graph with read and bash, the calls its procedure reaches for.
  Measured 2026-12-12: units/workbench/skill-call-pairs.js names build-the-skill-graph; units/workbench/skill-bodies-name-their-calls.test.mjs answers green.

## 5. The gate and the delivery

- [x] 5.1 The gate answers and the installer delivers - npm test and npm run typecheck answer green, and ./install-extension.sh --force ships the new and updated skills; the live text is unchanged (no new route line).
  Measured 2026-12-12: npm test answers 744 pass 0 fail across 114 files; npm run typecheck exits 0; ./install-extension.sh --force installed build-the-skill-graph and replaced place-the-instruction and working-with-code, answering rules: 0 retired, 0 added, 6 already standing.

## Workflow follow-up

- Archive the change after its rows are closed. No spec delta syncs: no capability's requirements change.
- Verify the archived result: the change stands under openspec/changes/archive/.
