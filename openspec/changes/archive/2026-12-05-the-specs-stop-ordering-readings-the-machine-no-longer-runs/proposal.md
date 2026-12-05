# Proposal

## Why

The change the-machine-stops-measuring-its-runs deleted `measure/`, the `run_measure` tool and the requirements that ordered a run to price its own text, yet four live requirements still order readings that either no longer run or run inside the standing prompt itself: the composed text carries a "Shipped skill bodies" section printing a character figure beside every skill to every run, a standing measure is still required over installed skills, a standing reading is required to follow a moved rule through a live session, and a quoted shell-habit count no instrument can take. A spec that orders a reading nobody can run, or a prompt section that carries figures nobody asked for, is how the measuring habit comes back.

## What Changes

- **BREAKING** agent-tool-review: "A machine skill states its three parts" keeps the three parts and loses the standing measure that would print them; the check becomes the repository's own test, and a skill missing a part fails the suite.
- **BREAKING** session-skill-selection: the entry-skill body bound stays as a stated bound and a split rule, and the standing reading that prints a figure beside every shipped body is removed with the code that does it - the "Shipped skill bodies" section leaves the composed standing text, `skillBodyFiguresOf` and `SKILL_BODY_FIGURES_MARK` leave the kernel, and the test that guarded that reading is removed with it. The bound keeps its check: a test beside the code states it and runs with the suite.
- **BREAKING** rules-reach-a-running-session: "The path a moved rule travels is measured in the request the run actually sends" is removed - it orders a reading that runs one live session and moves a rules file, and it also contradicts the reader's standing word that the agent never drives a live run to prove anything.
- **BREAKING** openspec-workflow-access: "The generated skills stay the CLI's own files" is removed and re-added without the "measured leakage" tail and without the scenario that asks for a measurement window with two counts; findings about the generated files are recorded from what the repository can read.
- Seven shipped skills gain the part they are missing (when the skill applies, what following it consists of, where it ends), so the three-parts requirement holds over what ships today.
- `skills/review-agent-tool-measurement/SKILL.md` is re-cut to the standard the 2026-12-02 change installed in agent-tool-review: a claim about the machine is carried by a test result, a file read back after the write, or a document - not by an instrument a run is told to build.
- The dead pointer to `measure/skill-structure-scan.mjs` is removed from `units/workbench/skill-hides-itself-from-the-models-choice.test.mjs`.
- The installer retires an empty directory a retired name leaves behind, so the installed copy stops carrying the shells `measure/` and `skills/answer-the-reader-before-going-on/`.
- The Purpose lines of agent-tool-review and planning-tools stop naming a standing measure and a re-measure. Purpose is not a requirement, so this text is edited directly and no delta carries it.

## Capabilities

### New Capabilities

None. The work belongs to capabilities the project already holds.

### Modified Capabilities

- `agent-tool-review`: the three-parts requirement drops its standing measure and names the repository's test as the check.
- `session-skill-selection`: the entry-skill bound is stated without a standing reading, and its check becomes a test.
- `rules-reach-a-running-session`: the live-session standing reading is removed entire.
- `openspec-workflow-access`: the generated-skills requirement is recorded from what the repository reads, with no measured-leakage tail and no count scenario.

## Impact

Files: the four spec files under `openspec/specs/` named above and their delta files under this change, two Purpose lines edited in place in `openspec/specs/agent-tool-review/spec.md` and `openspec/specs/planning-tools/spec.md`, the seven bodies under `skills/` that gain a missing part, `skills/review-agent-tool-measurement/SKILL.md`, `units/workbench/index.ts` (the composed figures section), `units/workbench/kernel.js` (`skillBodyFiguresOf`, `SKILL_BODY_FIGURES_MARK`), the removed `units/workbench/standing-skill-reading-names-the-bound.test.mjs`, `units/workbench/skill-hides-itself-from-the-models-choice.test.mjs`, new guard `units/workbench/skill-states-its-three-parts.test.mjs`, and `install-extension.sh` with its suite.

Behaviour: no spec orders a standing reading any more and the composed standing text carries no skill figures; the checks the readings used to carry run inside the test suite; an empty directory a retired name leaves in the installed copy is removed by the installer; a shipped skill missing a part fails the suite instead of failing a measure nobody invokes.
