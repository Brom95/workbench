# Tasks

## 1. The words after the cut demand an answer or an exit

- [x] 1.1 Red first: the wiring's cases carry the demand - the restart words for every kind demand an answer to the reader or an exit from the loop; the tail and filler words demand the answer or the exit by a named act, and the declaration words name the declaration and demand the act that ends it as an answer or an exit.
  Measured 2026-12-14: RED FIRST 2026-12-14: bun test --timeout 30000 units/workbench/thought-loop-wiring.test.mjs answered 9 pass 2 fail (232.00ms) - both demand cases fail against the wiring as it stands: "the restart does not demand an answer or an exit" names the tail/filler words without the demand, and "the declaration restart does not demand an answer or an exit" names the declaration words without the demand, both quoting the words the file holds.

- [x] 1.2 The wiring's words demand the answer or the exit - the tail and filler restart words demand an answer to the reader or an exit from the loop by a named act; the declaration words name the declaration, say it is not the work, and demand the act that ends it as an answer or an exit.
  Measured 2026-12-14: GREEN 2026-12-14: bun test --timeout 30000 units/workbench/thought-loop-wiring.test.mjs answered 11 pass 0 fail (57.00ms) after the words changed in units/workbench/index.ts - the tail and filler words demand an answer to the reader or an exit by a named act, and the declaration words say the declaration is not the work and demand the act that ends it as an answer or an exit.

## 2. The spent-budget loop is cut and told once

- [x] 2.1 Red first: the wiring's case carries the spent-budget path - when the budget is spent and the model loops again, the generation is cut once, the model is told once to answer the reader or leave the loop, the reader is told, and a loop after the telling cuts nothing.
  Measured 2026-12-14: RED FIRST 2026-12-14: bun test --timeout 30000 units/workbench/thought-loop-wiring.test.mjs answered 10 pass 1 fail (56.00ms) - the new spent-budget case fails against the wiring as it stands: "the spent-budget loop was not cut once" with 2 !== 3, the journal quoting "no cut and no restart; the reader's word is asked".

- [x] 2.2 The spent-budget path cuts and tells once - the path under loopSpent cuts the generation once under a spent-tell mark, delivers the demand once to the model, notifies the reader, and a loop after the telling answers nothing.
  Measured 2026-12-14: GREEN 2026-12-14: bun test --timeout 30000 units/workbench/thought-loop-wiring.test.mjs answered 11 pass 0 fail (58.00ms) after the spent-budget path changed in units/workbench/index.ts - the loop is cut once under the spent-tell mark, the demand (workbench-thought-loop-spent) is delivered once naming the answer or the exit, the reader is told, and a loop after the telling cuts nothing and delivers nothing twice.

- [x] 2.3 The journal lines name the spent-budget acts - the cut line names the spent-budget cut, the telling line names the demand to the model and the tell to the reader, one line per act.
  Measured 2026-12-14: GREEN 2026-12-14: bun test --timeout 30000 units/workbench/thought-loop-journal.test.mjs answered 2 pass 0 fail (53.00ms) - the spent-budget turn stands as three cut lines (the third naming the spent budget and the demand), two restart lines and one thought-loop-spent demand line, each naming the act, no line carrying more than one line; the declaration cut stands unchanged.

## 3. The detection is measured for what it leaves alone


- [x] 3.1 The measurement reads the session records for loops the guard left alone - recent session records are scanned for turns where the model looped and no thought-loop-cut line stands in the journal; the shape of the miss is named, or the measurement answers that none stands.
  Measured 2026-12-14: MEASURED 2026-12-14: the session records under ~/.pi/agent/sessions/--media-brom-storage-Projects-personal-pibot_project-- from 2026-12-12 (13 files, 1259 assistant messages) were scanned against the journal's 169 cut times (~/.pi/agent/journal/workbench-2026-12-*.log): the tail scan stands 1 hit and the hit is caught (the «able» loop of 2026-12-12T16:31, its cut standing at the same second); the declaration scan stands 50 hits, 17 caught and 33 unclosed - 27 on 2026-12-12 before the declaration scan landed that evening (structural), 6 on 2026-12-14 all after the 12:47 budget spent and none cut under the old spent-budget behavior; the filler scan stands 2 hits; no cross-message repeat stands. The shape of the miss is named: the spent-budget generation ran unclosed while the model kept declaring itself stuck.

- [x] 3.2 The scan hardens against the miss the measurement names - the detection the measurement names lands in units/workbench/thought-loop-guard.js with its case in the module's test; a finding of no miss closes the row with the measurement standing and no scan change.
  Measured 2026-12-14: CLOSED 2026-12-14 with the measurement standing and no scan change: the miss the measurement names is the spent-budget generation running unclosed (6 declaration hits on 2026-12-14 after the budget spent, none cut); the cut and the demand now stand in the wiring under row 2.2 and its green case, and the module's scans stand unchanged - the tail scan missed nothing in the record (1 hit, caught), no cross-message repeat stands, and the 27 hits of 2026-12-12 stand before the declaration scan landed that evening.

## 4. The gate

- [x] 4.1 The gate answers over the whole unit - npm test (bun test --timeout 30000) and npm run typecheck (tsc -p tsconfig.json), and the readings are read rather than assumed.
  Measured 2026-12-14: GREEN 2026-12-14: npm test (bun test --timeout 30000) answered 747 pass 0 fail across 116 files (14.52s, exit 0); npm run typecheck (tsc -p tsconfig.json) prints nothing and exits 0. Both readings taken after rows 1.1-3.2 landed; the suite carries this change's cases - the demand cases in the wiring file, the spent-budget cut-and-tell case, and the journal's spent-budget lines.

## Workflow follow-up

- Sync the delta into openspec/specs/thought-loop-guard/spec.md and archive the change after its rows are closed.
- Verify the archived result: the change stands under openspec/changes/archive/ and its spec carries the modified requirements.