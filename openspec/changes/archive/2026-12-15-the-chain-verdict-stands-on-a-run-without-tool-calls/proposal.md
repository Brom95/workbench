# Proposal

## Why

The chain scan cuts mid-generation on a chain of short low-entropy sentences. Measured 2026-12-15 (journal workbench-2026-12-15.log, session 2026-12-15T02-30-23): ten cuts fell on runs that carried tool calls and new material - "4629 characters chained in 116 short sentences" while the turn read the wiring and implemented the owed row - and the reader's word at the settle was «Снова работа встала». The scan measures words; the shape of the run says whether the turn is working. The missed loop of 2026-12-14 (scratch/missed-loop.txt - the model announcing codemode calls it never makes) has a deterministic shape: a run that settles having issued no tool call. The measurement of 2026-12-15 stands the separation: over the control session the chain scan fired on 15 runs, the 8 carrying tool calls were cleared and the 7 settling without them were the stalls the reader named.

## What Changes

- The chain detection arms a chain suspect and cuts nothing mid-generation: the scan stands as it stands, the wiring defers its verdict.
- The verdict stands at the settle on the shape of the run: a run that issued a tool call clears the suspect and the journal names the clearing; a run that settles with no tool call is the stall, and the stall travels the restart path - budget, words demanding an answer or an exit, the thinking off and its restore.
- The tail, signature and filler detections keep their mid-generation cut: their precision is measured (the signature scan at 50 true hits of 13004 corpus blocks, release 0.1.6).
- The measurement stands: scratch/chain-verdict-measure.mjs runs the scan and the verdict over the red sample and the control transcripts; its numbers stand in the change's tasks.

## Capabilities

### Modified Capabilities

- thought-loop-guard - the chain verdict changes: it no longer cuts at detection, it arms a suspect at detection and stands its verdict at the settle on the shape of the run. The tail, signature and filler detections, the cut, and the bounded restarts stand unchanged.

## Impact

- units/workbench/index.ts - the wiring arms the suspect on a chain detection, tracks the run's tool calls, and stands the stall verdict at the settle.
- units/workbench/thought-loop-wiring.test.mjs - the chain test stands the verdict at the settle; a new test clears the suspect on a run carrying a tool call.
- openspec/specs/thought-loop-guard/spec.md - the chain requirement, the cut requirement, the restart words and the budget carry the deferred verdict.
- scratch/chain-verdict-measure.mjs - the measurement of the verdict over the red sample and the control transcripts.
