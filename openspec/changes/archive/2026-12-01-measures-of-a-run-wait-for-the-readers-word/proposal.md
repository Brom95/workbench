# Proposal

## Why

Every run of this machine is greeted by an entry it did not ask for. `units/workbench/kernel.js:928` (`boundaryReconciliationOf`) composes the "RULES RECONCILIATION AT THIS BOUNDARY" text from the stored answer of `measure/rules-compliance-reading.mjs` (the path is read at `kernel.js:899`), and the same composition asks the run to name an outcome for every rule whose trace broke (`kernel.js:912`, `kernel.js:925`). The reader's word of 2026-12-01, given twice in one session and quoted in his own words: «Мы отказываемся от подсчётов», «Мы перестаём всё измерять». This change is the one he named as worth working.

The live specs carry the push as behaviour, read today from `openspec/specs/`: `self-review` holds "The machine's own repeated mistakes are read without being asked for" and "Self-analysis is opened at a run boundary"; `run-behaviour-measure` holds "The reconciliation meets the run at its boundaries", with its scenario "The reading is handed at a boundary the machine marks, not asked for afterwards".

## What Changes

- **BREAKING** The boundary entry goes: no verdict list over the run's records, no window counts, no ask that the run name an outcome for a broken rule, no invitation to re-take `rules-compliance-reading`, and no journal lines saying whether the entry was handed or why it was not.
- No measurement script is deleted. Everything under `measure/` stays, `run_measure` stays, and the installed copy keeps shipping the measures as it does now.
- The reading of a finished run becomes an act the reader opens: no boundary carries the body of the analysis skill and no boundary offers the analysis to a run, and the skill reaches a run by name through the machine rules text the installer writes.
- Inside an analysis he opened, every measure of that run runs without a separate ask - one permission per analysis, not one per script.
- Measures that do not read a run's records - over the rules text, over repository files - keep their present standing: taken where a row's Verify line or his word names them.
- The machine rules text lines about measures and about the analysis state that order.

## Capabilities

### New Capabilities

None. The behaviour changed here is already owned by two capabilities the project keeps.

### Modified Capabilities

- `run-behaviour-measure`: the requirement that hands the reading to a run at its boundaries is removed; the standing reading over a window and the tool-answer measures stay, but they are answered when asked - inside an analysis the reader opened, or where a row's Verify line names them.
- `self-review`: the machine's own records are read inside an analysis the reader opened rather than "without being asked for"; the analysis skill is carried and offered at no boundary, its name reaching a run through the machine rules text; what an opened analysis writes stays one proposal per finding with no task rows.

## Impact

- `units/workbench/kernel.js`: `boundaryReconciliationOf` (kernel.js:928) with the ask line (kernel.js:912) and the standing-reading line (kernel.js:925), `standingReadingAnswerPath` (kernel.js:899), and the journal lines about the entry.
- `units/workbench/index.ts`: what the settle and archive boundaries hand to a session, and the carry of the analysis skill.
- Tests: `units/workbench/rule-reconciliation-at-boundary.test.mjs` goes with the entry it pins - no guard is written that demands the entry's absence; the boundary cases in `units/workbench/archive-offers-analysis.test.mjs` already hold that a settling session is handed no analysis text, and this change rewrites its own `self-review` delta to that shape. No test under `measure/` is touched.
- Skills: `skills/session-harness-analysis/SKILL.md` states that the analysis begins with his word and that the measures named there run inside that permission.
- Rules text: the lines about measures and about the analysis in the machine rules file the installer writes.
- A session gains nothing and loses one entry: the standing-rules block and the mode notice are untouched.
