# Proposal

## Why

The reader's word of 2026-12-02 - «Мы перестаем все измерять и удаляем это из проекта» - and, asked how far, «Все убираем». The measuring machinery is still a standing part of this repository: 20 reading scripts with 14 tests of their own, one tool that runs them, one capability that orders them, requirements in seven other capabilities that make a run price, count or re-measure, and a skill built as a list of those scripts. The figures it printed were called useless by the reader on 2026-12-01, and the rule that made a run count was already removed on 2026-12-02. What is left is the machinery itself.

## What Changes

- **BREAKING** measure/ is deleted whole: 20 standing readings, their 14 tests, and the record walker they share.
- **BREAKING** the run_measure tool goes with its module units/workbench/measure-tools.js, its catalog line and its registration; the registered surface of this unit loses one tool.
- The installer stops shipping a measure directory, and the package's own test script stops running a sweep script.
- **BREAKING** run-behaviour-measure loses all six of its requirements, and the capability directory the archive leaves with nothing in it is read back as gone.
- agent-tool-review loses 22 requirements that order an instrument, a budget over composed text, a re-measure, or a bound that prices text, and gains one: a claim about the machine is carried by a test result, a read-back, or a document.
- agent-instruction-voice loses the measured reminder line and is re-stated in two places without a standing measure; self-review loses four readings and gains the rule that an analysis reads the finished run's own record; planning-tools loses the measure-path requirement and the measured tool-text budget and keeps the same path rule for tool text alone; tool-surface-discovery re-states the withdrawn finding call on the mode rule alone; session-skill-selection loses the measured skill offer; openspec-workflow-access re-states a row's evidence as a test result, a read-back, or a document.
- The machine's rules text loses the line about standing readings - both the installer's own rules file and the live text that file writes.
- Skills: session-harness-analysis loses its list of standing instruments and reads the finished run's own record; openspec-pipeline closes a row on a test result, a read-back or a document; appeal-to-the-reader, working-with-code, review-agent-tools, openspec-artifact-writing and long-steps-go-to-the-background drop their measure pointers. AGENTS.md of this root drops its measure pointers, and the package description drops the word measures.
- **BREAKING** the numeric bounds that price composed text leave their suites: the tool-text budget, the per-tool text bound, the mode-notice bound. A refusal at the write that keeps a rules text within its rule count stays - it is a gate at the step, not a reading.
- **BREAKING** the open change the-edit-step-names-its-own-debt-to-read-first is deleted: its whole claim is a figure a standing reading printed.

## Capabilities

### New Capabilities

None. The work belongs to capabilities the project already holds.

### Modified Capabilities

- run-behaviour-measure: all six requirements removed; the capability leaves with them.
- agent-tool-review: the instrument, budget, re-measure and text-priced bound requirements are removed, and a claim about the machine is carried by a test result or a read-back.
- agent-instruction-voice: the measured reminder line is removed, and the instruction-voice and rules-block requirements are re-stated without a standing measure.
- self-review: four readings are removed, and an analysis of a finished run reads that run's own record.
- planning-tools: the measure-path requirement and the measured tool-text budget are removed, and tool text names a path that opens from its own repository.
- tool-surface-discovery: the withdrawn finding call stands on the mode rule rather than on a priced alternative.
- session-skill-selection: the measured offer of a skill is removed.
- openspec-workflow-access: a closed row's evidence is a test result, a read-back, or a document.

## Impact

Files: measure/ (34 files), units/workbench/measure-tools.js, the registration and catalog lines in units/workbench/index.ts, units/workbench/run-measure.test.mjs, units/workbench/measure-tool-ground.test.mjs, the tool-text budget suite and the mode-notice bound, install-extension.sh, package.json, rules/skill-and-tool-rules.md, AGENTS.md, the eight openspec/specs capability files whose Purpose lines carry measure wording a delta does not rewrite, and the five skill bodies named above.

Behaviour: nothing reads this machine's sessions any more; a row closes on a test result, a file read back, or a document; the installed package carries no measure directory; a run is greeted with no standing figures.
