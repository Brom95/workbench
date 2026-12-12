# Proposal

## Why

The stall of 2026-12-12 (the session this change stands in) shows the failure the guard misses today: the model re-emitted a short phrase below the unit bound ("dsh shaping-..."), and declared the stall inside the generated text («я застрял в повторе», «Выхода нет в повторе») - the reader watched the wall and named the fix: track thoughts like «я застрял» or «я зациклился» and cut the generation when they appear (his word of 2026-12-12).

The history measurement stands over the session record: 47 session files, 6,879 assistant messages, about 48.5M characters of generated text. The phrases the model carries when it declares a stall, counted case-insensitive over the whole record: "going in circles" 1,387 occurrences over 18 files (84 of 90 sampled hits first-person), "stuck in a loop" 311 over 7, "keep looping" 56 over 8, «я застрял» 58 over 4 (the stall of 2026-12-12 among them), «я зациклился» 38 over 2 (the agent naming the block to the reader through the bridge). The scan excludes what the history shows as noise: "stall" is a substring of "install" (28,143 hits); «повторяю» stands as legitimate action narration ("Повторяю исправление" - a call reissued); "i'm stuck" alone carries "I'm stuck waiting", a real state of a background job; "loop guard" and "same thought" are meta-discussion of the guard itself.

## What Changes

- The guard gains a declaration scan beside the tail scan and the filler scan: it counts the configured declaration phrases over one block, case-insensitive and non-overlapping, and answers a stall at the first appearance - the reader's word: the cut stands at the appearance, with no allowed count.
- The phrase list stands as a setting: WORKBENCH_THOUGHT_LOOP_DECLARATION_PHRASES, comma-separated; unset answers the default list, a configured empty list stands the scan down. The default list is the five phrases the history names: the two the reader named and the three the English record carries. This default is an assumption recorded here for review.
- The detection carries its kind; the cut line and the restart words name the act honestly: a declaration cut does not say the message "repeated the same thought contiguously" - it names the declaration and says the declaration is not the work, and the act that ends it is taken instead.
- The cut, the restart delivery and the per-turn budget stand untouched: a declaration cut cuts and restarts as any detected loop, and the budget-spent reading stands as today.

## Capabilities

### Modified Capabilities

- thought-loop-guard: the watch gains a requirement - the generation is cut when the thought declares a stall: the declaration scan stands over a configured phrase list, answers at the first appearance, and the cut and the restart name the declaration.

## Impact

- units/workbench/thought-loop-guard.js: inspectThoughtDeclaration and DEFAULT_DECLARATION_PHRASES beside the other scans; createThoughtLoopGuard takes the list and the detection carries its kind.
- units/workbench/index.ts: the setting in defaultDeps, the option handed to the guard, and the kind-honest cut line and restart words.
- Tests: the module, the wiring and the journal carry the declaration's cases.
- No transport, no bridge and no pibot-side code is touched.